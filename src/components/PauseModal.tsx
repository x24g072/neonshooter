import React from 'react';
import { Play, RotateCcw, Volume2, VolumeX, Home, Sliders } from 'lucide-react';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onQuit: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  score: number;
  sensitivity?: number;
  onChangeSensitivity?: (value: number) => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  onResume,
  onRestart,
  onQuit,
  isMuted,
  onToggleMute,
  score,
  sensitivity = 1.0,
  onChangeSensitivity,
}) => {
  const presets = [
    { label: '0.7x', val: 0.7 },
    { label: '1.0x', val: 1.0 },
    { label: '1.3x', val: 1.3 },
    { label: '1.7x', val: 1.7 },
  ];
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-[#050505]/90 backdrop-blur-md font-mono select-none">
      <div className="w-full max-w-md bg-[#0a0a0d] border border-cyan-500/50 rounded-2xl p-6 sm:p-8 glow-cyan flex flex-col items-center text-center shadow-[0_0_40px_rgba(34,211,238,0.3)]">
        
        <h2 className="text-2xl sm:text-3xl font-black text-cyan-300 text-glow-cyan tracking-[0.2em] mb-1 font-mono">
          PAUSED
        </h2>
        <p className="text-xs text-slate-400/80 mb-6 uppercase tracking-widest">SYSTEM SUSPENDED</p>

        <div className="mb-6 px-4 py-2.5 rounded-xl bg-black/60 border border-white/10 text-center w-full">
          <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-[0.2em] block">
            CURRENT SCORE
          </span>
          <span className="text-2xl font-black text-white text-glow-white font-mono">
            {score.toString().padStart(6, '0')}
          </span>
        </div>

        {/* Sensitivity Control in Pause Menu */}
        {onChangeSensitivity && (
          <div className="w-full mb-5 bg-black/40 border border-white/10 rounded-xl p-3 flex flex-col items-center">
            <div className="w-full flex items-center justify-between mb-2">
              <span className="text-[10px] text-cyan-400 font-semibold uppercase tracking-[0.2em] flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                <span>移動感度 (SENSITIVITY)</span>
              </span>
              <span className="text-xs font-bold text-cyan-300 font-mono">
                {Math.round(sensitivity * 100)}% ({sensitivity.toFixed(1)}x)
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1.5 w-full mb-2.5">
              {presets.map((p) => {
                const isActive = Math.abs(sensitivity - p.val) < 0.05;
                return (
                  <button
                    key={p.val}
                    onClick={() => onChangeSensitivity(p.val)}
                    className={`py-1 px-1 rounded text-[10px] font-bold tracking-tight transition-all border cursor-pointer ${
                      isActive
                        ? 'bg-cyan-500/30 text-cyan-200 border-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.4)]'
                        : 'bg-black/40 text-slate-400 border-white/10 hover:border-white/20'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            <div className="w-full flex items-center gap-3">
              <span className="text-[10px] text-slate-500 font-bold">0.5x</span>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={sensitivity}
                onChange={(e) => onChangeSensitivity(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400 hover:accent-cyan-300"
              />
              <span className="text-[10px] text-slate-500 font-bold">2.0x</span>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3 w-full">
          <button
            onClick={onResume}
            className="w-full py-3 px-4 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-sm tracking-[0.15em] flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_0_20px_rgba(34,211,238,0.5)]"
          >
            <Play className="w-4 h-4 fill-slate-950" />
            <span>RESUME MISSION</span>
          </button>

          <button
            onClick={onRestart}
            className="w-full py-2.5 px-4 rounded-xl bg-black/60 hover:bg-white/10 text-white/90 border border-white/15 font-bold text-xs tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-cyan-400" />
            <span>RETRY MISSION</span>
          </button>

          <button
            onClick={onToggleMute}
            className="w-full py-2.5 px-4 rounded-xl bg-black/60 hover:bg-white/10 text-white/90 border border-white/15 font-bold text-xs tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            {isMuted ? (
              <>
                <VolumeX className="w-4 h-4 text-fuchsia-400" />
                <span>SOUND: OFF</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-cyan-400" />
                <span>SOUND: ON</span>
              </>
            )}
          </button>

          <button
            onClick={onQuit}
            className="w-full py-2.5 px-4 rounded-xl bg-black/40 hover:bg-white/5 text-slate-400 border border-white/10 font-bold text-xs tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>RETURN TO TITLE</span>
          </button>
        </div>

      </div>
    </div>
  );
};

