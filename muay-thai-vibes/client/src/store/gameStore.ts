import { create } from 'zustand';
import { GameState, PlayerState, GameStatus, Room } from '../types/game';

interface GameActions {
  setCurrentPlayer: (player: PlayerState) => void;
  updateGameState: (state: Partial<GameState>) => void;
  updatePlayerState: (playerId: string, updates: Partial<PlayerState>) => void;
  applyDamage: (playerId: string, damage: number, newHealth: number) => void;
  startRound: (roundNumber: number) => void;
  endRound: (winner: string, roundNumber: number) => void;
  startGame: (gameState: Partial<GameState>) => void;
  endMatch: (winner: string) => void;
  updateRoom: (room: Room) => void;
  updateTimer: (timer: number) => void;
  setGameStatus: (status: GameStatus) => void;
  setUsername: (username: string) => void;
  setUserId: (userId: string) => void;
  reset: () => void;
}

const initialState: GameState & { currentUserId: string | null; currentUsername: string | null } = {
  round: 1,
  timer: 180,
  player1: null,
  player2: null,
  roomId: null,
  gameStatus: 'login',
  winner: null,
  player1Score: 0,
  player2Score: 0,
  currentUserId: null,
  currentUsername: null,
};

export const useGameStore = create<GameState & GameActions & { currentUserId: string | null; currentUsername: string | null }>((set) => ({
  ...initialState,

  setCurrentPlayer: (player) =>
    set((state) => {
      if (state.currentUserId === player.id) {
        return { player1: player };
      }
      return { player2: player };
    }),

  updateGameState: (newState) =>
    set((state) => ({ ...state, ...newState })),

  updatePlayerState: (playerId, updates) =>
    set((state) => {
      if (state.player1?.id === playerId) {
        return { player1: { ...state.player1, ...updates } };
      } else if (state.player2?.id === playerId) {
        return { player2: { ...state.player2, ...updates } };
      }
      return state;
    }),

  applyDamage: (playerId, _damage, newHealth) =>
    set((state) => {
      if (state.player1?.id === playerId) {
        return {
          player1: { ...state.player1, health: newHealth },
        };
      } else if (state.player2?.id === playerId) {
        return {
          player2: { ...state.player2, health: newHealth },
        };
      }
      return state;
    }),

  startRound: (roundNumber) =>
    set({
      round: roundNumber,
      timer: 180,
      gameStatus: 'playing',
    }),

  endRound: (winner, roundNumber) =>
    set((state) => {
      const player1Score = state.player1?.id === winner ? state.player1Score + 1 : state.player1Score;
      const player2Score = state.player2?.id === winner ? state.player2Score + 1 : state.player2Score;

      return {
        gameStatus: 'roundTransition',
        round: roundNumber,
        player1Score,
        player2Score,
      };
    }),

  startGame: (gameState) =>
    set((state) => ({ ...state, ...gameState, gameStatus: 'playing' })),

  endMatch: (winner) =>
    set({ winner, gameStatus: 'finished' }),

  updateRoom: (room) =>
    set({ roomId: room.id }),

  updateTimer: (timer) =>
    set({ timer }),

  setGameStatus: (status) =>
    set({ gameStatus: status }),

  setUsername: (username) =>
    set({ currentUsername: username }),

  setUserId: (userId) =>
    set({ currentUserId: userId }),

  reset: () => set(initialState),
}));
