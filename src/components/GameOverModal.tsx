import React from 'react';
import { RotateCcw, Trophy, Award, Skull, Target, Zap } from 'lucide-react';
import { GameStats } from '../types';

interface GameOverModalProps {
  stats: GameStats;
  isNewHighScore: boolean;
  onRestart: () => void;
  onHome: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  stats,
  isNewHighScore,
  onRestart,
  onHome,
}) => {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-[#050505]/95 backdrop-blur-md font-mono select-none">
      <div className="relative w-full max-w-lg bg-[#0a0a0d] border border-fuchsia-500/60 rounded-2xl p-6 sm:p-8 glow-magenta flex flex-col items-center text-center shadow-[0_0_50px_rgba(217,70,239,0.3)]">
        
        {/* Skull / Icon */}
        <div className="relative mb-2 flex items-center justify-center">
          <div className="absolute w-16 h-16 rounded-full bg-fuchsia-500/20 blur-xl animate-pulse"></div>
          <Skull className="w-12 h-12 text-fuchsia-500 text-glow-magenta animate-pulse" />
        </div>

        {/* Title */}
        <h2 className="text-3xl sm:text-4xl font-black italic tracking-[0.2em] text-fuchsia-400 text-glow-magenta mb-1 font-mono">
          MISSION FAILED
        </h2>
        <p className="text-xs text-white/50 font-medium tracking-[0.2em] uppercase mb-4">
          CRAFT DESTROYED — SYSTEM CRITICAL
        </p>

        {/* New Record Banner */}
        {isNewHighScore && (
          <div className="mb-4 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/80 text-amber-300 text-xs font-black tracking-widest flex items-center gap-1.5 animate-bounce shadow-[0_0_15px_rgba(245,158,11,0.5)]">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>NEW HIGH SCORE RECORDED!</span>
          </div>
        )}

        {/* Score & Stats Card */}
        <div className="w-full bg-black/60 border border-white/10 rounded-xl p-4 my-2 text-left space-y-3">
          
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="text-xs text-slate-400 font-semibold tracking-wider">FINAL SCORE</span>
            <span className="text-2xl font-black text-cyan-300 text-glow-cyan font-mono">
              {stats.score.toString().padStart(6, '0')}
            </span>
          </div>

          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="text-xs text-slate-400 font-semibold flex items-center gap-1 tracking-wider">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              HIGH SCORE
            </span>
            <span className="text-sm font-bold text-amber-300 text-glow-amber font-mono">
              {stats.highScore.toString().padStart(6, '0')}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1 text-center">
            <div className="bg-black/40 p-2 rounded-lg border border-white/10">
              <Target className="w-3.5 h-3.5 mx-auto text-cyan-400 mb-1" />
              <span className="text-[10px] text-slate-400 block uppercase">Destroyed</span>
              <span className="text-xs font-bold text-slate-200 font-mono">{stats.enemiesDestroyed}</span>
            </div>

            <div className="bg-black/40 p-2 rounded-lg border border-white/10">
              <Zap className="w-3.5 h-3.5 mx-auto text-fuchsia-400 mb-1" />
              <span className="text-[10px] text-slate-400 block uppercase">Boss Kills</span>
              <span className="text-xs font-bold text-slate-200 font-mono">{stats.bossesKilled}</span>
            </div>

            <div className="bg-black/40 p-2 rounded-lg border border-white/10">
              <span className="text-xs font-mono font-bold text-amber-400 block mb-0.5">SECTOR</span>
              <span className="text-[10px] text-slate-400 block uppercase">Reached</span>
              <span className="text-xs font-bold text-slate-200 font-mono">SECTOR {stats.wave}</span>
            </div>
          </div>

        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 w-full mt-4">
          <button
            onClick={onRestart}
            className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-fuchsia-500 via-purple-500 to-cyan-400 text-slate-950 font-black text-sm tracking-[0.15em] flex items-center justify-center gap-2 hover:brightness-110 active:scale-98 transition-all cursor-pointer shadow-[0_0_20px_rgba(217,70,239,0.5)]"
          >
            <RotateCcw className="w-4 h-4 fill-slate-950" />
            <span>RETRY MISSION</span>
          </button>

          <button
            onClick={onHome}
            className="py-3 px-4 rounded-xl bg-black/60 hover:bg-white/10 text-slate-300 border border-white/15 font-bold text-xs tracking-wider transition-all cursor-pointer"
          >
            RETURN TO TITLE
          </button>
        </div>

      </div>
    </div>
  );
};

