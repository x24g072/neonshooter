export type GameStatus = 'START' | 'PLAYING' | 'PAUSED' | 'GAMEOVER';

export type EnemyType = 'SCOUT' | 'FIGHTER' | 'HEAVY' | 'BOSS';

export type PowerUpType = 'SPREAD' | 'SHIELD' | 'REPAIR' | 'SPEED';

export interface Player {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  lives: number;
  maxLives: number;
  score: number;
  highScore: number;
  shield: boolean;
  shieldTime: number;
  spreadShot: boolean;
  spreadTime: number;
  bombs: number;
  invulnerableTime: number;
}

export interface Bullet {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  isEnemy: boolean;
  color: string;
  damage: number;
}

export interface Enemy {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  vx: number;
  vy: number;
  type: EnemyType;
  hp: number;
  maxHp: number;
  color: string;
  scoreValue: number;
  shootTimer: number;
  shootInterval: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface PowerUp {
  id: string;
  x: number;
  y: number;
  type: PowerUpType;
  vy: number;
  size: number;
}

export interface Star {
  x: number;
  y: number;
  size: number;
  speed: number;
  brightness: number;
  color: string;
}

export interface GameStats {
  score: number;
  highScore: number;
  enemiesDestroyed: number;
  bossesKilled: number;
  wave: number;
}
