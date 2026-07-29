import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Player, Bullet, Enemy, Particle, PowerUp, Star, GameStatus, GameStats, EnemyType, PowerUpType } from '../types';
import { soundManager } from '../utils/audio';

interface ShooterGameCanvasProps {
  gameStatus: GameStatus;
  difficulty: 'EASY' | 'NORMAL' | 'HARD';
  sensitivity: number;
  onGameOver: (stats: GameStats, isNewHighScore: boolean) => void;
  onUpdatePlayer: (player: Player) => void;
  onUpdateWave: (wave: number) => void;
}

export const ShooterGameCanvas: React.FC<ShooterGameCanvasProps> = ({
  gameStatus,
  difficulty,
  sensitivity,
  onGameOver,
  onUpdatePlayer,
  onUpdateWave,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Sensitivity Ref to access in 60FPS loop
  const sensitivityRef = useRef<number>(sensitivity);
  useEffect(() => {
    sensitivityRef.current = sensitivity;
  }, [sensitivity]);

  // High score persistent state
  const [highScore, setHighScore] = useState<number>(() => {
    const saved = localStorage.getItem('neon_shooter_highscore');
    return saved ? parseInt(saved, 10) : 0;
  });

  // Game Loop References
  const animationFrameId = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(performance.now());
  const shootTimerRef = useRef<number>(0);
  const spawnTimerRef = useRef<number>(0);

  // Control Keys State
  const keysRef = useRef<{ [key: string]: boolean }>({});
  const touchLeftRef = useRef<boolean>(false);
  const touchRightRef = useRef<boolean>(false);
  const touchShootRef = useRef<boolean>(false);

  // Main Game State Objects held in Refs for 60FPS mutation
  const playerRef = useRef<Player>({
    x: 300,
    y: 700,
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

  const bulletsRef = useRef<Bullet[]>([]);
  const enemiesRef = useRef<Enemy[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const powerUpsRef = useRef<PowerUp[]>([]);
  const starsRef = useRef<Star[]>([]);
  const gridOffsetYRef = useRef<number>(0);

  // Stats
  const statsRef = useRef<GameStats>({
    score: 0,
    highScore: 0,
    enemiesDestroyed: 0,
    bossesKilled: 0,
    wave: 1,
  });

  // Difficulty Multipliers
  const diffMultiplier = difficulty === 'EASY' ? 0.75 : difficulty === 'HARD' ? 1.4 : 1.0;

  // Initialize Canvas & Stars
  const initGameWorld = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = canvas.width;
    const height = canvas.height;

    // Reset Player
    const initialLives = difficulty === 'EASY' ? 4 : 3;
    playerRef.current = {
      x: width / 2,
      y: height - 100,
      width: 38,
      height: 48,
      speed: difficulty === 'EASY' ? 8 : 7,
      lives: initialLives,
      maxLives: 5,
      score: 0,
      highScore: highScore,
      shield: false,
      shieldTime: 0,
      spreadShot: false,
      spreadTime: 0,
      bombs: difficulty === 'EASY' ? 3 : 2,
      invulnerableTime: 2.0, // Initial invulnerability
    };

    bulletsRef.current = [];
    enemiesRef.current = [];
    particlesRef.current = [];
    powerUpsRef.current = [];

    // Create dual-layer Stars
    const stars: Star[] = [];
    for (let i = 0; i < 90; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 2 + 0.8,
        speed: Math.random() * 2 + 0.5,
        brightness: Math.random() * 0.8 + 0.2,
        color: Math.random() > 0.4 ? '#06b6d4' : Math.random() > 0.5 ? '#ec4899' : '#ffffff',
      });
    }
    starsRef.current = stars;

    statsRef.current = {
      score: 0,
      highScore: highScore,
      enemiesDestroyed: 0,
      bossesKilled: 0,
      wave: 1,
    };

    onUpdatePlayer(playerRef.current);
    onUpdateWave(1);
  }, [difficulty, highScore, onUpdatePlayer, onUpdateWave]);

  // Handle Resize
  useEffect(() => {
    const updateSize = () => {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas) return;

      const rect = container.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;

      // Keep player inside canvas
      if (playerRef.current.x > rect.width) {
        playerRef.current.x = rect.width / 2;
      }
      if (playerRef.current.y > rect.height) {
        playerRef.current.y = rect.height - 100;
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Keyboard Event Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;

      // Bomb hotkey
      if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && gameStatus === 'PLAYING') {
        triggerBomb();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameStatus]);

  // Public/Touch trigger for Bomb
  const triggerBomb = useCallback(() => {
    const player = playerRef.current;
    if (player.bombs <= 0 || gameStatus !== 'PLAYING') return;

    player.bombs -= 1;
    soundManager.playBomb();

    // Destroy all enemy bullets
    bulletsRef.current = bulletsRef.current.filter((b) => !b.isEnemy);

    const canvas = canvasRef.current;
    const width = canvas ? canvas.width : 600;
    const height = canvas ? canvas.height : 800;

    let bossKilled = false;

    // Instantly destroy all active enemies and award points
    enemiesRef.current.forEach((enemy) => {
      statsRef.current.score += enemy.scoreValue;
      statsRef.current.enemiesDestroyed += 1;
      if (enemy.type === 'BOSS') {
        statsRef.current.bossesKilled += 1;
        bossKilled = true;
      }

      // Explosion blast particles for each enemy
      const pCount = enemy.type === 'BOSS' ? 40 : 16;
      for (let i = 0; i < pCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 6 + 2;
        particlesRef.current.push({
          x: enemy.x + enemy.width / 2,
          y: enemy.y + enemy.height / 2,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() * 5 + 2,
          color: enemy.color,
          life: 0.6,
          maxLife: 0.6,
        });
      }

      // Chance to drop power-up
      const dropChance = enemy.type === 'BOSS' ? 1.0 : enemy.type === 'HEAVY' ? 0.35 : 0.12;
      if (Math.random() < dropChance) {
        const types: PowerUpType[] = ['SPREAD', 'SHIELD', 'REPAIR', 'SPEED'];
        const pType = types[Math.floor(Math.random() * types.length)];
        powerUpsRef.current.push({
          id: Math.random().toString(),
          x: enemy.x + enemy.width / 2,
          y: enemy.y + enemy.height / 2,
          type: pType,
          vy: 2.0,
          size: 16,
        });
      }
    });

    if (enemiesRef.current.length > 0) {
      soundManager.playExplosion(bossKilled);
    }

    // Clear all enemies from field immediately
    enemiesRef.current = [];

    // Update score and highscore
    player.score = statsRef.current.score;
    if (player.score > highScore) {
      setHighScore(player.score);
      localStorage.setItem('neon_shooter_highscore', player.score.toString());
      player.highScore = player.score;
    }

    // Create huge central shockwave particle ring
    for (let i = 0; i < 60; i++) {
      const angle = (i / 60) * Math.PI * 2;
      const speed = Math.random() * 6 + 8;
      particlesRef.current.push({
        x: width / 2,
        y: height / 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 8 + 3,
        color: '#f59e0b',
        life: 1.0,
        maxLife: 1.0,
      });
    }

    onUpdatePlayer({ ...player });
  }, [gameStatus, highScore, onUpdatePlayer]);

  // Expose bomb trigger to window for HUD/Touch controls if needed
  useEffect(() => {
    (window as unknown as { triggerPlayerBomb?: () => void }).triggerPlayerBomb = triggerBomb;
    return () => {
      delete (window as unknown as { triggerPlayerBomb?: () => void }).triggerPlayerBomb;
    };
  }, [triggerBomb]);

  // Touch control callbacks
  const setTouchMoveLeft = (active: boolean) => { touchLeftRef.current = active; };
  const setTouchMoveRight = (active: boolean) => { touchRightRef.current = active; };
  const setTouchShoot = (active: boolean) => { touchShootRef.current = active; };

  useEffect(() => {
    (window as unknown as {
      setTouchMoveLeft?: (a: boolean) => void;
      setTouchMoveRight?: (a: boolean) => void;
      setTouchShoot?: (a: boolean) => void;
    }).setTouchMoveLeft = setTouchMoveLeft;

    (window as unknown as {
      setTouchMoveLeft?: (a: boolean) => void;
      setTouchMoveRight?: (a: boolean) => void;
      setTouchShoot?: (a: boolean) => void;
    }).setTouchMoveRight = setTouchMoveRight;

    (window as unknown as {
      setTouchMoveLeft?: (a: boolean) => void;
      setTouchMoveRight?: (a: boolean) => void;
      setTouchShoot?: (a: boolean) => void;
    }).setTouchShoot = setTouchShoot;
  }, []);

  // Spawn Enemy Logic
  const spawnEnemy = (width: number, height: number) => {
    const wave = Math.floor(statsRef.current.score / 2000) + 1;
    statsRef.current.wave = wave;
    onUpdateWave(wave);

    const rand = Math.random();
    let type: EnemyType = 'SCOUT';
    let enemyWidth = 32;
    let enemyHeight = 32;
    let hp = 10 + wave * 2;
    let color = '#10b981'; // Green scout
    let scoreVal = 100;
    let shootInterval = 2.5;
    let vy = (Math.random() * 1.5 + 2.0) * diffMultiplier;

    // Boss check every 10,000 points or if no boss exists and score milestone reached
    const shouldSpawnBoss = statsRef.current.score >= 10000 && 
      !enemiesRef.current.some(e => e.type === 'BOSS') &&
      Math.random() < 0.15;

    if (shouldSpawnBoss) {
      type = 'BOSS';
      enemyWidth = 90;
      enemyHeight = 70;
      hp = 250 + wave * 50;
      color = '#a855f7'; // Purple boss
      scoreVal = 2500;
      shootInterval = 0.8;
      vy = 0.5;
    } else if (rand > 0.7) {
      type = 'HEAVY';
      enemyWidth = 46;
      enemyHeight = 46;
      hp = 35 + wave * 5;
      color = '#ec4899'; // Magenta heavy
      scoreVal = 300;
      shootInterval = 1.8;
      vy = (Math.random() * 0.8 + 1.2) * diffMultiplier;
    } else if (rand > 0.35) {
      type = 'FIGHTER';
      enemyWidth = 36;
      enemyHeight = 36;
      hp = 20 + wave * 3;
      color = '#06b6d4'; // Cyan fighter
      scoreVal = 180;
      shootInterval = 2.0;
      vy = (Math.random() * 1.2 + 1.8) * diffMultiplier;
    }

    const x = Math.random() * (width - enemyWidth - 40) + 20;
    const vx = type === 'BOSS' ? 2 : (Math.random() - 0.5) * 1.5;

    enemiesRef.current.push({
      id: Math.random().toString(),
      x,
      y: -enemyHeight,
      width: enemyWidth,
      height: enemyHeight,
      vx,
      vy,
      type,
      hp,
      maxHp: hp,
      color,
      scoreValue: scoreVal,
      shootTimer: Math.random() * shootInterval,
      shootInterval,
    });
  };

  // Main Loop logic (Update & Render)
  const gameLoop = useCallback((timestamp: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dt = Math.min((timestamp - lastTimeRef.current) / 1000, 0.1);
    lastTimeRef.current = timestamp;

    const width = canvas.width;
    const height = canvas.height;

    if (gameStatus === 'PLAYING') {
      const player = playerRef.current;

      // 1. Player Timers
      if (player.invulnerableTime > 0) {
        player.invulnerableTime -= dt;
      }
      if (player.shield) {
        player.shieldTime -= dt;
        if (player.shieldTime <= 0) player.shield = false;
      }
      if (player.spreadShot) {
        player.spreadTime -= dt;
        if (player.spreadTime <= 0) player.spreadShot = false;
      }

      // 2. Player Movement
      const keys = keysRef.current;
      let moveX = 0;
      let moveY = 0;

      if (keys['ArrowLeft'] || keys['KeyA'] || touchLeftRef.current) moveX -= 1;
      if (keys['ArrowRight'] || keys['KeyD'] || touchRightRef.current) moveX += 1;
      if (keys['ArrowUp'] || keys['KeyW']) moveY -= 1;
      if (keys['ArrowDown'] || keys['KeyS']) moveY += 1;

      // Normalize diagonal
      if (moveX !== 0 && moveY !== 0) {
        moveX *= 0.7071;
        moveY *= 0.7071;
      }

      const currentSpeed = player.speed * sensitivityRef.current;
      player.x += moveX * currentSpeed;
      player.y += moveY * currentSpeed;

      // Clamp Player Position
      player.x = Math.max(player.width / 2, Math.min(width - player.width / 2, player.x));
      player.y = Math.max(height * 0.6, Math.min(height - player.height / 2, player.y));

      // Thruster particles
      if (Math.random() < 0.6) {
        particlesRef.current.push({
          x: player.x + (Math.random() - 0.5) * 10,
          y: player.y + player.height / 2,
          vx: (Math.random() - 0.5) * 1.5,
          vy: Math.random() * 3 + 3,
          size: Math.random() * 3 + 1,
          color: player.shield ? '#06b6d4' : '#ec4899',
          life: 0.3,
          maxLife: 0.3,
        });
      }

      // 3. Player Firing
      shootTimerRef.current += dt;
      const isFiring = keys['Space'] || touchShootRef.current;
      const fireInterval = player.spreadShot ? 0.12 : 0.16;

      if (isFiring && shootTimerRef.current >= fireInterval) {
        shootTimerRef.current = 0;
        soundManager.playPlayerShoot();

        const bulletVy = -13;
        if (player.spreadShot) {
          // 3-WAY Shot
          bulletsRef.current.push(
            { id: Math.random().toString(), x: player.x, y: player.y - 20, vx: 0, vy: bulletVy, radius: 4, isEnemy: false, color: '#ec4899', damage: 12 },
            { id: Math.random().toString(), x: player.x - 10, y: player.y - 15, vx: -3, vy: bulletVy, radius: 3.5, isEnemy: false, color: '#06b6d4', damage: 10 },
            { id: Math.random().toString(), x: player.x + 10, y: player.y - 15, vx: 3, vy: bulletVy, radius: 3.5, isEnemy: false, color: '#06b6d4', damage: 10 }
          );
        } else {
          // Double Beam
          bulletsRef.current.push(
            { id: Math.random().toString(), x: player.x - 8, y: player.y - 20, vx: 0, vy: bulletVy, radius: 3.5, isEnemy: false, color: '#06b6d4', damage: 12 },
            { id: Math.random().toString(), x: player.x + 8, y: player.y - 20, vx: 0, vy: bulletVy, radius: 3.5, isEnemy: false, color: '#06b6d4', damage: 12 }
          );
        }
      }

      // 4. Enemy Spawning
      spawnTimerRef.current += dt;
      const spawnInterval = Math.max(0.6, (1.8 - statsRef.current.wave * 0.15) / diffMultiplier);
      if (spawnTimerRef.current >= spawnInterval) {
        spawnTimerRef.current = 0;
        spawnEnemy(width, height);
      }

      // 5. Update Bullets
      bulletsRef.current.forEach((b) => {
        b.x += b.vx;
        b.y += b.vy;
      });
      // Filter out of bounds
      bulletsRef.current = bulletsRef.current.filter(
        (b) => b.x >= -20 && b.x <= width + 20 && b.y >= -20 && b.y <= height + 20
      );

      // 6. Update Enemies & Enemy Shooting
      enemiesRef.current.forEach((enemy) => {
        enemy.x += enemy.vx;
        enemy.y += enemy.vy;

        // Bounce Boss or Fighter on edges
        if (enemy.type === 'BOSS' || enemy.type === 'HEAVY') {
          if (enemy.x <= 10 || enemy.x + enemy.width >= width - 10) {
            enemy.vx *= -1;
          }
          if (enemy.type === 'BOSS' && enemy.y > 100) {
            enemy.vy = 0; // Boss stays near top
          }
        }

        // Enemy Shooting
        enemy.shootTimer += dt;
        if (enemy.shootTimer >= enemy.shootInterval && enemy.y > 0 && enemy.y < height - 100) {
          enemy.shootTimer = 0;
          soundManager.playEnemyShoot();

          if (enemy.type === 'HEAVY') {
            // 3-way spread
            bulletsRef.current.push(
              { id: Math.random().toString(), x: enemy.x + enemy.width / 2, y: enemy.y + enemy.height, vx: -2, vy: 5, radius: 4, isEnemy: true, color: '#f43f5e', damage: 1 },
              { id: Math.random().toString(), x: enemy.x + enemy.width / 2, y: enemy.y + enemy.height, vx: 0, vy: 5.5, radius: 4, isEnemy: true, color: '#f43f5e', damage: 1 },
              { id: Math.random().toString(), x: enemy.x + enemy.width / 2, y: enemy.y + enemy.height, vx: 2, vy: 5, radius: 4, isEnemy: true, color: '#f43f5e', damage: 1 }
            );
          } else if (enemy.type === 'BOSS') {
            // Aimed orb + side shots
            const angle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
            bulletsRef.current.push(
              { id: Math.random().toString(), x: enemy.x + enemy.width / 2, y: enemy.y + enemy.height, vx: Math.cos(angle) * 6, vy: Math.sin(angle) * 6, radius: 5, isEnemy: true, color: '#a855f7', damage: 1 },
              { id: Math.random().toString(), x: enemy.x + 10, y: enemy.y + enemy.height, vx: -2, vy: 4.5, radius: 4, isEnemy: true, color: '#a855f7', damage: 1 },
              { id: Math.random().toString(), x: enemy.x + enemy.width - 10, y: enemy.y + enemy.height, vx: 2, vy: 4.5, radius: 4, isEnemy: true, color: '#a855f7', damage: 1 }
            );
          } else if (enemy.type === 'FIGHTER') {
            // Straight plasma bullet
            bulletsRef.current.push({
              id: Math.random().toString(),
              x: enemy.x + enemy.width / 2,
              y: enemy.y + enemy.height,
              vx: 0,
              vy: 5.5,
              radius: 3.5,
              isEnemy: true,
              color: '#f59e0b',
              damage: 1,
            });
          }
        }
      });

      // Remove enemies that fell off bottom
      enemiesRef.current = enemiesRef.current.filter((e) => e.y < height + 60);

      // 7. Update Power-ups
      powerUpsRef.current.forEach((pu) => {
        pu.y += pu.vy;
      });
      powerUpsRef.current = powerUpsRef.current.filter((pu) => pu.y < height + 30);

      // 8. Collisions: Player Bullets vs Enemies
      bulletsRef.current.forEach((bullet) => {
        if (bullet.isEnemy) return;

        enemiesRef.current.forEach((enemy) => {
          if (
            bullet.x >= enemy.x &&
            bullet.x <= enemy.x + enemy.width &&
            bullet.y >= enemy.y &&
            bullet.y <= enemy.y + enemy.height
          ) {
            // Hit!
            enemy.hp -= bullet.damage;
            bullet.y = -9999; // Mark bullet for deletion

            // Spark particles
            for (let i = 0; i < 4; i++) {
              particlesRef.current.push({
                x: bullet.x,
                y: bullet.y,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4,
                size: Math.random() * 2.5 + 1,
                color: enemy.color,
                life: 0.2,
                maxLife: 0.2,
              });
            }

            // Enemy Death Check
            if (enemy.hp <= 0) {
              soundManager.playExplosion(enemy.type === 'BOSS');
              statsRef.current.score += enemy.scoreValue;
              statsRef.current.enemiesDestroyed += 1;
              if (enemy.type === 'BOSS') {
                statsRef.current.bossesKilled += 1;
              }

              player.score = statsRef.current.score;
              if (player.score > highScore) {
                setHighScore(player.score);
                localStorage.setItem('neon_shooter_highscore', player.score.toString());
                player.highScore = player.score;
              }

              // Explosion particles
              const pCount = enemy.type === 'BOSS' ? 40 : 16;
              for (let i = 0; i < pCount; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = Math.random() * 5 + 1;
                particlesRef.current.push({
                  x: enemy.x + enemy.width / 2,
                  y: enemy.y + enemy.height / 2,
                  vx: Math.cos(angle) * speed,
                  vy: Math.sin(angle) * speed,
                  size: Math.random() * 4 + 1.5,
                  color: enemy.color,
                  life: 0.5,
                  maxLife: 0.5,
                });
              }

              // Chance to drop power-up
              const dropChance = enemy.type === 'BOSS' ? 1.0 : enemy.type === 'HEAVY' ? 0.35 : 0.12;
              if (Math.random() < dropChance) {
                const types: PowerUpType[] = ['SPREAD', 'SHIELD', 'REPAIR', 'SPEED'];
                const pType = types[Math.floor(Math.random() * types.length)];
                powerUpsRef.current.push({
                  id: Math.random().toString(),
                  x: enemy.x + enemy.width / 2,
                  y: enemy.y + enemy.height / 2,
                  type: pType,
                  vy: 2.0,
                  size: 16,
                });
              }

              // Clear enemy
              enemy.y = height + 999;
            }
          }
        });
      });

      // Filter destroyed bullets and enemies
      bulletsRef.current = bulletsRef.current.filter((b) => b.y > -100);
      enemiesRef.current = enemiesRef.current.filter((e) => e.y < height + 100);

      // 9. Collisions: Enemy Bullets & Ships vs Player
      if (player.invulnerableTime <= 0) {
        // Enemy Bullets vs Player
        bulletsRef.current.forEach((bullet) => {
          if (!bullet.isEnemy) return;

          const dx = bullet.x - player.x;
          const dy = bullet.y - player.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          // Hitbox radius = 14px
          if (dist < bullet.radius + 14) {
            bullet.y = height + 999; // destroy bullet

            if (player.shield) {
              player.shield = false;
              soundManager.playPlayerHit();
              player.invulnerableTime = 1.0;
            } else {
              soundManager.playPlayerHit();
              player.lives -= 1;
              player.invulnerableTime = 2.0;

              // Hit shock particles
              for (let i = 0; i < 15; i++) {
                const angle = Math.random() * Math.PI * 2;
                particlesRef.current.push({
                  x: player.x,
                  y: player.y,
                  vx: Math.cos(angle) * 4,
                  vy: Math.sin(angle) * 4,
                  size: 3,
                  color: '#ec4899',
                  life: 0.4,
                  maxLife: 0.4,
                });
              }

              if (player.lives <= 0) {
                // GAME OVER!
                soundManager.playGameOver();
                const isNewHigh = player.score > statsRef.current.highScore;
                statsRef.current.highScore = Math.max(player.score, statsRef.current.highScore);
                onGameOver(statsRef.current, isNewHigh);
              }
            }
          }
        });

        // Enemy Ships vs Player
        enemiesRef.current.forEach((enemy) => {
          const ex = enemy.x + enemy.width / 2;
          const ey = enemy.y + enemy.height / 2;
          const dx = ex - player.x;
          const dy = ey - player.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < enemy.width / 2 + 14) {
            enemy.hp -= 50; // Crash damages enemy
            if (player.shield) {
              player.shield = false;
              soundManager.playPlayerHit();
              player.invulnerableTime = 1.0;
            } else {
              soundManager.playPlayerHit();
              player.lives -= 1;
              player.invulnerableTime = 2.0;

              if (player.lives <= 0) {
                soundManager.playGameOver();
                const isNewHigh = player.score > statsRef.current.highScore;
                statsRef.current.highScore = Math.max(player.score, statsRef.current.highScore);
                onGameOver(statsRef.current, isNewHigh);
              }
            }
          }
        });
      }

      // 10. Collisions: Player vs Power-ups
      powerUpsRef.current.forEach((pu) => {
        const dx = pu.x - player.x;
        const dy = pu.y - player.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < pu.size + 20) {
          soundManager.playPowerUp();
          pu.y = height + 999; // destroy powerup

          if (pu.type === 'SPREAD') {
            player.spreadShot = true;
            player.spreadTime = 10;
          } else if (pu.type === 'SHIELD') {
            player.shield = true;
            player.shieldTime = 8;
          } else if (pu.type === 'REPAIR') {
            if (player.lives < player.maxLives) {
              player.lives += 1;
            }
          } else if (pu.type === 'SPEED') {
            player.bombs = Math.min(player.bombs + 1, 5);
          }

          // Pickup particles
          for (let i = 0; i < 12; i++) {
            const angle = Math.random() * Math.PI * 2;
            particlesRef.current.push({
              x: player.x,
              y: player.y,
              vx: Math.cos(angle) * 3,
              vy: Math.sin(angle) * 3,
              size: 2.5,
              color: '#84cc16',
              life: 0.3,
              maxLife: 0.3,
            });
          }
        }
      });

      // 11. Update Particles
      particlesRef.current.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= dt;
      });
      particlesRef.current = particlesRef.current.filter((p) => p.life > 0);

      // Notify HUD
      onUpdatePlayer({ ...player });
    }

    // -------------------------------------------------------------
    // RENDERING SECTION (60FPS Canvas Drawing)
    // -------------------------------------------------------------
    ctx.clearRect(0, 0, width, height);

    // Background Gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#020617');
    bgGrad.addColorStop(0.5, '#0f172a');
    bgGrad.addColorStop(1, '#020617');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Render Cyber Grid Background
    gridOffsetYRef.current = (gridOffsetYRef.current + 1.2) % 40;
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.08)';
    ctx.lineWidth = 1;

    // Vertical grid lines
    const gridSpacing = 40;
    for (let x = 0; x < width; x += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    // Horizontal grid lines moving down
    for (let y = gridOffsetYRef.current; y < height; y += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Render Layered Starfield
    starsRef.current.forEach((star) => {
      star.y += star.speed;
      if (star.y > height) {
        star.y = 0;
        star.x = Math.random() * width;
      }
      ctx.fillStyle = star.color;
      ctx.globalAlpha = star.brightness;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1.0;

    // Render Power-ups
    powerUpsRef.current.forEach((pu) => {
      ctx.save();
      ctx.translate(pu.x, pu.y);
      ctx.shadowBlur = 12;

      let color = '#06b6d4';
      let label = 'P';
      if (pu.type === 'SPREAD') { color = '#ec4899'; label = '3W'; }
      else if (pu.type === 'SHIELD') { color = '#06b6d4'; label = 'S'; }
      else if (pu.type === 'REPAIR') { color = '#84cc16'; label = '+1'; }
      else if (pu.type === 'SPEED') { color = '#f59e0b'; label = 'B'; }

      ctx.shadowColor = color;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';

      ctx.beginPath();
      ctx.arc(0, 0, pu.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.font = 'bold 10px Orbitron, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, 0);

      ctx.restore();
    });

    // Render Enemies
    enemiesRef.current.forEach((enemy) => {
      ctx.save();
      ctx.translate(enemy.x, enemy.y);
      ctx.shadowColor = enemy.color;
      ctx.shadowBlur = 15;

      if (enemy.type === 'BOSS') {
        // Boss Drawing
        ctx.fillStyle = enemy.color;
        ctx.beginPath();
        ctx.moveTo(enemy.width / 2, enemy.height); // bottom tip
        ctx.lineTo(enemy.width, 15);
        ctx.lineTo(enemy.width - 15, 0);
        ctx.lineTo(15, 0);
        ctx.lineTo(0, 15);
        ctx.closePath();
        ctx.fill();

        // Glowing core
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.arc(enemy.width / 2, enemy.height / 2, 12, 0, Math.PI * 2);
        ctx.fill();

        // Boss HP Bar
        const hpPercent = Math.max(0, enemy.hp / enemy.maxHp);
        ctx.restore(); // restore to draw bar in world coord
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
        ctx.fillRect(enemy.x, enemy.y - 12, enemy.width, 6);
        ctx.fillStyle = '#ec4899';
        ctx.fillRect(enemy.x, enemy.y - 12, enemy.width * hpPercent, 6);
        ctx.strokeStyle = '#f43f5e';
        ctx.strokeRect(enemy.x, enemy.y - 12, enemy.width, 6);
      } else if (enemy.type === 'HEAVY') {
        // Heavy Octagon
        ctx.fillStyle = enemy.color;
        ctx.beginPath();
        ctx.moveTo(enemy.width / 2, enemy.height);
        ctx.lineTo(enemy.width, enemy.height * 0.4);
        ctx.lineTo(enemy.width * 0.8, 0);
        ctx.lineTo(enemy.width * 0.2, 0);
        ctx.lineTo(0, enemy.height * 0.4);
        ctx.closePath();
        ctx.fill();
      } else if (enemy.type === 'FIGHTER') {
        // Fighter Arrow
        ctx.fillStyle = enemy.color;
        ctx.beginPath();
        ctx.moveTo(enemy.width / 2, enemy.height);
        ctx.lineTo(enemy.width, 0);
        ctx.lineTo(enemy.width / 2, 10);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill();
      } else {
        // Scout Diamond
        ctx.fillStyle = enemy.color;
        ctx.beginPath();
        ctx.moveTo(enemy.width / 2, enemy.height);
        ctx.lineTo(enemy.width, enemy.height / 2);
        ctx.lineTo(enemy.width / 2, 0);
        ctx.lineTo(0, enemy.height / 2);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    });

    // Render Bullets
    bulletsRef.current.forEach((b) => {
      ctx.save();
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 10;
      ctx.fillStyle = b.color;

      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();

      // Tail trail for player laser
      if (!b.isEnemy) {
        ctx.strokeStyle = b.color;
        ctx.lineWidth = b.radius * 1.5;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x - b.vx * 1.5, b.y - b.vy * 1.5);
        ctx.stroke();
      }

      ctx.restore();
    });

    // Render Player Ship
    const player = playerRef.current;
    if (gameStatus === 'PLAYING' || gameStatus === 'PAUSED') {
      const isInvulnerable = player.invulnerableTime > 0;
      const isVisible = !isInvulnerable || Math.floor(timestamp / 80) % 2 === 0;

      if (isVisible) {
        ctx.save();
        ctx.translate(player.x, player.y);

        // Shield aura ring
        if (player.shield) {
          ctx.save();
          ctx.shadowColor = '#06b6d4';
          ctx.shadowBlur = 20;
          ctx.strokeStyle = 'rgba(6, 182, 212, 0.8)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, player.width + 6, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Futuristic Player Fighter Jet
        ctx.shadowColor = '#06b6d4';
        ctx.shadowBlur = 16;

        // Body Wings
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(0, -player.height / 2); // Nose
        ctx.lineTo(player.width / 2, player.height / 2); // Right wing tip
        ctx.lineTo(10, player.height / 3);
        ctx.lineTo(0, player.height / 2); // Bottom center
        ctx.lineTo(-10, player.height / 3);
        ctx.lineTo(-player.width / 2, player.height / 2); // Left wing tip
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Cockpit Glass Glow
        ctx.fillStyle = '#ec4899';
        ctx.shadowColor = '#ec4899';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.ellipse(0, -5, 5, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
    }

    // Render Particles
    particlesRef.current.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Loop Next Frame
    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [diffMultiplier, gameStatus, highScore, onGameOver, onUpdatePlayer, onUpdateWave]);

  // Handle Game Loop Cycle Mount/Unmount
  useEffect(() => {
    if (gameStatus === 'PLAYING') {
      lastTimeRef.current = performance.now();
      animationFrameId.current = requestAnimationFrame(gameLoop);
    } else {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    }

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [gameStatus, gameLoop]);

  // Restart Handler
  useEffect(() => {
    if (gameStatus === 'START') {
      initGameWorld();
    }
  }, [gameStatus, initGameWorld]);

  return (
    <div ref={containerRef} className="relative w-full h-full bg-slate-950 overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full block cursor-none" />
    </div>
  );
};
