import { useState } from 'react';
import { Send, Sparkles, Video, UserPlus, ArrowRight } from 'lucide-react';
import CandidateForm from './components/CandidateForm';
import MeetingRoom from './components/MeetingRoom';

export default function App() {
  const [view, setView] = useState('home');
  const [meetingData, setMeetingData] = useState(null);

  const handleJoin = (code) => {
    setMeetingData({ code, isHost: false });
    setView('meeting');
  };

  const handleHost = () => {
    const randomCode = Math.floor(100000 + Math.random() * 900000).toString();
    setMeetingData({ code: randomCode, isHost: true });
    setView('meeting');
  };

  if (view === 'meeting' && meetingData) {
    return (
      <MeetingRoom 
        meetingCode={meetingData.code} 
        isHost={meetingData.isHost} 
        onLeave={() => setView('home')} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white font-sans selection:bg-emerald-500/30 overflow-hidden">
      {/* Navigation - Recipe 12: Luxury */}
      <nav className="fixed top-0 left-0 right-0 h-20 bg-black/40 backdrop-blur-2xl border-b border-white/5 z-50 px-10 flex items-center justify-between">
        <div className="flex items-center gap-4 group cursor-pointer">
          <div className="w-10 h-10 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)] group-hover:scale-110 transition-transform duration-500">
            <Video className="text-black w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-black text-lg tracking-tighter leading-none">NEURAL<span className="text-emerald-500">MEET</span></span>
            <span className="text-[8px] font-black uppercase tracking-[0.3em] text-white/30">AI Interview Engine</span>
          </div>
        </div>
        
        <div className="flex items-center gap-8">
          <div className="hidden md:flex items-center gap-6 text-[10px] font-black uppercase tracking-widest text-white/40">
            <a href="#" className="hover:text-white transition-colors">Platform</a>
            <a href="#" className="hover:text-white transition-colors">Intelligence</a>
            <a href="#" className="hover:text-white transition-colors">Security</a>
          </div>
          <div className="w-px h-6 bg-white/10" />
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500/80">System Online</span>
          </div>
        </div>
      </nav>

      {/* Main Content - Recipe 11: Split Layout */}
      <main className="h-screen flex pt-20">
        {/* Left Pane: Branding & Hero - Recipe 2: Editorial */}
        <div className="w-1/2 p-20 flex flex-col justify-center relative overflow-hidden border-r border-white/5">
          <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/20 blur-[120px] rounded-full animate-pulse" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 blur-[120px] rounded-full animate-pulse delay-1000" />
          </div>

          <div className="relative z-10">
            <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/5 rounded-full border border-white/10 mb-8 backdrop-blur-md">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/60">Next-Gen Technical Assessment</span>
            </div>
            
            <h1 className="text-[120px] font-black leading-[0.85] tracking-tighter mb-8 bg-gradient-to-b from-white to-white/40 bg-clip-text text-transparent">
              HIRE<br />
              <span className="text-emerald-500">SMARTER.</span>
            </h1>
            
            <p className="text-xl text-white/40 max-w-md leading-relaxed font-medium tracking-tight mb-12">
              The world's first technical interview platform with real-time <span className="text-white/80">Gemini 3.1 Pro</span> integration for candidate verification and code analysis.
            </p>

            <div className="flex items-center gap-12">
              <div className="flex flex-col">
                <span className="text-3xl font-black text-white leading-none mb-1">99.9%</span>
                <span className="text-[9px] font-black uppercase tracking-widest text-white/20">Uptime SLA</span>
              </div>
              <div className="flex flex-col">
                <span className="text-3xl font-black text-white leading-none mb-1">10ms</span>
                <span className="text-[9px] font-black uppercase tracking-widest text-white/20">Sync Latency</span>
              </div>
              <div className="flex flex-col">
                <span className="text-3xl font-black text-white leading-none mb-1">24/7</span>
                <span className="text-[9px] font-black uppercase tracking-widest text-white/20">AI Support</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Pane: Actions - Recipe 8: Clean Utility */}
        <div className="w-1/2 bg-[#0D0D0D] p-20 flex flex-col justify-center items-center">
          <div className="w-full max-w-md space-y-10">
            {/* Join Section */}
            <div className="group bg-white/[0.03] hover:bg-white/[0.05] rounded-[32px] border border-white/5 p-10 transition-all duration-500 hover:scale-[1.02] hover:shadow-[0_30px_60px_rgba(0,0,0,0.5)]">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center border border-emerald-500/20 group-hover:bg-emerald-500 group-hover:text-black transition-all duration-500">
                  <UserPlus className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-black text-2xl tracking-tight">Join Session</h2>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-white/30">Enter 6-digit access code</p>
                </div>
              </div>
              <CandidateForm onJoin={handleJoin} />
            </div>

            <div className="flex items-center gap-4 px-4">
              <div className="h-px flex-1 bg-white/5" />
              <span className="text-[9px] font-black uppercase tracking-[0.3em] text-white/20">OR</span>
              <div className="h-px flex-1 bg-white/5" />
            </div>

            {/* Host Section */}
            <div className="group bg-emerald-500 hover:bg-emerald-400 rounded-[32px] p-10 transition-all duration-500 hover:scale-[1.02] hover:shadow-[0_30px_60px_rgba(16,185,129,0.2)] cursor-pointer" onClick={handleHost}>
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-black/10 rounded-2xl flex items-center justify-center border border-black/10">
                    <Video className="w-6 h-6 text-black" />
                  </div>
                  <div>
                    <h2 className="font-black text-2xl tracking-tight text-black">Host Interview</h2>
                    <p className="text-[10px] font-black uppercase tracking-widest text-black/40">Generate unique meeting ID</p>
                  </div>
                </div>
                <ArrowRight className="w-6 h-6 text-black group-hover:translate-x-2 transition-transform duration-500" />
              </div>
              <p className="text-black/60 text-sm font-medium leading-relaxed">
                Instant deployment of a collaborative coding environment with AI-assisted question generation.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer - Recipe 1: Technical Dashboard */}
      <footer className="fixed bottom-0 left-0 right-0 h-16 px-10 border-t border-white/5 bg-black/40 backdrop-blur-2xl flex items-center justify-between z-50">
        <div className="flex items-center gap-8 text-[9px] font-black uppercase tracking-[0.2em] text-white/20">
          <div className="flex items-center gap-2">
            <div className="w-1 h-1 rounded-full bg-emerald-500" />
            <span>Encrypted End-to-End</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1 h-1 rounded-full bg-emerald-500" />
            <span>GDPR Compliant</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1 h-1 rounded-full bg-emerald-500" />
            <span>ISO 27001 Certified</span>
          </div>
        </div>
        
        <div className="flex items-center gap-6 text-[9px] font-black uppercase tracking-[0.2em] text-white/40">
          <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          <span className="text-white/10">&copy; 2024 NEURALMEET LABS</span>
        </div>
      </footer>
    </div>
  );
}
