import React, { useState, useCallback } from 'react';
import { GameStatus, Player, GameStats } from './types';
import { HUD } from './components/HUD';
import { StartModal } from './components/StartModal';
import { PauseModal } from './components/PauseModal';
import { GameOverModal } from './components/GameOverModal';
import { ControlsOverlay } from './components/ControlsOverlay';
import { ShooterGameCanvas } from './components/ShooterGameCanvas';
import { soundManager } from './utils/audio';

export default function App() {
  const [gameStatus, setGameStatus] = useState<GameStatus>('START');
  const [difficulty, setDifficulty] = useState<'EASY' | 'NORMAL' | 'HARD'>('NORMAL');
  const [isMuted, setIsMuted] = useState<boolean>(() => soundManager.getMuted());
  const [wave, setWave] = useState<number>(1);

  // Move Sensitivity (Default 1.0x)
  const [sensitivity, setSensitivity] = useState<number>(() => {
    const saved = localStorage.getItem('neon_shooter_sensitivity');
    return saved ? parseFloat(saved) : 1.0;
  });

  const handleChangeSensitivity = (val: number) => {
    const rounded = Math.round(val * 10) / 10;
    setSensitivity(rounded);
    localStorage.setItem('neon_shooter_sensitivity', rounded.toString());
  };

  const [player, setPlayer] = useState<Player>({
    x: 0,
    y: 0,
    width: 38,
    height: 48,
    speed: 7,
    lives: 3,
    maxLives: 5,
    score: 0,
    highScore: 0,
    shield: false,
    shieldTime: 0,
    spreadShot: false,
    spreadTime: 0,
    bombs: 2,
    invulnerableTime: 0,
  });

  const [finalStats, setFinalStats] = useState<GameStats>({
    score: 0,
    highScore: 0,
    enemiesDestroyed: 0,
    bossesKilled: 0,
    wave: 1,
  });
  const [isNewHighScore, setIsNewHighScore] = useState<boolean>(false);

  // Handlers
  const handleStartGame = (selectedDiff: 'EASY' | 'NORMAL' | 'HARD') => {
    setDifficulty(selectedDiff);
    setGameStatus('PLAYING');
  };

  const handleToggleMute = () => {
    const muted = soundManager.toggleMute();
    setIsMuted(muted);
  };

  const handleTogglePause = () => {
    if (gameStatus === 'PLAYING') {
      setGameStatus('PAUSED');
    } else if (gameStatus === 'PAUSED') {
      setGameStatus('PLAYING');
    }
  };

  const handleGameOver = useCallback((stats: GameStats, newHigh: boolean) => {
    setFinalStats(stats);
    setIsNewHighScore(newHigh);
    setGameStatus('GAMEOVER');
  }, []);

  const handleTriggerBomb = () => {
    const triggerFn = (window as unknown as { triggerPlayerBomb?: () => void }).triggerPlayerBomb;
    if (triggerFn) {
      triggerFn();
    }
  };

  // Touch control triggers
  const handleMoveLeftStart = () => {
    const fn = (window as unknown as { setTouchMoveLeft?: (a: boolean) => void }).setTouchMoveLeft;
    if (fn) fn(true);
  };
  const handleMoveLeftEnd = () => {
    const fn = (window as unknown as { setTouchMoveLeft?: (a: boolean) => void }).setTouchMoveLeft;
    if (fn) fn(false);
  };

  const handleMoveRightStart = () => {
    const fn = (window as unknown as { setTouchMoveRight?: (a: boolean) => void }).setTouchMoveRight;
    if (fn) fn(true);
  };
  const handleMoveRightEnd = () => {
    const fn = (window as unknown as { setTouchMoveRight?: (a: boolean) => void }).setTouchMoveRight;
    if (fn) fn(false);
  };

  const handleShootStart = () => {
    const fn = (window as unknown as { setTouchShoot?: (a: boolean) => void }).setTouchShoot;
    if (fn) fn(true);
  };
  const handleShootEnd = () => {
    const fn = (window as unknown as { setTouchShoot?: (a: boolean) => void }).setTouchShoot;
    if (fn) fn(false);
  };

  return (
    <main className="relative w-screen h-screen bg-slate-950 overflow-hidden flex flex-col justify-center items-center select-none font-orbitron">
      {/* Game Outer Shell */}
      <div className="relative w-full max-w-4xl h-full max-h-[1000px] border-x border-cyan-900/30 shadow-[0_0_50px_rgba(6,182,212,0.15)] flex flex-col">
        
        {/* CRT Scanline & Vignette Overlay */}
        <div className="absolute inset-0 pointer-events-none z-50 crt-scanlines opacity-40"></div>
        <div className="absolute inset-0 pointer-events-none z-50 crt-vignette opacity-80"></div>

        {/* HUD Layer */}
        <HUD
          player={player}
          gameStatus={gameStatus}
          wave={wave}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          onTogglePause={handleTogglePause}
          onTriggerBomb={handleTriggerBomb}
        />

        {/* Core Canvas Layer */}
        <ShooterGameCanvas
          gameStatus={gameStatus}
          difficulty={difficulty}
          sensitivity={sensitivity}
          onGameOver={handleGameOver}
          onUpdatePlayer={setPlayer}
          onUpdateWave={setWave}
        />

        {/* Touch & On-screen Controls Overlay */}
        {gameStatus === 'PLAYING' && (
          <ControlsOverlay
            onMoveLeftStart={handleMoveLeftStart}
            onMoveLeftEnd={handleMoveLeftEnd}
            onMoveRightStart={handleMoveRightStart}
            onMoveRightEnd={handleMoveRightEnd}
            onShootStart={handleShootStart}
            onShootEnd={handleShootEnd}
            onBomb={handleTriggerBomb}
            bombCount={player.bombs}
          />
        )}

        {/* Start Modal */}
        {gameStatus === 'START' && (
          <StartModal
            onStart={handleStartGame}
            highScore={player.highScore}
            sensitivity={sensitivity}
            onChangeSensitivity={handleChangeSensitivity}
          />
        )}

        {/* Pause Modal */}
        {gameStatus === 'PAUSED' && (
          <PauseModal
            onResume={() => setGameStatus('PLAYING')}
            onRestart={() => setGameStatus('START')}
            onQuit={() => setGameStatus('START')}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            score={player.score}
            sensitivity={sensitivity}
            onChangeSensitivity={handleChangeSensitivity}
          />
        )}

        {/* Game Over Modal */}
        {gameStatus === 'GAMEOVER' && (
          <GameOverModal
            stats={finalStats}
            isNewHighScore={isNewHighScore}
            onRestart={() => setGameStatus('START')}
            onHome={() => setGameStatus('START')}
          />
        )}

        {/* Theme Footer Info Bar */}
        <footer className="p-3 sm:p-4 flex justify-between items-center z-40 bg-[#050505]/90 backdrop-blur-md border-t border-white/10 text-white/70 font-mono text-xs select-none">
          <div className="flex gap-4 sm:gap-6">
            <div className="flex items-center gap-2">
              <div className="px-1.5 py-0.5 border border-white/30 text-[10px] w-14 text-center rounded bg-black/40">ARROW</div>
              <span className="text-[10px] text-white/40 uppercase tracking-widest hidden sm:inline">Movement</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="px-1.5 py-0.5 border border-white/30 text-[10px] w-14 text-center rounded bg-black/40">SPACE</div>
              <span className="text-[10px] text-white/40 uppercase tracking-widest hidden sm:inline">Rapid Fire</span>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981] animate-pulse"></div>
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">System Online</span>
            </div>
            <div className="h-3 w-[1px] bg-white/20"></div>
            <span className="text-[10px] text-white/30">VER 2.4.0-STG</span>
          </div>
        </footer>

      </div>
    </main>
  );
}
