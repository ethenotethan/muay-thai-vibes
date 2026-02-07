# Quick Fix Guide - Muay Thai Vibes

## STEP-BY-STEP FIXES TO ENABLE TESTING

### Fix #1: TypeScript Compilation Error (CRITICAL - 5 min)

**File:** `/Users/ethen/claude-agent-sdk-demos/game-dev-agent/muay-thai-vibes/client/src/engine/Player.ts`

**Line 181 - BEFORE:**
```typescript
if (process.env.NODE_ENV === 'development') {
```

**Line 181 - AFTER:**
```typescript
if (import.meta.env.DEV) {
```

**Reason:** `process` is a Node.js global. Browser code uses `import.meta.env` in Vite.

---

**Line 1 - BEFORE:**
```typescript
import { PlayerState, Position, Velocity, AnimationState, Rectangle } from '../types/game';
```

**Line 1 - AFTER:**
```typescript
import { PlayerState, Position, Rectangle } from '../types/game';
```

**Reason:** Remove unused imports `Velocity` and `AnimationState`

---

### Fix #2: Remove Unused Variables (MINOR - 5 min)

**File:** `/Users/ethen/claude-agent-sdk-demos/game-dev-agent/muay-thai-vibes/client/src/engine/GameEngine.ts`

**Line 23 - DELETE:**
```typescript
private interpolationAlpha = 0;
```

**Reason:** Variable declared but never used. Interpolation handled elsewhere.

---

**File:** `/Users/ethen/claude-agent-sdk-demos/game-dev-agent/muay-thai-vibes/client/src/engine/InputHandler.ts`

**Line 89 - DELETE OR REFACTOR:**
The unused `active` variable - either remove or use in logic if intended.

---

**File:** `/Users/ethen/claude-agent-sdk-demos/game-dev-agent/muay-thai-vibes/client/src/store/gameStore.ts`

**Line 59 - DELETE OR REFACTOR:**
The unused `damage` variable - either remove or use in logic if intended.

---

### Fix #3: Install PostgreSQL (CRITICAL - 30 min)

#### macOS with Homebrew:
```bash
# Install PostgreSQL
brew install postgresql@15

# Start the service
brew services start postgresql@15

# Verify installation
psql --version
# Expected: psql (PostgreSQL) 15.x

# Test connection
psql -U postgres -c "SELECT 1"
# Expected:
#  ?column?
# ----------
#         1
```

#### After PostgreSQL is running:
```bash
# Create the game database
createdb muay_thai_game

# Verify database created
psql -l | grep muay_thai_game
# Expected: muay_thai_game | postgres | UTF8 | en_US.UTF-8 | en_US.UTF-8
```

#### Troubleshooting:
```bash
# If PostgreSQL won't start:
brew services restart postgresql@15

# Check if running on port 5432:
lsof -i :5432
# Should show postgres process

# Manual start if needed:
/usr/local/opt/postgresql@15/bin/postgres -D /usr/local/var/postgres
```

---

### Fix #4: Build and Test Client (5 min)

After fixes #1 and #2:

```bash
# Navigate to client directory
cd /Users/ethen/claude-agent-sdk-demos/game-dev-agent/muay-thai-vibes/client

# Build the client
npm run build

# Expected output:
# > muay-thai-vibes-client@0.0.1 build
# > tsc && vite build
#
# vite v5.x.x building for production...
# ✓ 123 modules transformed.
# dist/index.html    10.00 kB │ gzip: 3.00 kB
# dist/assets/index-xyz.js    150.00 kB │ gzip: 45.00 kB
```

If successful, client is ready to run.

---

### Fix #5: Start Server (2 min)

After PostgreSQL is running:

```bash
# Navigate to server directory
cd /Users/ethen/claude-agent-sdk-demos/game-dev-agent/muay-thai-vibes/server

# Start development server
npm run dev

# Expected output:
# > muay-thai-vibes-server@1.0.0 dev
# > tsx watch src/server.ts
#
# Initializing database...
# Database connected successfully at: 2026-02-08T...
# Database tables created/verified successfully
# =================================
# Server running on http://localhost:3001
# Environment: development
# Socket.io ready for connections
# =================================
```

Server is now ready for connections.

---

### Fix #6: Start Client (2 min)

In a different terminal:

```bash
# Navigate to client directory
cd /Users/ethen/claude-agent-sdk-demos/game-dev-agent/muay-thai-vibes/client

# Start development server
npm run dev

# Expected output:
# > muay-thai-vibes-client@0.0.1 dev
# > vite
#
# VITE v5.x.x  ready in 234 ms
#
# ➜  Local:   http://localhost:5173/
# ➜  press h to show help
```

Client is now running and should automatically connect to server.

---

## VERIFICATION CHECKLIST

After completing all fixes:

