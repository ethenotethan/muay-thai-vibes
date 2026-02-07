import { io, Socket } from 'socket.io-client';
import { useGameStore } from '../store/gameStore';
import { PlayerAction, GameState } from '../types/game';

class GameSocket {
  private socket: Socket | null = null;
  private serverUrl = 'http://localhost:3001';

  connect(userId: string, username: string) {
    if (this.socket?.connected) {
      console.log('Already connected to server');
      return;
    }

    this.socket = io(this.serverUrl, {
      auth: { userId, username },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    this.setupListeners();
  }

  private setupListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('Connected to server:', this.socket?.id);
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from server');
    });

    this.socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
    });

    // Game state updates
    this.socket.on('gameState', (state: GameState) => {
      console.log('Game state update:', state);
      useGameStore.getState().updateGameState(state);
    });

    // Player hit event
    this.socket.on('playerHit', ({ playerId, damage, newHealth }: { playerId: string; damage: number; newHealth: number }) => {
      console.log(`Player ${playerId} hit for ${damage} damage, health: ${newHealth}`);
      useGameStore.getState().applyDamage(playerId, damage, newHealth);
    });

    // Knockout event
    this.socket.on('knockout', ({ playerId, winnerId }: { playerId: string; winnerId: string }) => {
      console.log(`Player ${playerId} knocked out! Winner: ${winnerId}`);
      useGameStore.getState().updatePlayerState(playerId, {
        currentAnimation: 'ko',
        health: 0,
      });
    });

    // Round events
    this.socket.on('roundStart', ({ roundNumber }: { roundNumber: number }) => {
      console.log(`Round ${roundNumber} starting`);
      useGameStore.getState().startRound(roundNumber);
    });

    this.socket.on('roundEnd', ({ winner, roundNumber }: { winner: string; roundNumber: number }) => {
      console.log(`Round ${roundNumber} ended. Winner: ${winner}`);
      useGameStore.getState().endRound(winner, roundNumber);
    });

    // Match events
    this.socket.on('matchEnd', ({ winner }: { winner: string }) => {
      console.log('Match ended. Winner:', winner);
      useGameStore.getState().endMatch(winner);
    });

    // Timer updates
    this.socket.on('timerUpdate', ({ timer }: { timer: number }) => {
      useGameStore.getState().updateTimer(timer);
    });

    // Room/lobby events
    this.socket.on('roomUpdate', (room) => {
      console.log('Room update:', room);
      useGameStore.getState().updateRoom(room);
    });

    this.socket.on('gameStart', (gameState: GameState) => {
      console.log('Game starting:', gameState);
      useGameStore.getState().startGame(gameState);
    });

    // Player joined
    this.socket.on('playerJoined', ({ player }) => {
      console.log('Player joined:', player);
    });

    // Matchmaking events
    this.socket.on('matchFound', (data) => {
      console.log('Match found:', data);
      useGameStore.getState().setGameStatus('ready');
    });

    // Error handling
    this.socket.on('error', (error: { message: string }) => {
      console.error('Socket error:', error.message);
      alert(error.message);
    });
  }

  emitAction(action: Omit<PlayerAction, 'timestamp'>) {
    if (!this.socket?.connected) {
      console.warn('Cannot emit action: not connected to server');
      return;
    }

    const fullAction: PlayerAction = {
      ...action,
      timestamp: Date.now(),
    };

    this.socket.emit('playerAction', fullAction);
  }

  joinLobby(userId: string, username: string) {
    if (!this.socket?.connected) {
      console.warn('Cannot join lobby: not connected to server');
      return;
    }
    this.socket.emit('joinLobby', { userId, username });
  }

  setReady(roomId: string, userId: string) {
    if (!this.socket?.connected) {
      console.warn('Cannot set ready: not connected to server');
      return;
    }
    this.socket.emit('playerReady', { roomId, userId });
  }

  leaveLobby(userId: string) {
    if (!this.socket?.connected) {
      console.warn('Cannot leave lobby: not connected to server');
      return;
    }
    this.socket.emit('leaveLobby', { userId });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }
}

export const gameSocket = new GameSocket();
