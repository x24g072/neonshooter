import React, { useState } from 'react';
import { Play, Rocket, Crosshair, Award, Sliders } from 'lucide-react';

interface StartModalProps {
  onStart: (difficulty: 'EASY' | 'NORMAL' | 'HARD') => void;
  highScore: number;
  sensitivity: number;
  onChangeSensitivity: (value: number) => void;
}

export const StartModal: React.FC<StartModalProps> = ({
  onStart,
  highScore,
  sensitivity,
  onChangeSensitivity,
}) => {
  const [difficulty, setDifficulty] = useState<'EASY' | 'NORMAL' | 'HARD'>('NORMAL');

  // Sensitivity presets
  const presets = [
    { label: '低 (0.7x)', val: 0.7 },
    { label: '標準 (1.0x)', val: 1.0 },
    { label: '高 (1.3x)', val: 1.3 },
    { label: '最高 (1.7x)', val: 1.7 },
  ];

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-3 sm:p-4 bg-[#050505]/90 backdrop-blur-md font-mono select-none overflow-y-auto">
      <div className="relative w-full max-w-md my-auto bg-[#0a0a0d] border border-cyan-500/50 rounded-2xl p-4 sm:p-6 glow-cyan flex flex-col items-center text-center shadow-[0_0_50px_rgba(34,211,238,0.2)] max-h-[95vh] overflow-y-auto">
        
        {/* Neon Glow Header Icon */}
        <div className="relative mb-1 flex items-center justify-center">
          <div className="absolute w-12 h-12 rounded-full bg-cyan-400/20 blur-xl animate-pulse"></div>
          <Rocket className="w-8 h-8 sm:w-9 sm:h-9 text-cyan-400 text-glow-cyan transform -rotate-45" />
        </div>

        {/* Title */}
        <h1 className="text-2xl sm:text-3xl font-black italic tracking-[0.2em] text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-amber-300 drop-shadow-[0_0_15px_rgba(34,211,238,0.8)] font-mono">
          NEON STRIKER
        </h1>
        <p className="text-[10px] sm:text-xs text-cyan-300/80 font-medium tracking-[0.15em] mt-0.5 uppercase">
          ネオンサイバー・縦スクロールシューティング
        </p>

        {/* High Score Badge */}
        {highScore > 0 && (
          <div className="mt-2 flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/40 text-amber-300 text-[11px] font-bold tracking-wider">
            <Award className="w-3.5 h-3.5 text-amber-400" />
            <span>BEST SCORE: {highScore.toString().padStart(6, '0')}</span>
          </div>
        )}

        {/* Compact Controls Instructions Card */}
        <div className="w-full mt-3 bg-black/60 border border-white/10 rounded-xl p-2.5 sm:p-3 text-left text-[11px] text-slate-300">
          <div className="text-cyan-400 font-bold text-[10px] uppercase tracking-[0.15em] mb-1.5 flex items-center gap-1 border-b border-white/10 pb-1">
            <Crosshair className="w-3 h-3" />
            <span>操作方法 (CONTROLS)</span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 text-[10px] text-center pt-0.5">
            <div className="bg-white/5 p-1.5 rounded border border-white/5 flex flex-col items-center justify-center">
              <span className="text-slate-400 text-[9px] mb-0.5">移動</span>
              <span className="font-mono text-cyan-300 font-bold text-[10px]">← → / A D</span>
            </div>
            <div className="bg-white/5 p-1.5 rounded border border-white/5 flex flex-col items-center justify-center">
              <span className="text-slate-400 text-[9px] mb-0.5">ショット</span>
              <span className="font-mono text-fuchsia-300 font-bold text-[10px]">SPACE</span>
            </div>
            <div className="bg-white/5 p-1.5 rounded border border-white/5 flex flex-col items-center justify-center">
              <span className="text-slate-400 text-[9px] mb-0.5">ボム</span>
              <span className="font-mono text-amber-300 font-bold text-[10px]">SHIFT</span>
            </div>
          </div>
          <p className="text-[9px] text-slate-500 text-center mt-1.5 italic font-sans">
            ※ スマホ・タブレットは画面内ボタンで操作可能
          </p>
        </div>

        {/* Difficulty Selection */}
        <div className="w-full mt-3 flex flex-col items-center">
          <span className="text-[9px] text-slate-400 font-semibold uppercase tracking-[0.2em] mb-1.5">
            難易度選択 (DIFFICULTY)
          </span>
          <div className="grid grid-cols-3 gap-1.5 w-full">
            {(['EASY', 'NORMAL', 'HARD'] as const).map((diff) => (
              <button
                key={diff}
                onClick={() => setDifficulty(diff)}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-bold tracking-wider transition-all border cursor-pointer ${
                  difficulty === diff
                    ? diff === 'EASY'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.4)]'
                      : diff === 'NORMAL'
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.4)]'
                      : 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-400 shadow-[0_0_10px_rgba(217,70,239,0.4)]'
                    : 'bg-black/40 text-slate-400 border-white/10 hover:border-white/20'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>

        {/* Move Sensitivity Option */}
        <div className="w-full mt-3 bg-black/40 border border-white/10 rounded-xl p-2.5 sm:p-3 flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-1.5">
            <span className="text-[9px] text-cyan-400 font-semibold uppercase tracking-[0.15em] flex items-center gap-1">
              <Sliders className="w-3 h-3 text-cyan-400" />
              <span>移動感度 (SENSITIVITY)</span>
            </span>
            <span className="text-[11px] font-bold text-cyan-300 font-mono">
              {Math.round(sensitivity * 100)}% ({sensitivity.toFixed(1)}x)
            </span>
          </div>

          {/* Preset Buttons */}
          <div className="grid grid-cols-4 gap-1 w-full mb-2">
            {presets.map((p) => {
              const isActive = Math.abs(sensitivity - p.val) < 0.05;
              return (
                <button
                  key={p.val}
                  onClick={() => onChangeSensitivity(p.val)}
                  className={`py-1 px-0.5 rounded text-[9px] font-bold tracking-tight transition-all border cursor-pointer ${
                    isActive
                      ? 'bg-cyan-500/30 text-cyan-200 border-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.4)]'
                      : 'bg-black/40 text-slate-400 border-white/10 hover:border-white/20'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          {/* Sensitivity Range Slider */}
          <div className="w-full flex items-center gap-2">
            <span className="text-[9px] text-slate-500 font-bold">0.5x</span>
            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={sensitivity}
              onChange={(e) => onChangeSensitivity(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400 hover:accent-cyan-300"
            />
            <span className="text-[9px] text-slate-500 font-bold">2.0x</span>
          </div>
        </div>

        {/* Start Game Button */}
        <button
          onClick={() => onStart(difficulty)}
          className="w-full mt-4 py-3 px-5 rounded-xl bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-amber-400 text-slate-950 font-black text-sm sm:text-base tracking-[0.15em] flex items-center justify-center gap-2 hover:brightness-110 active:scale-98 transition-all cursor-pointer shadow-[0_0_25px_rgba(34,211,238,0.6)] shrink-0"
        >
          <Play className="w-4 h-4 fill-slate-950" />
          <span>MISSION START</span>
        </button>

      </div>
    </div>
  );
};