- [ ] Player.ts line 181 uses `import.meta.env.DEV`
- [ ] Unused imports removed from Player.ts line 1
- [ ] interpolationAlpha removed from GameEngine.ts line 23
- [ ] Unused variables removed from InputHandler.ts and gameStore.ts
- [ ] PostgreSQL installed: `which psql` returns path
- [ ] PostgreSQL running: `psql -U postgres -c "SELECT 1"` succeeds
- [ ] Database created: `createdb muay_thai_game` succeeds
- [ ] Client builds: `npm run build` completes without errors
- [ ] Server starts: `npm run dev` shows "Socket.io ready for connections"
- [ ] Client runs: `npm run dev` shows "Local: http://localhost:5173/"

---

## TESTING AFTER FIXES

Once all fixes are complete:

### Terminal 1: Start Server
```bash
cd /Users/ethen/claude-agent-sdk-demos/game-dev-agent/muay-thai-vibes/server
npm run dev
```

### Terminal 2: Start Client
```bash
cd /Users/ethen/claude-agent-sdk-demos/game-dev-agent/muay-thai-vibes/client
npm run dev
```

### Terminal 3: Test Connection
```bash
cd /Users/ethen/claude-agent-sdk-demos/game-dev-agent/muay-thai-vibes/server
node test-connection.js
```

### Browser: Test UI
Open http://localhost:5173 in two browser windows/tabs to test:
1. Login with same or different accounts
2. Both join lobby
3. Verify matchmaking pairs them
4. Test game controls (punch, kick, move, block)
5. Verify health updates
6. Complete a round
7. Check database for match results

---

## EXPECTED TEST RESULTS AFTER FIXES

**Socket.io Connection:** Should see "Connected to server" messages in console

**Lobby Join:** Both clients should see each other in the room

**Game Start:** Both clients should see the same game state

**Combat Mechanics:**
- Punch/kick inputs register on both clients
- Health bars update in real-time
- Round timer counts down
- Round transitions occur at correct intervals

**Database:**
- Match data saved to matches table
- Player stats updated in user_stats table
- Sessions recorded in sessions table

**Performance:**
- FPS counter shows 60 FPS
- No lag in controls (<100ms latency)
- Smooth animations

---

## EXPECTED TIMELINES

| Task | Time | Cumulative |
|------|------|-----------|
| Apply TypeScript fixes | 5 min | 5 min |
| Remove unused variables | 5 min | 10 min |
| Install PostgreSQL | 15-30 min | 25-40 min |
| Create database | 2 min | 27-42 min |
| Build client | 5 min | 32-47 min |
| Start server | 2 min | 34-49 min |
| Start client | 2 min | 36-51 min |
| **Total Fixes** | **~50 min** | |
| Run full test suite | ~60 min | ~110 min |
| **Total to Complete Testing** | | **~110 min** |

---

## TROUBLESHOOTING

### Client Build Fails
```
Error: Cannot find name 'process'
```
**Fix:** Ensure Player.ts line 181 uses `import.meta.env.DEV`

### Server Won't Start
```
Error: ECONNREFUSED on port 5432
```
**Fix:** PostgreSQL not running. Run `brew services start postgresql@15`

### Database Connection Failed
```
Error: Database "muay_thai_game" does not exist
```
**Fix:** Create database with `createdb muay_thai_game`

### Socket.io Connection Failed
```
Error: Cannot POST http://localhost:3001/socket.io
```
**Fix:** Server not running. Run `npm run dev` in server directory.

### Port Already in Use
```
Error: listen EADDRINUSE :::3001
```
**Fix:** Kill process on port 3001:
```bash
lsof -i :3001
kill -9 <PID>
```

### Client Won't Connect to Server
**Check:**
1. Both running on correct ports (server: 3001, client: 5173)
2. CORS enabled in server (should be by default)
3. Socket.io-client library imported in client
4. Check browser console for error messages

---

## FILES TO MODIFY

**To Fix TypeScript Errors:**
1. `/Users/ethen/claude-agent-sdk-demos/game-dev-agent/muay-thai-vibes/client/src/engine/Player.ts`
2. `/Users/ethen/claude-agent-sdk-demos/game-dev-agent/muay-thai-vibes/client/src/engine/GameEngine.ts`
3. `/Users/ethen/claude-agent-sdk-demos/game-dev-agent/muay-thai-vibes/client/src/engine/InputHandler.ts`
4. `/Users/ethen/claude-agent-sdk-demos/game-dev-agent/muay-thai-vibes/client/src/store/gameStore.ts`

**To Enable Testing:**
1. Install PostgreSQL (system-level)
2. Create muay_thai_game database (command-line)

**No Changes Needed:**
- Server code (ready to test)
- Client components (ready after TypeScript fixes)
- Database schema (auto-created on server start)
- Socket.io configuration (correct as-is)

---

## NEXT STEPS

1. Apply all TypeScript fixes (10 min)
2. Install and start PostgreSQL (30 min)
3. Build client (`npm run build`)
4. Verify server starts (`npm run dev`)
5. Verify client runs (`npm run dev`)
6. Open browser and test multiplayer flow
7. Run test-connection.js for Socket.io verification
8. Check database for persistence
9. Compile final test report

---

**Generated:** 2026-02-08
**Status:** Ready for fixes
**Estimated Completion:** 110 minutes from start of fixes
