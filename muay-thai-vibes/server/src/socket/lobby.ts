import { Server, Socket } from 'socket.io';
import { GameRoom, GameState, PlayerState } from '../types/game';
import {
  ServerToClientEvents,
  ClientToServerEvents,
  InterServerEvents,
  SocketData,
} from '../types/socket';

type TypedServer = Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;
type TypedSocket = Socket<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;

// In-memory room storage (consider Redis for production)
export const rooms = new Map<string, GameRoom>();

const ROUND_DURATION = 180; // 3 minutes per round
const ROUND_COUNT = 3;

export function setupLobbyHandlers(io: TypedServer) {
  io.on('connection', (socket: TypedSocket) => {
    console.log('Client connected:', socket.id);

    // Handle player joining lobby
    socket.on('joinLobby', ({ userId, username }) => {
      console.log(`User ${username} (${userId}) joining lobby`);

      // Store user data in socket
      socket.data.userId = userId;
      socket.data.username = username;

      // Find available room or create new one
      let room = Array.from(rooms.values()).find(
        (r) => r.status === 'waiting' && r.player2 === null
      );

      if (!room) {
        // Create new room
        const roomId = `room_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        const initialGameState: GameState = {
          round: 1,
          timer: ROUND_DURATION,
          status: 'waiting',
          player1: createPlayerState(1, userId, 200, 500),
          player2: createPlayerState(2, 0, 1000, 500), // Placeholder
          roundWinners: [],
        };

        room = {
          id: roomId,
          player1: { userId, socketId: socket.id, ready: false, username },
          player2: null,
          status: 'waiting',
          gameState: initialGameState,
          createdAt: Date.now(),
        };

        rooms.set(roomId, room);
        socket.join(roomId);
        socket.data.roomId = roomId;

        console.log(`Created room ${roomId} for ${username}`);
        io.to(roomId).emit('roomUpdate', sanitizeRoom(room));
      } else {
        // Join existing room as player 2
        room.player2 = { userId, socketId: socket.id, ready: false, username };
        room.gameState.player2 = createPlayerState(2, userId, 1000, 500);

        // Change status to 'ready' so other players don't find this room
        room.status = 'ready';
        room.gameState.status = 'ready';

        socket.join(room.id);
        socket.data.roomId = room.id;

        console.log(`${username} joined room ${room.id}`);
        io.to(room.id).emit('roomUpdate', sanitizeRoom(room));
      }
    });

    // Handle player ready
    socket.on('playerReady', ({ roomId, userId }) => {
      const room = rooms.get(roomId);
      if (!room) {
        socket.emit('error', 'Room not found');
        return;
      }

      console.log(`Player ${userId} ready in room ${roomId}`);

      // Mark player as ready
      if (room.player1.userId === userId) {
        room.player1.ready = true;
      } else if (room.player2?.userId === userId) {
        room.player2.ready = true;
      }

      io.to(roomId).emit('roomUpdate', sanitizeRoom(room));

      // Start game if both ready
      if (room.player1.ready && room.player2?.ready) {
        startGame(io, roomId);
      }
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
      handleDisconnect(io, socket);
    });
  });
}

function createPlayerState(
  id: number,
  userId: number,
  x: number,
  y: number
): PlayerState {
  return {
    id,
    userId,
    health: 100,
    position: { x, y },
    velocity: { x: 0, y: 0 },
    isBlocking: false,
    lastAction: null,
    lastActionTime: 0,
  };
}

function startGame(io: TypedServer, roomId: string) {
  const room = rooms.get(roomId);
  if (!room) return;

  console.log(`Starting game in room ${roomId}`);

  room.status = 'in-progress';
  room.gameState.status = 'in-progress';
  room.startedAt = Date.now();

  // Reset game state for round 1
  room.gameState.round = 1;
  room.gameState.timer = ROUND_DURATION;
  room.gameState.player1.health = 100;
  room.gameState.player2.health = 100;
  room.gameState.roundWinners = [];

  io.to(roomId).emit('gameStart', room.gameState);
  io.to(roomId).emit('roundStart', { roundNumber: 1 });

  // Start round timer
  startRoundTimer(io, roomId);
}

function startRoundTimer(io: TypedServer, roomId: string) {
  const room = rooms.get(roomId);
  if (!room) return;

  const interval = setInterval(() => {
    const currentRoom = rooms.get(roomId);
    if (!currentRoom || currentRoom.gameState.status !== 'in-progress') {
      clearInterval(interval);
      return;
    }

    currentRoom.gameState.timer--;
    io.to(roomId).emit('timerUpdate', currentRoom.gameState.timer);

    // Check for round end
    if (currentRoom.gameState.timer <= 0) {
      clearInterval(interval);
      endRound(io, roomId, 'timeout');
    }
  }, 1000);

  // Store interval ID in room for cleanup
  (room as any).timerInterval = interval;
}

export function endRound(io: TypedServer, roomId: string, reason: 'knockout' | 'timeout' | 'forfeit') {
  const room = rooms.get(roomId);
  if (!room) return;

  // Determine winner based on health
  let winner: number;
  if (reason === 'knockout') {
    winner = room.gameState.player1.health > 0 ? 1 : 2;
  } else if (reason === 'forfeit') {
    winner = room.gameState.player1.health > 0 ? 1 : 2;
  } else {
    // Timeout - higher health wins
    if (room.gameState.player1.health > room.gameState.player2.health) {
      winner = 1;
    } else if (room.gameState.player2.health > room.gameState.player1.health) {
      winner = 2;
    } else {
      winner = 1; // Default to player 1 in case of tie
    }
  }

  room.gameState.roundWinners.push(winner);

  console.log(`Round ${room.gameState.round} ended in room ${roomId}. Winner: Player ${winner}`);

  io.to(roomId).emit('roundEnd', {
    winner,
    roundNumber: room.gameState.round,
    reason,
  });

  // Check if match is over (best of 3)
  const player1Wins = room.gameState.roundWinners.filter((w) => w === 1).length;
  const player2Wins = room.gameState.roundWinners.filter((w) => w === 2).length;

  if (player1Wins === 2 || player2Wins === 2 || room.gameState.round >= ROUND_COUNT) {
    // Match over
    const matchWinner = player1Wins > player2Wins ? 1 : 2;
    endMatch(io, roomId, matchWinner);
  } else {
    // Start next round
    setTimeout(() => {
      startNextRound(io, roomId);
    }, 5000); // 5 second break between rounds
  }
}

function startNextRound(io: TypedServer, roomId: string) {
  const room = rooms.get(roomId);
  if (!room) return;

  room.gameState.round++;
  room.gameState.timer = ROUND_DURATION;
  room.gameState.player1.health = 100;
  room.gameState.player2.health = 100;
  room.gameState.player1.position = { x: 200, y: 500 };
  room.gameState.player2.position = { x: 1000, y: 500 };

  console.log(`Starting round ${room.gameState.round} in room ${roomId}`);

  io.to(roomId).emit('roundStart', { roundNumber: room.gameState.round });
  io.to(roomId).emit('gameState', room.gameState);

  startRoundTimer(io, roomId);
}

export function endMatch(io: TypedServer, roomId: string, winner: number) {
  const room = rooms.get(roomId);
  if (!room) return;

  room.status = 'completed';
  room.gameState.status = 'completed';
  room.endedAt = Date.now();

  console.log(`Match ended in room ${roomId}. Winner: Player ${winner}`);

  io.to(roomId).emit('matchEnd', { winner });

  // Save match to database (implement later)
  // saveMatchToDatabase(room, winner);

  // Cleanup room after 10 seconds
  setTimeout(() => {
    rooms.delete(roomId);
    console.log(`Room ${roomId} cleaned up`);
  }, 10000);
}

function handleDisconnect(io: TypedServer, socket: TypedSocket) {
  const roomId = socket.data.roomId;
  if (!roomId) return;

  const room = rooms.get(roomId);
  if (!room) return;

  console.log(`Player disconnected from room ${roomId}`);

  // Notify other player
  io.to(roomId).emit('playerDisconnected');

  // If game was in progress, forfeit
  if (room.status === 'in-progress') {
    const disconnectedPlayerId = room.player1.socketId === socket.id ? 1 : 2;
    const winner = disconnectedPlayerId === 1 ? 2 : 1;
    endMatch(io, roomId, winner);
  }

  // Clean up interval
  if ((room as any).timerInterval) {
    clearInterval((room as any).timerInterval);
  }

  // Remove room
  rooms.delete(roomId);
}

// Helper to sanitize room data before sending to client
function sanitizeRoom(room: GameRoom) {
  return {
    id: room.id,
    player1: {
      userId: room.player1.userId,
      username: room.player1.username,
      ready: room.player1.ready,
    },
    player2: room.player2
      ? {
          userId: room.player2.userId,
          username: room.player2.username,
          ready: room.player2.ready,
        }
      : null,
    status: room.status,
    gameState: room.gameState,
  };
}
