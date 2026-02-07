import { Server, Socket } from 'socket.io';
import { PlayerAction } from '../types/game';
import {
  ServerToClientEvents,
  ClientToServerEvents,
  InterServerEvents,
  SocketData,
} from '../types/socket';
import { rooms, endRound } from './lobby';
import { validateHit, clampPosition } from '../game-logic/hitDetection';
import { checkKnockout } from '../game-logic/damageCalculator';

type TypedServer = Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;
type TypedSocket = Socket<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;

const MOVE_SPEED = 8;
const ACTION_COOLDOWN = 500; // ms between attacks
const STATE_BROADCAST_RATE = 60; // Hz (60 times per second)

export function setupGameHandlers(io: TypedServer) {
  io.on('connection', (socket: TypedSocket) => {
    // Handle player actions
    socket.on('playerAction', ({ roomId, playerId, action }) => {
      const room = rooms.get(roomId);
      if (!room || room.gameState.status !== 'in-progress') {
        return;
      }

      const player = playerId === 1 ? room.gameState.player1 : room.gameState.player2;
      const opponent = playerId === 1 ? room.gameState.player2 : room.gameState.player1;

      // Validate action timestamp to prevent spam
      const now = Date.now();
      if (
        player.lastActionTime &&
        now - player.lastActionTime < ACTION_COOLDOWN &&
        (action.type === 'punch' || action.type === 'kick')
      ) {
        return; // Ignore action due to cooldown
      }

      // Handle different action types
      switch (action.type) {
        case 'punch':
          handleAttack(io, roomId, player, opponent, 'punch');
          player.lastActionTime = now;
          player.lastAction = 'punch';
          break;

        case 'kick':
          handleAttack(io, roomId, player, opponent, 'kick');
          player.lastActionTime = now;
          player.lastAction = 'kick';
          break;

        case 'move':
          handleMovement(player, action.direction, action.x, action.y);
          player.lastAction = 'move';
          break;

        case 'block':
          player.isBlocking = action.isBlocking !== undefined ? action.isBlocking : true;
          player.lastAction = 'block';
          break;

        case 'jump':
          handleJump(player);
          player.lastAction = 'jump';
          break;
      }

      // Don't broadcast every single action to reduce network traffic
      // Game state will be broadcast at fixed rate (see startGameStateSync)
    });
  });

  // Start game state synchronization for all active rooms
  startGameStateSync(io);
}

function handleAttack(
  io: TypedServer,
  roomId: string,
  attacker: any,
  defender: any,
  attackType: 'punch' | 'kick'
) {
  // Validate hit on server
  const hitResult = validateHit(attacker, defender, attackType);

  if (hitResult.damage > 0) {
    // Apply damage
    defender.health = Math.max(0, defender.health - hitResult.damage);

    console.log(
      `Player ${attacker.id} ${attackType} hit Player ${defender.id} for ${hitResult.damage} damage (Critical: ${hitResult.isCritical})`
    );

    io.to(roomId).emit('playerHit', {
      playerId: defender.id,
      damage: hitResult.damage,
      newHealth: defender.health,
      isCritical: hitResult.isCritical,
    });

    // Check for knockout
    if (checkKnockout(defender.health)) {
      console.log(`Player ${defender.id} knocked out!`);
      io.to(roomId).emit('knockout', { playerId: defender.id });

      // End round immediately
      setTimeout(() => {
        endRound(io, roomId, 'knockout');
      }, 1000); // 1 second delay to show knockout animation
    }
  }
}

function handleMovement(player: any, direction?: string, x?: number, y?: number) {
  // If x, y are provided (direct position update), use those
  if (x !== undefined && y !== undefined) {
    const clamped = clampPosition(x, y);
    player.position.x = clamped.x;
    player.position.y = clamped.y;
    return;
  }

  // Otherwise handle directional movement
  if (!direction) return;

  switch (direction.toLowerCase()) {
    case 'w':
    case 'arrowup':
      player.position.y -= MOVE_SPEED;
      player.velocity.y = -MOVE_SPEED;
      break;

    case 's':
    case 'arrowdown':
      player.position.y += MOVE_SPEED;
      player.velocity.y = MOVE_SPEED;
      break;

    case 'a':
    case 'arrowleft':
      player.position.x -= MOVE_SPEED;
      player.velocity.x = -MOVE_SPEED;
      break;

    case 'd':
    case 'arrowright':
      player.position.x += MOVE_SPEED;
      player.velocity.x = MOVE_SPEED;
      break;

    default:
      // Stop movement
      player.velocity.x = 0;
      player.velocity.y = 0;
      break;
  }

  // Clamp to arena bounds
  const clamped = clampPosition(player.position.x, player.position.y);
  player.position.x = clamped.x;
  player.position.y = clamped.y;
}

function handleJump(player: any) {
  // Simple jump implementation - client handles animation
  player.lastAction = 'jump';
  player.lastActionTime = Date.now();
}

// Broadcast game state at fixed rate (60 Hz)
function startGameStateSync(io: TypedServer) {
  setInterval(() => {
    rooms.forEach((room, roomId) => {
      if (room.gameState.status === 'in-progress') {
        // Only send essential data to reduce bandwidth
        io.to(roomId).emit('gameState', {
          round: room.gameState.round,
          timer: room.gameState.timer,
          player1: {
            id: room.gameState.player1.id,
            health: room.gameState.player1.health,
            position: room.gameState.player1.position,
            velocity: room.gameState.player1.velocity,
            isBlocking: room.gameState.player1.isBlocking,
            lastAction: room.gameState.player1.lastAction,
          },
          player2: {
            id: room.gameState.player2.id,
            health: room.gameState.player2.health,
            position: room.gameState.player2.position,
            velocity: room.gameState.player2.velocity,
            isBlocking: room.gameState.player2.isBlocking,
            lastAction: room.gameState.player2.lastAction,
          },
        });
      }
    });
  }, 1000 / STATE_BROADCAST_RATE);
}

// Collision detection helper (optional - for more advanced features)
export function checkCollision(player1: any, player2: any): boolean {
  const HITBOX_WIDTH = 60;
  const HITBOX_HEIGHT = 100;

  const p1Left = player1.position.x - HITBOX_WIDTH / 2;
  const p1Right = player1.position.x + HITBOX_WIDTH / 2;
  const p1Top = player1.position.y - HITBOX_HEIGHT / 2;
  const p1Bottom = player1.position.y + HITBOX_HEIGHT / 2;

  const p2Left = player2.position.x - HITBOX_WIDTH / 2;
  const p2Right = player2.position.x + HITBOX_WIDTH / 2;
  const p2Top = player2.position.y - HITBOX_HEIGHT / 2;
  const p2Bottom = player2.position.y + HITBOX_HEIGHT / 2;

  return !(
    p1Right < p2Left ||
    p1Left > p2Right ||
    p1Bottom < p2Top ||
    p1Top > p2Bottom
  );
}
