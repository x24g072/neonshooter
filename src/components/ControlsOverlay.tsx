import React from 'react';
import { ArrowLeft, ArrowRight, Zap, Bomb } from 'lucide-react';

interface ControlsOverlayProps {
  onMoveLeftStart: () => void;
  onMoveLeftEnd: () => void;
  onMoveRightStart: () => void;
  onMoveRightEnd: () => void;
  onShootStart: () => void;
  onShootEnd: () => void;
  onBomb: () => void;
  bombCount: number;
}

export const ControlsOverlay: React.FC<ControlsOverlayProps> = ({
  onMoveLeftStart,
  onMoveLeftEnd,
  onMoveRightStart,
  onMoveRightEnd,
  onShootStart,
  onShootEnd,
  onBomb,
  bombCount,
}) => {
  return (
    <div className="absolute bottom-16 left-0 w-full px-4 sm:px-8 pointer-events-none z-20 flex items-center justify-between font-mono select-none">
      
      {/* Directional Touch Controls (Left / Right) */}
      <div className="flex items-center gap-2 pointer-events-auto">
        <button
          onTouchStart={(e) => { e.preventDefault(); onMoveLeftStart(); }}
          onTouchEnd={(e) => { e.preventDefault(); onMoveLeftEnd(); }}
          onMouseDown={onMoveLeftStart}
          onMouseUp={onMoveLeftEnd}
          onMouseLeave={onMoveLeftEnd}
          className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#050505]/80 backdrop-blur-md border border-cyan-400/50 text-cyan-300 flex items-center justify-center active:bg-cyan-500/30 active:scale-95 transition-all glow-cyan shadow-[0_0_15px_rgba(34,211,238,0.3)] cursor-pointer"
          aria-label="左移動"
        >
          <ArrowLeft className="w-7 h-7 sm:w-8 sm:h-8" />
        </button>

        <button
          onTouchStart={(e) => { e.preventDefault(); onMoveRightStart(); }}
          onTouchEnd={(e) => { e.preventDefault(); onMoveRightEnd(); }}
          onMouseDown={onMoveRightStart}
          onMouseUp={onMoveRightEnd}
          onMouseLeave={onMoveRightEnd}
          className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#050505]/80 backdrop-blur-md border border-cyan-400/50 text-cyan-300 flex items-center justify-center active:bg-cyan-500/30 active:scale-95 transition-all glow-cyan shadow-[0_0_15px_rgba(34,211,238,0.3)] cursor-pointer"
          aria-label="右移動"
        >
          <ArrowRight className="w-7 h-7 sm:w-8 sm:h-8" />
        </button>
      </div>

      {/* Action Touch Controls (Bomb & Fire) */}
      <div className="flex items-center gap-3 pointer-events-auto">
        {/* Bomb Button */}
        <button
          onClick={onBomb}
          disabled={bombCount <= 0}
          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
            bombCount > 0
              ? 'bg-amber-500/20 backdrop-blur-md border-amber-400/60 text-amber-300 active:scale-95 shadow-[0_0_15px_rgba(245,158,11,0.3)]'
              : 'bg-black/40 border-white/10 text-white/20 cursor-not-allowed'
          }`}
          aria-label="スペシャルボム"
        >
          <Bomb className="w-5 h-5 text-amber-400" />
          <span className="text-[9px] font-bold text-amber-300">{bombCount}</span>
        </button>

        {/* Rapid Fire Button */}
        <button
          onTouchStart={(e) => { e.preventDefault(); onShootStart(); }}
          onTouchEnd={(e) => { e.preventDefault(); onShootEnd(); }}
          onMouseDown={onShootStart}
          onMouseUp={onShootEnd}
          onMouseLeave={onShootEnd}
          className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-fuchsia-500/20 backdrop-blur-md border-2 border-fuchsia-400/70 text-fuchsia-300 flex flex-col items-center justify-center active:bg-fuchsia-500/40 active:scale-95 transition-all glow-magenta shadow-[0_0_20px_rgba(217,70,239,0.4)] cursor-pointer"
          aria-label="ショット"
        >
          <Zap className="w-7 h-7 sm:w-9 sm:h-9 text-fuchsia-400 fill-fuchsia-400/40" />
          <span className="text-[9px] font-black text-fuchsia-300 tracking-widest">FIRE</span>
        </button>
      </div>

    </div>
  );
};

