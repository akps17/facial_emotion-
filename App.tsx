
import React, { useState, useCallback, useEffect } from 'react';
import CameraView from './components/CameraView';
import AnalysisResults from './components/AnalysisResults';
import { geminiService } from './services/geminiService';
import { FaceAnalysis, AppStatus, RegisteredProfile } from './types';

const App: React.FC = () => {
  const [analysis, setAnalysis] = useState<FaceAnalysis | null>(null);
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [history, setHistory] = useState<FaceAnalysis[]>([]);
  const [registeredProfiles, setRegisteredProfiles] = useState<RegisteredProfile[]>([]);
  const [lastImage, setLastImage] = useState<string | null>(null);
  const [sessionCount, setSessionCount] = useState(0);

  // Load registered profiles from LocalStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('visionid_profiles');
    if (saved) {
      try {
        setRegisteredProfiles(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse stored profiles", e);
      }
    }
  }, []);

  const handleCapture = useCallback(async (imageData: string) => {
    setStatus(AppStatus.SCANNING);
    setLastImage(imageData);
    
    try {
      // Pass existing profiles so Gemini can attempt a match
      const result = await geminiService.analyzeFace(imageData, registeredProfiles);
      const enrichedResult = { ...result, imageUrl: imageData };
      setAnalysis(enrichedResult);
      setHistory(prev => [enrichedResult, ...prev].slice(0, 10));
      setSessionCount(prev => prev + 1);
      setStatus(AppStatus.SUCCESS);
    } catch (error) {
      console.error("Capture failed:", error);
      setStatus(AppStatus.ERROR);
      alert("စစ်ဆေးမှု မအောင်မြင်ပါ။ ကျေးဇူးပြု၍ ထပ်မံကြိုးစားပါ။");
    }
  }, [registeredProfiles]);

  const handleRegisterFace = useCallback((analysis: FaceAnalysis) => {
    const name = prompt("အမည် ထည့်သွင်းပါ:");
    if (!name || !analysis.imageUrl || !analysis.id) return;

    const newProfile: RegisteredProfile = {
      id: analysis.id,
      name,
      description: analysis.description,
      imageUrl: analysis.imageUrl,
      timestamp: Date.now()
    };

    const updated = [newProfile, ...registeredProfiles];
    setRegisteredProfiles(updated);
    localStorage.setItem('visionid_profiles', JSON.stringify(updated));
    alert(`${name} ကို စနစ်တွင် အောင်မြင်စွာ မှတ်ပုံတင်ပြီးပါပြီ။`);
  }, [registeredProfiles]);

  const deleteProfile = (id: string) => {
    if (confirm("ဤ Profile ကို ဖျက်လိုပါသလား?")) {
      const updated = registeredProfiles.filter(p => p.id !== id);
      setRegisteredProfiles(updated);
      localStorage.setItem('visionid_profiles', JSON.stringify(updated));
    }
  };

  const matchedProfile = registeredProfiles.find(p => p.id === analysis?.id);

  return (
    <div className="min-h-screen flex flex-col font-myanmar bg-[#050505]">
      {/* Header */}
      <header className="border-b border-white/5 bg-black/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-cyan-600 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(8,145,178,0.5)]">
              <i className="fas fa-user-shield text-xl text-white"></i>
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tighter text-white uppercase">VISION<span className="text-cyan-400">ID</span></h1>
              <p className="text-[10px] text-zinc-500 font-mono leading-none tracking-widest">ဇီဝဗေဒဆိုင်ရာ အချက်အလက် အသိအမှတ်ပြုစနစ်</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <NavBadge icon="fa-microchip" text="GEMINI AI" color="cyan" />
            <NavBadge icon="fa-fingerprint" text={`${registeredProfiles.length} SAVED`} color="zinc" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl mx-auto w-full p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Camera Feed & History */}
        <div className="lg:col-span-8 space-y-8">
          <section className="space-y-4">
            <div className="flex justify-between items-end">
              <div>
                <h2 className="text-sm font-bold text-zinc-500 uppercase tracking-widest mb-1">မြင်ကွင်းမှတ်တမ်း</h2>
                <h3 className="text-2xl font-bold text-white">ကင်မရာ တိုက်ရိုက်ထုတ်လွှင့်မှု</h3>
              </div>
              {status === AppStatus.SCANNING && (
                <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono animate-pulse">
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-400"></div>
                  [ အချက်အလက်များကို ခွဲခြမ်းစိတ်ဖြာနေသည် ... ]
                </div>
              )}
            </div>
            <CameraView onCapture={handleCapture} isScanning={status === AppStatus.SCANNING} />
          </section>

          {/* Registered Profiles Gallery */}
          {registeredProfiles.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">မှတ်ပုံတင်ထားသော မျက်နှာများ (Face ID Registry)</h2>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
                {registeredProfiles.map((profile) => (
                  <div 
                    key={profile.id} 
                    className={`flex-shrink-0 group relative w-28 text-center space-y-2 p-2 rounded-xl transition-all ${matchedProfile?.id === profile.id ? 'bg-cyan-500/10 ring-1 ring-cyan-500/50 shadow-[0_0_20px_rgba(34,211,238,0.1)]' : ''}`}
                  >
                    <div className={`relative w-24 h-24 mx-auto rounded-full overflow-hidden border-2 transition-all shadow-xl ${matchedProfile?.id === profile.id ? 'border-cyan-500 ring-4 ring-cyan-500/20' : 'border-cyan-500/20 group-hover:border-cyan-500'}`}>
                      <img src={profile.imageUrl} className={`w-full h-full object-cover transition-all ${matchedProfile?.id === profile.id ? 'grayscale-0' : 'grayscale group-hover:grayscale-0'}`} alt={profile.name} />
                      <button 
                        onClick={() => deleteProfile(profile.id)}
                        className="absolute inset-0 bg-red-600/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                      >
                        <i className="fas fa-trash text-white text-sm"></i>
                      </button>
                    </div>
                    <div className={`text-[10px] font-bold truncate px-1 uppercase tracking-wider ${matchedProfile?.id === profile.id ? 'text-cyan-400' : 'text-zinc-300'}`}>
                      {profile.name}
                      {matchedProfile?.id === profile.id && <div className="text-[8px] animate-bounce mt-0.5 font-black">MATCHED</div>}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Captured History Gallery */}
          <section className="space-y-4">
            <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">မကြာသေးမီက စစ်ဆေးမှုများ</h2>
            <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
              {history.length === 0 ? (
                <div className="w-full h-24 rounded-xl border border-dashed border-zinc-800 flex items-center justify-center text-zinc-600 italic text-sm">
                  မကြာသေးမီက စစ်ဆေးမှုများ ဤနေရာတွင် ပေါ်လာမည်ဖြစ်သည်။
                </div>
              ) : (
                history.map((item) => (
                  <button 
                    key={item.timestamp} 
                    onClick={() => setAnalysis(item)}
                    className={`flex-shrink-0 group relative w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${analysis?.timestamp === item.timestamp ? 'border-cyan-500 scale-105 shadow-lg shadow-cyan-500/20' : 'border-zinc-800 hover:border-zinc-600'}`}
                  >
                    <img src={item.imageUrl} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" alt="Historical capture" />
                  </button>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Right Column: Results */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <section className="flex-grow min-h-[500px]">
            <AnalysisResults 
              analysis={analysis} 
              loading={status === AppStatus.SCANNING} 
              onRegister={handleRegisterFace}
              isRegistered={!!matchedProfile}
              matchedName={matchedProfile?.name}
            />
          </section>

          {/* Tech Specs Panel */}
          <div className="bg-[#0a0a0a] p-5 rounded-2xl border border-white/10 space-y-4 shadow-xl">
             <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-zinc-400">
                    <i className="fas fa-microchip text-xs text-cyan-500"></i>
                    <span className="text-[10px] font-bold uppercase tracking-widest font-myanmar">စနစ်ဆိုင်ရာ အချက်အလက်များ</span>
                </div>
                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/20">
                    <span className="w-1 h-1 rounded-full bg-cyan-400 animate-pulse"></span>
                    <span className="text-[8px] font-bold text-cyan-400 uppercase tracking-tighter">Live</span>
                </div>
             </div>
             
             <div className="grid grid-cols-2 gap-2.5">
                <SystemStat label="Identity Registry" value={`${registeredProfiles.length} Profiles`} icon="fa-database" />
                <SystemStat label="Session Scans" value={`${sessionCount} Captures`} icon="fa-bolt" />
                <SystemStat label="AI Engine" value="Gemini 3 Pro" icon="fa-brain" />
                <SystemStat label="System Status" value="Online" icon="fa-signal" />
             </div>

             <div className="pt-2">
                <div className="bg-zinc-900/40 p-3 rounded-lg border border-white/5 flex items-center justify-between">
                    <span className="text-[9px] font-mono text-zinc-600 uppercase">Registry Storage</span>
                    <span className="text-[9px] font-mono text-zinc-400">Local Browser Store</span>
                </div>
             </div>
          </div>
        </div>
      </main>

      <footer className="mt-auto py-8 border-t border-white/5 bg-[#050505] text-center space-y-2">
        <p className="text-zinc-500 text-[10px] font-mono uppercase tracking-[0.3em]">VISIONID Secure Biometric Interface v1.0.4</p>
        <p className="text-[10px] text-zinc-700 max-w-xl mx-auto px-6 font-myanmar">
          ဇီဝဗေဒဆိုင်ရာ အချက်အလက် အားလုံးကို လုံခြုံသော Local Storage တွင်သာ သိမ်းဆည်းပါသည်။
        </p>
      </footer>
    </div>
  );
};

const NavBadge = ({ icon, text, color }: { icon: string, text: string, color: 'cyan' | 'zinc' }) => (
  <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-[10px] font-bold tracking-wider ${color === 'cyan' ? 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400' : 'bg-zinc-800/50 border-white/10 text-zinc-400'}`}>
    <i className={`fas ${icon}`}></i>
    {text}
  </div>
);

const SystemStat = ({ label, value, icon }: { label: string, value: string, icon: string }) => (
  <div className="flex flex-col gap-1 bg-[#0f0f0f] px-3 py-2.5 rounded-xl border border-white/5 hover:border-cyan-500/20 transition-colors group">
    <div className="flex items-center gap-1.5">
        <i className={`fas ${icon} text-[8px] text-zinc-600 group-hover:text-cyan-500/50 transition-colors`}></i>
        <span className="text-[8px] font-mono text-zinc-600 uppercase tracking-tighter">{label}</span>
    </div>
    <span className="text-[10px] font-bold text-zinc-300 group-hover:text-white transition-colors uppercase truncate">{value}</span>
  </div>
);

export default App;
