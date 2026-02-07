# Muay Thai Vibes - Game Server

Real-time multiplayer Muay Thai fighting game server built with Node.js, Express, Socket.io, and PostgreSQL.

## Features

- **Real-time multiplayer**: Socket.io WebSocket server for low-latency gameplay
- **Authoritative server**: Server-side hit detection and game state validation
- **Matchmaking**: Automatic lobby system pairs players
- **JWT Authentication**: Secure user authentication
- **PostgreSQL Database**: User accounts, match history, and stats tracking
- **Round-based matches**: Best of 3 rounds, 3 minutes each

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

## Installation

1. Install dependencies:
```bash
npm install
```

2. Set up PostgreSQL database:
```bash
# Create database
createdb muay_thai_game

# Or using psql
psql -U postgres
CREATE DATABASE muay_thai_game;
```

3. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your database credentials
```

4. The database tables will be created automatically when the server starts.

## Running the Server

### Development Mode (with hot reload)
```bash
npm run dev
```

### Production Mode
```bash
npm run build
npm start
```

## API Endpoints

### Authentication (`/api/auth`)

#### POST `/api/auth/register`
Register a new user.

**Request:**
```json
{
  "username": "player1",
  "email": "player1@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "token": "jwt-token-here",
  "user": {
    "id": 1,
    "username": "player1",
    "email": "player1@example.com",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### POST `/api/auth/login`
Login existing user.

**Request:**
```json
{
  "username": "player1",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "token": "jwt-token-here",
  "user": {
    "id": 1,
    "username": "player1",
    "email": "player1@example.com"
  }
}
```

#### GET `/api/auth/verify`
Verify JWT token validity.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": 1,
    "username": "player1",
    "email": "player1@example.com"
  }
}
```

#### GET `/api/auth/users/:id/stats`
Get user statistics.

**Response:**
```json
{
  "success": true,
  "stats": {
    "id": 1,
    "username": "player1",
    "wins": 10,
    "losses": 5,
    "total_punches": 450,
    "total_kicks": 230,
    "total_damage_dealt": 5000,
    "total_damage_taken": 3200
  }
}
```

## Socket.io Events

### Client → Server Events

#### `joinLobby`
Player joins matchmaking lobby.

**Payload:**
```typescript
{
  userId: number;
  username: string;
}
```

#### `playerReady`
Player marks themselves as ready to start.

**Payload:**
```typescript
{
  roomId: string;
  userId: number;
}
```

#### `playerAction`
Player performs an action (move, punch, kick, block).

**Payload:**
```typescript
{
  roomId: string;
  playerId: number;
  action: {
    type: 'move' | 'punch' | 'kick' | 'block' | 'jump';
    direction?: string;  // 'w', 'a', 's', 'd' for movement
    x?: number;          // Direct position update
    y?: number;
    isBlocking?: boolean;
    timestamp: number;
  }
}
```

### Server → Client Events

#### `roomUpdate`
Lobby state changed (player joined/ready status).

**Payload:**
```typescript
{
  id: string;
  player1: { userId: number; username: string; ready: boolean };
  player2: { userId: number; username: string; ready: boolean } | null;
  status: 'waiting' | 'ready' | 'in-progress' | 'completed';
  gameState: GameState;
}
```

#### `gameStart`
Match is starting.

**Payload:** Full `GameState` object

#### `gameState`
Periodic game state update (60 Hz).

**Payload:**
```typescript
{
  round: number;
  timer: number;
  player1: {
    id: number;
    health: number;
    position: { x: number; y: number };
    velocity: { x: number; y: number };
    isBlocking: boolean;
    lastAction: string | null;
  };
  player2: { /* same as player1 */ };
}
```

#### `playerHit`
A player was hit.

**Payload:**
```typescript
{
  playerId: number;
  damage: number;
  newHealth: number;
  isCritical: boolean;
}
```

#### `timerUpdate`
Round timer update (every second).

**Payload:** `number` (seconds remaining)

#### `roundStart`
New round is starting.

**Payload:**
```typescript
{
  roundNumber: number;
}
```

#### `roundEnd`
Round has ended.

**Payload:**
```typescript
{
  winner: number;  // 1 or 2
  roundNumber: number;
  reason: 'knockout' | 'timeout' | 'forfeit';
}
```

#### `matchEnd`
Match has ended.

**Payload:**
```typescript
{
  winner: number;  // 1 or 2
  matchId?: number;
}
```

#### `knockout`
Player was knocked out.

**Payload:**
```typescript
{
  playerId: number;
}
```

#### `playerDisconnected`
Opponent disconnected.

**Payload:** None

#### `error`
Error message.

**Payload:** `string` (error message)

## Game Mechanics

### Combat System

- **Punch**: 10 damage, 80 unit range, 0.5s cooldown
- **Kick**: 20 damage, 120 unit range, 0.5s cooldown
- **Critical Hit**: 10% chance, 1.5x damage multiplier
- **Blocking**: Reduces damage by 70%
- **Health**: 100 HP per round

### Match Flow

1. **Lobby**: Players join matchmaking, first available room or create new
2. **Ready Up**: Both players must click ready
3. **Round Start**: 3 rounds, 180 seconds each
4. **Combat**: Real-time fighting with server validation
5. **Round End**: Winner determined by health or knockout
6. **Match End**: Best of 3 rounds determines winner

### Server Authority

All game logic is validated server-side:
- Hit detection with distance calculation
- Damage calculation with critical hits
- Health management and knockout detection
- Position clamping to arena bounds
- Action cooldown enforcement

## Architecture

```
src/
├── server.ts              # Main entry point
├── db/
│   └── connection.ts      # PostgreSQL connection & table creation
├── routes/
│   └── auth.ts           # Authentication REST endpoints
├── socket/
│   ├── lobby.ts          # Matchmaking & room management
│   └── gameHandler.ts    # Real-time game logic
├── game-logic/
│   ├── hitDetection.ts   # Server-side hit validation
│   └── damageCalculator.ts # Damage & scoring
└── types/
    ├── game.ts           # Game state types
    └── socket.ts         # Socket event types
