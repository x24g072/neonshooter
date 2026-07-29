import React from 'react';
import { Shield, Zap, Volume2, VolumeX, Pause, Play, Bomb } from 'lucide-react';
import { Player, GameStatus } from '../types';

interface HUDProps {
  player: Player;
  gameStatus: GameStatus;
  wave: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onTogglePause: () => void;
  onTriggerBomb: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  player,
  gameStatus,
  wave,
  isMuted,
  onToggleMute,
  onTogglePause,
  onTriggerBomb,
}) => {
  return (
    <div className="absolute top-0 left-0 w-full pointer-events-none z-30 flex flex-col font-mono select-none">
      {/* Top Header Bar matching Elegant Dark Design */}
      <header className="flex justify-between items-center px-4 sm:px-8 py-3 bg-[#050505]/70 backdrop-blur-md border-b border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.8)]">
        
        {/* Left: Player & Score */}
        <div className="flex flex-col">
          <span className="text-[10px] tracking-[0.3em] text-cyan-400 uppercase font-bold opacity-80">
            Player One
          </span>
          <div className="text-xl sm:text-2xl font-black italic tracking-tight text-white text-glow-white font-mono">
            SCORE: {player.score.toString().padStart(6, '0')}
          </div>
          <div className="text-[10px] text-amber-400/80 font-semibold tracking-wider">
            HI: {player.highScore.toString().padStart(6, '0')}
          </div>
        </div>

        {/* Center Title */}
        <div className="hidden sm:flex flex-col items-center">
          <div className="text-base sm:text-lg font-bold tracking-[0.4em] text-fuchsia-400 text-glow-magenta">
            NEON STRIKER
          </div>
          <div className="h-[1px] w-36 sm:w-48 bg-gradient-to-r from-transparent via-fuchsia-500 to-transparent opacity-80 my-0.5"></div>
          <span className="text-[9px] text-white/50 tracking-[0.2em] uppercase font-sans">
            Sector Delta
          </span>
        </div>

        {/* Right: Stability / Life Blocks & Action Controls */}
        <div className="flex flex-col items-end gap-1">
          <span className="text-[10px] tracking-[0.3em] text-fuchsia-400 uppercase font-bold opacity-80">
            Stability
          </span>
          <div className="flex items-center gap-1.5">
            {Array.from({ length: player.maxLives }).map((_, i) => {
              const isFilled = i < player.lives;
              return (
                <div
                  key={i}
                  className={`w-5 sm:w-7 h-3 sm:h-3.5 border transition-all duration-300 ${
                    isFilled
                      ? 'bg-cyan-400 border-cyan-300 shadow-[0_0_10px_#22d3ee]'
                      : 'border-cyan-900/60 bg-cyan-950/20'
                  }`}
                />
              );
            })}
          </div>

          {/* Controls menu bar */}
          <div className="flex items-center gap-2 mt-1 pointer-events-auto">
            {gameStatus === 'PLAYING' && (
              <button
                onClick={onTriggerBomb}
                disabled={player.bombs <= 0}
                className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold tracking-wider transition-all border ${
                  player.bombs > 0
                    ? 'bg-amber-500/20 text-amber-300 border-amber-400/60 hover:bg-amber-500/30 active:scale-95 shadow-[0_0_8px_rgba(245,158,11,0.4)] cursor-pointer'
                    : 'bg-black/40 text-white/30 border-white/10 cursor-not-allowed'
                }`}
                title="ボム"
              >
                <Bomb className="w-3 h-3 text-amber-400" />
                <span>BOMB ({player.bombs})</span>
              </button>
            )}

            {(gameStatus === 'PLAYING' || gameStatus === 'PAUSED') && (
              <button
                onClick={onTogglePause}
                className="p-1 rounded bg-black/60 hover:bg-white/10 text-white/80 border border-white/20 transition-all cursor-pointer"
                title={gameStatus === 'PAUSED' ? '再開' : '一時停止'}
              >
                {gameStatus === 'PAUSED' ? (
                  <Play className="w-3.5 h-3.5 text-cyan-400 fill-cyan-400" />
                ) : (
                  <Pause className="w-3.5 h-3.5 text-white/80" />
                )}
              </button>
            )}

            <button
              onClick={onToggleMute}
              className="p-1 rounded bg-black/60 hover:bg-white/10 text-white/80 border border-white/20 transition-all cursor-pointer"
              title={isMuted ? 'ミュート解除' : 'ミュート'}
            >
              {isMuted ? (
                <VolumeX className="w-3.5 h-3.5 text-fuchsia-400" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
              )}
            </button>
          </div>
        </div>

      </header>

      {/* Sector Badge (Bottom Right side) */}
      <div className="absolute top-20 right-4 sm:right-6 p-2.5 sm:p-3 border-l-2 border-fuchsia-500 bg-fuchsia-950/20 backdrop-blur-md text-right border-y border-r border-white/5 shadow-[0_0_15px_rgba(217,70,239,0.2)]">
        <span className="block text-[9px] uppercase tracking-[0.2em] text-white/50 font-bold">
          Current Sector
        </span>
        <span className="block text-base sm:text-lg font-bold tracking-[0.15em] text-fuchsia-300 text-glow-magenta">
          BETA-0{wave}
        </span>
      </div>

      {/* Active Buff / Power-up Status Badges */}
      <div className="flex items-center gap-2 px-4 sm:px-8 mt-2">
        {player.shield && (
          <div className="flex items-center gap-1.5 px-3 py-1 bg-cyan-950/80 border border-cyan-400/80 text-cyan-300 text-[10px] font-bold tracking-wider uppercase glow-cyan">
            <Shield className="w-3.5 h-3.5 text-cyan-400 fill-cyan-400/30" />
            <span>Shield Active ({Math.ceil(player.shieldTime)}s)</span>
          </div>
        )}

        {player.spreadShot && (
          <div className="flex items-center gap-1.5 px-3 py-1 bg-fuchsia-950/80 border border-fuchsia-400/80 text-fuchsia-300 text-[10px] font-bold tracking-wider uppercase glow-magenta">
            <Zap className="w-3.5 h-3.5 text-fuchsia-400 fill-fuchsia-400/30" />
            <span>3Way Beam ({Math.ceil(player.spreadTime)}s)</span>
          </div>
        )}
      </div>
    </div>
  );
};

