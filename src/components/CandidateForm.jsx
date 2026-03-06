import React, { useState } from 'react';
import { LogIn, Hash } from 'lucide-react';

export default function CandidateForm({ onJoin }) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (code.length !== 6) return;

    setLoading(true);
    setTimeout(() => {
      onJoin(code);
      setLoading(false);
    }, 600);
  };

  const handleCodeChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 6);
    setCode(val);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Access Credentials</label>
          <Hash className="w-3.5 h-3.5 text-white/20" />
        </div>
        <div className="relative group">
          <input
            type="text"
            value={code}
            onChange={handleCodeChange}
            className="w-full px-6 py-5 bg-black/40 border border-white/10 rounded-2xl font-black text-4xl tracking-[0.4em] text-center text-white focus:outline-none focus:border-emerald-500/50 focus:ring-4 focus:ring-emerald-500/5 transition-all placeholder:text-white/5"
            placeholder="000000"
            required
          />
          <div className="absolute inset-0 rounded-2xl border border-emerald-500/0 group-focus-within:border-emerald-500/20 pointer-events-none transition-all duration-500" />
        </div>
        <p className="text-[9px] font-bold text-white/20 uppercase tracking-widest text-center leading-relaxed">
          The 6-digit synchronization key is required to establish a peer-to-peer connection.
        </p>
      </div>

      <button
        type="submit"
        disabled={code.length !== 6 || loading}
        className={`w-full py-5 rounded-2xl font-black text-lg transition-all duration-500 flex items-center justify-center gap-3 overflow-hidden relative
          ${code.length !== 6 || loading 
            ? 'bg-white/5 text-white/10 cursor-not-allowed border border-white/5' 
            : 'bg-white text-black hover:scale-[1.02] active:scale-[0.98] shadow-[0_20px_40px_rgba(255,255,255,0.1)]'}`}
      >
        {loading ? (
          <div className="w-6 h-6 border-4 border-black/10 border-t-black rounded-full animate-spin" />
        ) : (
          <>
            <LogIn className="w-5 h-5" /> 
            <span className="tracking-tight">Initialize Connection</span>
          </>
        )}
      </button>
    </form>
  );
}
