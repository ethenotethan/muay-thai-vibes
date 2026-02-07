# Muay Thai Vibes - Game Client

Real-time multiplayer Muay Thai fighting game built with React, TypeScript, and Socket.io.

## Features

- **Real-time Multiplayer**: Socket.io-based synchronization at 60 FPS
- **HTML5 Canvas Rendering**: Smooth 1280x720 game canvas
- **Best of 3 Rounds**: 3-minute rounds with knockout detection
- **Responsive Controls**: WASD movement, J/K/L for attacks/block, Space to jump
- **Game States**: Login, Lobby, Matchmaking, Playing, Round Transitions, Match End
- **Zustand State Management**: Lightweight and performant state handling
- **Animation System**: Idle, walk, punch, kick, block, jump, hit, KO animations
- **Input Buffer**: Smooth input handling for combo moves

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Fast build tool and dev server
- **Socket.io-client** - Real-time WebSocket communication
- **Zustand** - State management
- **HTML5 Canvas** - Game rendering

## Project Structure

```
client/
├── src/
│   ├── components/          # React UI components
│   │   ├── Login.tsx        # User login/registration
│   │   ├── Lobby.tsx        # Matchmaking lobby
│   │   ├── GameCanvas.tsx   # Game canvas wrapper
│   │   └── HUD.tsx          # Health bars, timer, scores
│   ├── engine/              # Game engine logic
│   │   ├── GameEngine.ts    # Main 60 FPS game loop
│   │   ├── Player.ts        # Player entity and physics
│   │   ├── AnimationController.ts  # Animation state machine
│   │   └── InputHandler.ts # Keyboard input handling
│   ├── socket/              # Socket.io client
│   │   └── gameSocket.ts    # Socket connection and events
│   ├── store/               # Zustand state
│   │   └── gameStore.ts     # Global game state
│   ├── types/               # TypeScript types
│   │   └── game.ts          # Game-related interfaces
│   ├── App.tsx              # Main app router
│   ├── main.tsx             # React entry point
│   └── index.css            # Global styles
├── package.json
├── vite.config.ts
└── tsconfig.json
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Running server at `localhost:3001`

### Installation

```bash
cd muay-thai-vibes/client
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

## Game Controls

| Key | Action |
|-----|--------|
| W | Move Up |
| A | Move Left |
| S | Move Down |
| D | Move Right |
| J | Punch |
| K | Kick |
| L | Block (hold) |
| Space | Jump |

## Game Flow

1. **Login** - Enter username and connect to server
2. **Lobby** - Wait for matchmaking
3. **Match Found** - Ready up to start
4. **Playing** - Best of 3 rounds, 3 minutes each
5. **Round Transition** - Score display between rounds
6. **Match End** - Winner announcement and stats

## Socket Events

### Emitted by Client

- `playerAction` - Movement, attack, block actions
- `joinLobby` - Request to join matchmaking
- `playerReady` - Player ready status
- `leaveLobby` - Leave matchmaking queue

### Received from Server

- `gameState` - Full game state updates
- `playerHit` - Damage application
- `knockout` - KO event
- `roundStart` - New round begins
- `roundEnd` - Round completion
- `matchEnd` - Match winner
- `timerUpdate` - Round timer updates
- `roomUpdate` - Room/lobby updates
- `matchFound` - Opponent found

## Performance

- Target: **60 FPS** rendering
- Canvas resolution: **1280x720**
- Input latency: **<50ms** with buffering
- Network sync: **Client-side prediction with server reconciliation**

## Development Notes

- Game engine uses `requestAnimationFrame` for smooth 60 FPS
- Position interpolation (lerp) reduces jittery movement
- Input buffer system allows for combo inputs
- Server authority ensures fair gameplay
- Client-side prediction for responsive controls

## Future Enhancements

- Sprite-based animations
- Sound effects and music
- Special moves and combos
- Character selection
- Ranked matchmaking
- Replay system
- Mobile touch controls
