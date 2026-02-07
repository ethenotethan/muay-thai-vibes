export interface PlayerState {
  id: number;
  userId: number;
  health: number;
  position: { x: number; y: number };
  velocity: { x: number; y: number };
  isBlocking: boolean;
  lastAction: string | null;
  lastActionTime: number;
}

export interface GameState {
  round: number;
  timer: number;
  status: 'waiting' | 'ready' | 'in-progress' | 'paused' | 'completed';
  player1: PlayerState;
  player2: PlayerState;
  roundWinners: number[];
}

export interface GameRoom {
  id: string;
  player1: { userId: number; socketId: string; ready: boolean; username: string };
  player2: { userId: number; socketId: string; ready: boolean; username: string } | null;
  status: 'waiting' | 'ready' | 'in-progress' | 'completed';
  gameState: GameState;
  createdAt: number;
  startedAt?: number;
  endedAt?: number;
}

export interface PlayerAction {
  type: 'move' | 'punch' | 'kick' | 'block' | 'jump';
  direction?: string;
  x?: number;
  y?: number;
  timestamp: number;
}

export interface HitResult {
  success: boolean;
  damage: number;
  distance: number;
  isCritical: boolean;
}

export interface RoundResult {
  roundNumber: number;
  winner: number;
  endReason: 'knockout' | 'timeout' | 'forfeit';
  player1Health: number;
  player2Health: number;
  duration: number;
}

export interface MatchResult {
  matchId?: number;
  player1Id: number;
  player2Id: number;
  winnerId: number;
  rounds: RoundResult[];
  startedAt: Date;
  endedAt: Date;
}