```

## Database Schema

### Users
- `id`: Primary key
- `username`: Unique username
- `email`: Unique email
- `password_hash`: Bcrypt hashed password
- `created_at`: Registration timestamp

### User Stats
- `user_id`: Foreign key to users
- `wins`, `losses`: Win/loss record
- `total_punches`, `total_kicks`: Attack counts
- `total_damage_dealt`, `total_damage_taken`: Damage stats

### Matches
- `match_id`: Primary key
- `player1_id`, `player2_id`: Foreign keys to users
- `winner_id`: Foreign key to winning user
- `rounds_data`: JSONB array of round results
- `started_at`, `ended_at`: Match timestamps

### Sessions
- `session_id`: UUID primary key
- `user_id`: Foreign key to users
- `connected_at`, `disconnected_at`: Connection times
- `status`: 'active' | 'disconnected'

## Environment Variables

```env
PORT=3001                                      # Server port
DATABASE_URL=postgresql://localhost/muay_thai_game  # PostgreSQL connection
JWT_SECRET=your-secret-key                     # JWT signing key
CLIENT_ORIGIN=http://localhost:5173            # CORS origin
NODE_ENV=development                           # Environment
```

## Development

### Running Tests
```bash
npm test
```

### Building for Production
```bash
npm run build
```

### Database Migrations
Tables are created automatically on server start. To reset:
```bash
psql -U postgres -d muay_thai_game -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"
npm run dev  # Recreates tables
```

## Performance Considerations

- Game state broadcasts at 60 Hz for smooth gameplay
- Action cooldowns prevent spam (500ms between attacks)
- Position updates use clamping to reduce validation overhead
- In-memory room storage (consider Redis for production scaling)

## Security

- Passwords hashed with bcrypt (10 rounds)
- JWT tokens with 7-day expiration
- Server validates all client actions
- CORS configured for specific origin
- SQL injection protection via parameterized queries

## License

MIT
