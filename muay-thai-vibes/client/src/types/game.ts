export type AnimationState = 'idle' | 'walk' | 'punch' | 'kick' | 'hit' | 'block' | 'jump' | 'ko';

export type GameStatus = 'login' | 'lobby' | 'ready' | 'playing' | 'roundTransition' | 'finished';

export interface Position {
  x: number;
  y: number;
}

export interface Velocity {
  x: number;
  y: number;
}

export interface Rectangle {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PlayerState {
  id: string;
  username: string;
  position: Position;
  velocity: Velocity;
  health: number;
  maxHealth: number;
  currentAnimation: AnimationState;
  facing: 'left' | 'right';
  isAttacking: boolean;
  isBlocking: boolean;
  isJumping: boolean;
  hitbox: Rectangle;
  color: string;
}

export interface GameState {
  round: number;
  timer: number;
  player1: PlayerState | null;
  player2: PlayerState | null;
  roomId: string | null;
  gameStatus: GameStatus;
  winner: string | null;
  player1Score: number;
  player2Score: number;
}

export interface PlayerAction {
  type: 'punch' | 'kick' | 'block' | 'jump' | 'move';
  playerId: string;
  direction?: 'up' | 'down' | 'left' | 'right';
  timestamp: number;
}

export interface Room {
  id: string;
  players: Array<{
    id: string;
    username: string;
    ready: boolean;
  }>;
  status: 'waiting' | 'ready' | 'playing';
}
