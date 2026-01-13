
import React, { useRef, useEffect, useState, useCallback } from 'react';

// Declare faceapi since it's loaded via CDN
declare const faceapi: any;

interface CameraViewProps {
  onCapture: (imageData: string) => void;
  isScanning: boolean;
}

const EMOTION_MAP: Record<string, string> = {
  neutral: 'ပုံမှန်',
  happy: 'ပျော်ရွှင်',
  sad: 'ဝမ်းနည်း',
  angry: 'ဒေါသ',
  fearful: 'ကြောက်ရွံ့',
  disgusted: 'ရွံရှာ',
  surprised: 'အံ့သြ'
};

const CameraView: React.FC<CameraViewProps> = ({ onCapture, isScanning }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const requestRef = useRef<number>(0);

  // Load models on mount
  useEffect(() => {
    const loadModels = async () => {
      try {
        const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model';
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        ]);
        setIsModelLoaded(true);
      } catch (err) {
        console.error("Failed to load face detection models", err);
      }
    };
    loadModels();
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setError("ကင်မရာ အသုံးပြုခွင့် ငြင်းပယ်ခံရသည်။ ကျေးဇူးပြု၍ ကင်မရာ ခွင့်ပြုချက်ကို ဖွင့်ပေးပါ။");
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
      cancelAnimationFrame(requestRef.current);
    };
  }, []);

  // Real-time tracking loop with Emotion Analysis and Landmarks
  useEffect(() => {
    if (!isModelLoaded || !videoRef.current || isScanning) return;

    const detectFaceAndEmotions = async () => {
      if (!videoRef.current || !overlayCanvasRef.current) return;

      const video = videoRef.current;
      const canvas = overlayCanvasRef.current;
      
      if (video.paused || video.ended || video.readyState < 2) {
        requestRef.current = requestAnimationFrame(detectFaceAndEmotions);
        return;
      }

      const displaySize = { width: video.clientWidth, height: video.clientHeight };

      if (canvas.width !== displaySize.width || canvas.height !== displaySize.height) {
        canvas.width = displaySize.width;
        canvas.height = displaySize.height;
      }

      // Detect face, landmarks, and expressions locally
      const result = await faceapi
        .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceExpressions();

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (result) {
          const resizedResult = faceapi.resizeResults(result, displaySize);
          
          if (resizedResult && resizedResult.detection && resizedResult.detection.box) {
            const { x, y, width, height } = resizedResult.detection.box;
            const expressions = resizedResult.expressions;
            const landmarks = resizedResult.landmarks;

            // Futuristic Box Style
            ctx.strokeStyle = '#22d3ee'; 
            ctx.lineWidth = 2;
            
            // Draw Corners
            const cornerLen = 20;
            ctx.beginPath();
            ctx.moveTo(x, y + cornerLen); ctx.lineTo(x, y); ctx.lineTo(x + cornerLen, y); // TL
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(x + width - cornerLen, y); ctx.lineTo(x + width, y); ctx.lineTo(x + width, y + cornerLen); // TR
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(x, y + height - cornerLen); ctx.lineTo(x, y + height); ctx.lineTo(x + cornerLen, y + height); // BL
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(x + width - cornerLen, y + height); ctx.lineTo(x + width, y + height); ctx.lineTo(x + width, y + height - cornerLen); // BR
            ctx.stroke();

            // Draw Semi-transparent Box
            ctx.fillStyle = 'rgba(34, 211, 238, 0.05)';
            ctx.fillRect(x, y, width, height);

            // --- DRAW LANDMARKS ---
            if (landmarks) {
              const points = landmarks.positions;
              ctx.fillStyle = 'rgba(34, 211, 238, 0.8)';
              
              points.forEach((point: any) => {
                ctx.beginPath();
                ctx.arc(point.x, point.y, 1.2, 0, 2 * Math.PI);
                ctx.fill();
              });

              // Specific highlight for pupils/nose tip for extra "tech" feel
              ctx.fillStyle = '#fff';
              [30, 37, 44].forEach(idx => {
                const p = points[idx];
                if (p) {
                  ctx.beginPath();
                  ctx.arc(p.x, p.y, 1.5, 0, 2 * Math.PI);
                  ctx.fill();
                }
              });
            }

            // Real-time Emotion Graph Overlay
            const graphX = x + width + 15;
            const graphY = y;
            const barHeight = 12;
            const barGap = 6;
            const maxBarWidth = 80;

            // Background for graph
            ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
            ctx.roundRect(graphX - 5, graphY - 15, maxBarWidth + 45, (Object.keys(EMOTION_MAP).length * (barHeight + barGap)) + 15, 8);
            ctx.fill();

            ctx.fillStyle = '#22d3ee';
            ctx.font = 'bold 9px "Pyidaungsu", monospace';
            ctx.fillText('စိတ်ခံစားမှု ခွဲခြမ်းစိတ်ဖြာချက်', graphX, graphY - 2);

            if (expressions) {
              Object.entries(expressions).forEach(([emotion, score], index) => {
                const eScore = score as number;
                const label = EMOTION_MAP[emotion] || emotion;
                const currentY = graphY + 10 + (index * (barHeight + barGap));
                
                ctx.fillStyle = eScore > 0.5 ? '#22d3ee' : '#94a3b8';
                ctx.font = '9px "Pyidaungsu"';
                ctx.fillText(label, graphX, currentY + 9);

                ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
                ctx.fillRect(graphX + 35, currentY, maxBarWidth, barHeight);

                const gradient = ctx.createLinearGradient(graphX + 35, 0, graphX + 35 + maxBarWidth, 0);
                gradient.addColorStop(0, '#0891b2');
                gradient.addColorStop(1, '#22d3ee');
                ctx.fillStyle = gradient;
                ctx.fillRect(graphX + 35, currentY, maxBarWidth * eScore, barHeight);

                ctx.fillStyle = '#64748b';
                ctx.font = '8px monospace';
                ctx.fillText(`${(eScore * 100).toFixed(0)}%`, graphX + 35 + maxBarWidth + 4, currentY + 9);
              });
            }

            // ID Label on Box
            ctx.fillStyle = '#22d3ee';
            ctx.font = '10px monospace';
            ctx.fillText('စစ်ဆေးနေဆဲ...', x, y - 5);
            
            // Pulse effect
            const time = Date.now() * 0.002;
            const alpha = (Math.sin(time) + 1) / 2 * 0.3;
            ctx.strokeStyle = `rgba(34, 211, 238, ${alpha})`;
            ctx.strokeRect(x + 5, y + 5, width - 10, height - 10);
          }
        }
      }

      requestRef.current = requestAnimationFrame(detectFaceAndEmotions);
    };

    detectFaceAndEmotions();

    return () => cancelAnimationFrame(requestRef.current);
  }, [isModelLoaded, isScanning]);

  const handleManualCapture = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;
    
    const context = canvasRef.current.getContext('2d');
    if (!context) return;

    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    context.drawImage(videoRef.current, 0, 0);
    
    const imageData = canvasRef.current.toDataURL('image/jpeg', 0.8);
    onCapture(imageData);
  }, [onCapture]);

  return (
    <div className="relative w-full aspect-video bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800 shadow-2xl group">
      {error ? (
        <div className="flex flex-col items-center justify-center h-full text-zinc-500 p-8 text-center">
          <i className="fas fa-video-slash text-4xl mb-4"></i>
          <p className="font-myanmar leading-relaxed">{error}</p>
        </div>
      ) : (
        <>
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted
            className={`w-full h-full object-cover transition-opacity duration-700 ${isScanning ? 'opacity-70' : 'opacity-100'}`}
          />
          <canvas ref={overlayCanvasRef} className="absolute inset-0 pointer-events-none w-full h-full" />
          <canvas ref={canvasRef} className="hidden" />

          {/* Scanner Overlay UI Elements */}
          <div className="absolute inset-0 pointer-events-none">
            {/* Global Corners */}
            <div className="absolute top-6 left-6 w-12 h-12 border-t-4 border-l-4 border-white/10 rounded-tl-lg"></div>
            <div className="absolute top-6 right-6 w-12 h-12 border-t-4 border-r-4 border-white/10 rounded-tr-lg"></div>
            <div className="absolute bottom-6 left-6 w-12 h-12 border-b-4 border-l-4 border-white/10 rounded-bl-lg"></div>
            <div className="absolute bottom-6 right-6 w-12 h-12 border-b-4 border-r-4 border-white/10 rounded-br-lg"></div>

            {isScanning && (
              <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent scanner-line shadow-[0_0_15px_rgba(34,211,238,0.8)]"></div>
            )}
          </div>

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <button 
              onClick={handleManualCapture}
              disabled={isScanning}
              className={`px-8 py-3 rounded-full font-bold flex items-center gap-2 shadow-xl transform transition-all hover:scale-105 active:scale-95 ${
                isScanning ? 'bg-zinc-700 text-zinc-500 cursor-not-allowed' : 'bg-cyan-600 hover:bg-cyan-500 text-white'
              }`}
            >
              <i className={`fas ${isScanning ? 'fa-spinner fa-spin' : 'fa-camera'}`}></i>
              <span className="font-myanmar">{isScanning ? 'စစ်ဆေးနေပါသည်...' : 'မျက်နှာမှတ်တမ်းတင်ရန်'}</span>
            </button>
          </div>

          <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-md border border-white/10 text-[10px] uppercase tracking-widest text-cyan-400 font-mono flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></span>
            <span className="font-myanmar">Live Cam</span>
          </div>

          {!isModelLoaded && !isScanning && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-10">
               <div className="bg-zinc-900 border border-white/10 p-4 rounded-xl flex items-center gap-3">
                  <div className="w-4 h-4 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-sm font-myanmar text-zinc-300">စနစ်စတင်နေသည်...</span>
               </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default CameraView;
