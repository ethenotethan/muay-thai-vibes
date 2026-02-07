# Muay Thai Vibes - Quick Start Guide

## Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Server running at `http://localhost:3001`

## Installation

```bash
# Navigate to client directory
cd muay-thai-vibes/client

# Install dependencies (already done)
npm install
```

## Running the Game

### Development Mode

```bash
npm run dev
```

The client will start at: **http://localhost:5173**

Open this URL in your browser.

## How to Play

### 1. Login
- Enter a username (minimum 3 characters)
- Click "Enter Arena"
- Wait for connection

### 2. Find a Match
- Click "Find Match" in the lobby
- Wait for an opponent (requires 2 players)
- Click "I'm Ready!" when match is found

### 3. Fight!

**Controls**:
```
W - Move Up
A - Move Left
S - Move Down
D - Move Right
J - Punch
K - Kick
L - Block (hold)
Space - Jump
```

**Objective**:
- Reduce opponent's health to 0
- Best of 3 rounds wins
- Each round is 3 minutes

### 4. Win Conditions
- Knockout (health reaches 0)
- Most health when timer expires
- Best of 3 rounds

## Testing with Multiple Players

### Method 1: Two Browser Windows
1. Open http://localhost:5173 in one browser window
2. Login as "Player1"
3. Open http://localhost:5173 in another window (or tab)
4. Login as "Player2"
5. Both click "Find Match"
6. Both click "Ready"
7. Fight!

### Method 2: Different Browsers
1. Open Chrome: Login as "Player1"
2. Open Firefox: Login as "Player2"
3. Follow matchmaking steps above

### Method 3: Incognito/Private Windows
1. Regular window: Login as "Player1"
2. Incognito window: Login as "Player2"
3. Follow matchmaking steps above

## Troubleshooting

### Connection Issues

**Problem**: "Failed to connect to server"
**Solution**:
- Ensure server is running at http://localhost:3001
- Check server logs for errors
- Verify port 3001 is not blocked by firewall

### Canvas Not Rendering

**Problem**: Black canvas or no display
**Solution**:
- Check browser console for errors (F12)
- Ensure GPU acceleration is enabled
- Try refreshing the page

### Controls Not Working

**Problem**: Keys not responding
**Solution**:
- Click on the canvas area to focus
- Ensure no input fields are focused
- Check keyboard settings

### Low FPS

**Problem**: Choppy gameplay
**Solution**:
- Close other browser tabs
- Check CPU usage
- Update graphics drivers
- Lower browser zoom to 100%

### Match Not Starting

**Problem**: Stuck in lobby after ready
**Solution**:
- Both players must click "Ready"
- Check server logs for errors
- Refresh both clients

## Debug Mode

The client includes FPS counter and hitbox visualization in the top-left corner.

To see detailed logs:
1. Open browser console (F12)
2. Look for Socket.io connection messages
3. Game state updates will be logged

## Development Tips

### Hot Module Replacement (HMR)
Vite enables HMR, so changes to code will update instantly without full reload.

### TypeScript Errors
Run TypeScript compiler in watch mode:
```bash
npm run build -- --watch
```

### ESLint
Check code quality:
```bash
npm run lint
```

## File Locations

- **Source Code**: `src/`
- **Components**: `src/components/`
- **Game Engine**: `src/engine/`
- **Socket Client**: `src/socket/gameSocket.ts`
- **State Store**: `src/store/gameStore.ts`

## Performance Monitoring

Watch the FPS counter in-game (top-left):
- **60 FPS**: Perfect
- **45-59 FPS**: Good, slight lag
- **30-44 FPS**: Poor, noticeable lag
- **<30 FPS**: Unplayable

## Common Warnings

You may see these npm warnings (they're safe to ignore):
- `deprecated inflight@1.0.6`
- `deprecated glob@7.2.3`
- `deprecated eslint@8.57.1`

These are from dependencies and don't affect gameplay.

## Next Steps

1. Start the server (see server README)
2. Run client with `npm run dev`
3. Open two browser windows
4. Test matchmaking and gameplay
5. Report any bugs or issues

## Support

For issues or questions:
- Check IMPLEMENTATION.md for architecture details
- Check README.md for feature documentation
- Review server logs for connection issues
- Check browser console for client errors

## Quick Command Reference

```bash
# Development
npm run dev          # Start dev server (port 5173)

# Production
npm run build        # Build for production
npm run preview      # Preview production build

# Maintenance
npm install          # Install dependencies
npm run lint         # Run ESLint
npm audit            # Check security issues

# Troubleshooting
rm -rf node_modules  # Clear dependencies
npm install          # Reinstall
```

Enjoy fighting in the Muay Thai arena!
