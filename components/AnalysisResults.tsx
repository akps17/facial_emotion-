
import React from 'react';
import { FaceAnalysis } from '../types';

interface AnalysisResultsProps {
  analysis: FaceAnalysis | null;
  loading: boolean;
  onRegister?: (analysis: FaceAnalysis) => void;
  isRegistered?: boolean;
  matchedName?: string;
}

const AnalysisResults: React.FC<AnalysisResultsProps> = ({ analysis, loading, onRegister, isRegistered, matchedName }) => {
  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center space-y-4 py-12 bg-[#0a0a0a] rounded-2xl border border-white/10 shadow-2xl">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-cyan-500/10 rounded-full"></div>
          <div className="absolute inset-0 w-16 h-16 border-4 border-t-cyan-500 rounded-full animate-spin shadow-[0_0_15px_rgba(6,182,212,0.3)]"></div>
        </div>
        <p className="text-zinc-400 font-medium animate-pulse font-myanmar text-sm">ဇီဝဗေဒအချက်အလက်များကို ခွဲခြမ်းစိတ်ဖြာနေသည်...</p>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-[#0a0a0a]/50 backdrop-blur-sm rounded-2xl border border-white/5 opacity-50">
        <div className="w-16 h-16 rounded-full bg-zinc-800/50 flex items-center justify-center mb-4">
           <i className="fas fa-fingerprint text-3xl text-zinc-600"></i>
        </div>
        <p className="text-zinc-500 font-myanmar text-sm leading-relaxed max-w-[200px]">
          ခွဲခြားစိတ်ဖြာချက်ရလဒ်များကို ကြည့်ရှုရန် မျက်နှာကို မှတ်တမ်းတင်ပါ။
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-500 h-full flex flex-col shadow-2xl">
      {/* Header */}
      <div className="p-5 border-b border-white/5 flex justify-between items-center bg-zinc-900/20">
        <div className="flex items-center gap-2.5">
           <div className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.6)]"></div>
           <h3 className="text-sm font-bold text-white font-myanmar tracking-tight">
             မည်သူမည်ဝါဖြစ်ကြောင်း ခွဲခြမ်းစိတ်ဖြာချက်
           </h3>
        </div>
        <div className={`px-2.5 py-1 rounded-md text-[9px] font-bold font-myanmar border flex items-center gap-1.5 ${analysis.faceDetected ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${analysis.faceDetected ? 'bg-green-500' : 'bg-red-500'}`}></span>
          {analysis.faceDetected ? 'ပစ်မှတ်အား တွေ့ရှိသည်' : 'ရှာမတွေ့ပါ'}
        </div>
      </div>

      <div className="p-6 space-y-6 flex-grow overflow-y-auto custom-scrollbar">
        {/* Identity Recognition Section */}
        {isRegistered && (
          <div className="bg-cyan-500/10 border border-cyan-500/30 p-4 rounded-xl flex items-center gap-4 animate-in slide-in-from-top duration-700">
            <div className="w-12 h-12 rounded-full bg-cyan-500/20 flex items-center justify-center border border-cyan-500/50 shadow-[0_0_15px_rgba(34,211,238,0.3)]">
              <i className="fas fa-id-card-clip text-cyan-400 text-xl"></i>
            </div>
            <div>
              <p className="text-[10px] text-cyan-500 font-bold uppercase tracking-[0.2em] font-myanmar">အသိအမှတ်ပြုထားသူ</p>
              <h4 className="text-xl font-bold text-white font-myanmar leading-tight">{matchedName}</h4>
            </div>
          </div>
        )}

        {/* Registration Button */}
        {analysis.faceDetected && onRegister && !isRegistered && (
          <div className="space-y-3">
             <div className="bg-yellow-500/10 border border-yellow-500/20 p-3 rounded-lg flex items-center gap-3">
                <i className="fas fa-exclamation-triangle text-yellow-500 text-xs"></i>
                <p className="text-[10px] text-yellow-500/80 font-myanmar">ဤမျက်နှာသည် Registry တွင် မရှိသေးပါ။ မှတ်ပုံတင်လိုပါသလား?</p>
             </div>
             <button 
                onClick={() => onRegister(analysis)}
                className="w-full py-3 bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/30 rounded-xl text-cyan-400 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all group shadow-lg"
              >
                <i className="fas fa-user-plus group-hover:scale-110 transition-transform"></i>
                <span className="font-myanmar">Face ID အသစ်အဖြစ် သိမ်းဆည်းမည်</span>
              </button>
          </div>
        )}

        {/* Confidence Section */}
        <div className="space-y-2.5">
            <div className="flex justify-between items-end">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-myanmar">ယုံကြည်စိတ်ချရမှု နှုန်း</span>
                <span className="text-xs font-mono text-zinc-300">{(analysis.confidence * 100).toFixed(1)}%</span>
            </div>
            <div className="h-[3px] w-full bg-zinc-800/50 rounded-full overflow-hidden">
                <div 
                    className="h-full bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.8)] transition-all duration-1000 ease-out" 
                    style={{ width: `${analysis.confidence * 100}%` }}
                ></div>
            </div>
        </div>

        {/* Attribute Grid */}
        <div className="grid grid-cols-2 gap-3">
            <StatCard label="ကျား/မ" value={analysis.attributes.gender} icon="fa-venus-mars" />
            <StatCard label="ခန့်မှန်းအသက်" value={analysis.attributes.ageRange} icon="fa-hourglass-half" />
            <StatCard label="ခံစားချက်" value={analysis.attributes.emotion} icon="fa-face-smile" />
            <StatCard label="မျက်နှာအမူအရာ" value={analysis.attributes.expression} icon="fa-bolt" />
        </div>

        {/* Landmark Analysis */}
        <div className="space-y-4 pt-2">
            <div className="flex items-center gap-3">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] font-myanmar">အရေးကြီး အမှတ်အသားများ</span>
                <div className="h-px flex-grow bg-white/5"></div>
            </div>
            <div className="space-y-3.5">
                <DetailRow label="မျက်စိ အနေအထား" value={analysis.landmarks.eyes} />
                <DetailRow label="နှာခေါင်း ပုံစံ" value={analysis.landmarks.nose} />
                <DetailRow label="နှုတ်ခမ်း အနေအထား" value={analysis.landmarks.mouth} />
            </div>
        </div>

        {/* AI Summary Section */}
        <div className="bg-zinc-900/40 p-5 rounded-2xl border border-white/5 group hover:border-white/10 transition-colors">
            <h4 className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest mb-3 flex items-center gap-2 font-myanmar">
                <i className="fas fa-quote-left text-[8px] text-cyan-600"></i>
                အကျဉ်းချုပ် ဖော်ပြချက်
            </h4>
            <p className="text-zinc-300 text-sm leading-relaxed font-myanmar font-light">
                {analysis.description}
            </p>
        </div>

        {/* Tags */}
        {analysis.attributes.accessories.length > 0 && (
            <div className="flex flex-wrap gap-2">
                {analysis.attributes.accessories.map((tag, idx) => (
                    <span key={idx} className="bg-zinc-800/60 text-zinc-400 px-2.5 py-1 rounded-md text-[9px] font-bold border border-white/5 uppercase tracking-wider">
                        {tag}
                    </span>
                ))}
            </div>
        )}
      </div>

      {/* Analytics Meta - Removed redundant overlaps, kept it clean */}
      <div className="p-4 bg-black/60 text-[9px] font-mono text-zinc-500 flex justify-between border-t border-white/5 items-center">
        <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
                <div className="w-1 h-1 rounded-full bg-cyan-500"></div>
                <span>ID: {analysis.id?.substring(0, 8).toUpperCase()}</span>
            </div>
            <span className="text-zinc-800">|</span>
            <span className="uppercase">Secure Auth</span>
        </div>
        <div className="flex items-center gap-2 text-zinc-600">
            <i className="fas fa-history text-[8px]"></i>
            {new Date(analysis.timestamp).toLocaleTimeString([], { hour12: true, hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, icon }: { label: string, value: string, icon: string }) => (
    <div className="bg-zinc-900/30 p-4 rounded-xl border border-white/5 hover:bg-zinc-900/50 hover:border-cyan-500/20 transition-all duration-300 group">
        <div className="flex items-center gap-2 mb-2">
            <i className={`fas ${icon} text-[10px] text-cyan-500/40 group-hover:text-cyan-500 transition-colors`}></i>
            <span className="text-[9px] text-zinc-500 font-bold font-myanmar uppercase tracking-tighter">{label}</span>
        </div>
        <div className="text-xs font-bold text-zinc-100 uppercase tracking-wide truncate font-myanmar">
            {value}
        </div>
    </div>
);

const DetailRow = ({ label, value }: { label: string, value: string }) => (
    <div className="flex justify-between items-start group">
        <span className="text-zinc-500 text-[10px] font-myanmar group-hover:text-zinc-400 transition-colors pt-0.5 uppercase tracking-tight">{label}</span>
        <span className="text-cyan-400/90 text-[10.5px] font-myanmar text-right max-w-[180px] leading-tight group-hover:text-cyan-400 transition-colors">
            {value}
        </span>
    </div>
);

export default AnalysisResults;
