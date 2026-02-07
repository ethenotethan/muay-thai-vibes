export interface ServerToClientEvents {
  roomUpdate: (room: any) => void;
  gameStart: (gameState: any) => void;
  gameState: (gameState: any) => void;
  playerHit: (data: { playerId: number; damage: number; newHealth: number; isCritical: boolean }) => void;
  timerUpdate: (seconds: number) => void;
  roundStart: (data: { roundNumber: number }) => void;
  roundEnd: (data: { winner: number; roundNumber: number; reason: string }) => void;
  matchEnd: (data: { winner: number; matchId?: number }) => void;
  knockout: (data: { playerId: number }) => void;
  playerDisconnected: () => void;
  error: (message: string) => void;
}

export interface ClientToServerEvents {
  joinLobby: (data: { userId: number; username: string }) => void;
  playerReady: (data: { roomId: string; userId: number }) => void;
  playerAction: (data: { roomId: string; playerId: number; action: any }) => void;
  disconnect: () => void;
}

export interface InterServerEvents {
  ping: () => void;
}

export interface SocketData {
  userId?: number;
  username?: string;
  roomId?: string;
}
