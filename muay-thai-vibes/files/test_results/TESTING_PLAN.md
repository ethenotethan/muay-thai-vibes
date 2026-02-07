# Comprehensive Testing Plan - Muay Thai Vibes

**Objective:** Validate all systems of the multiplayer Muay Thai game through systematic end-to-end testing
**Prerequisites:** All fixes from FIXES_REQUIRED.md must be completed first
**Estimated Duration:** 60-90 minutes for complete test suite
**Test Methodology:** Manual testing with 2 simultaneous clients

---

## PRE-TESTING CHECKLIST

Before starting tests, verify:

- [ ] PostgreSQL installed and running (`brew services list | grep postgresql`)
- [ ] Database created (`psql -l | grep muay_thai_game`)
- [ ] Client built without errors (`npm run build` completed)
- [ ] Server running (`npm run dev` shows "Socket.io ready")
- [ ] Client accessible (`http://localhost:5173` loads)
- [ ] Two browser windows/tabs open at different URLs
- [ ] Developer console open to check for errors
- [ ] Network tab monitoring enabled (for Socket.io traffic)

---

## PHASE 1: INFRASTRUCTURE TESTS (5 MINUTES)

### Test 1.1: Server Health Check

**Objective:** Verify HTTP server is responding

**Steps:**
1. Open terminal
2. Run: `curl http://localhost:3001/health`

**Expected Result:**
```json
{
  "status": "ok",
  "timestamp": "2026-02-08T03:35:00.000Z",
  "uptime": 45.123
}
```

**Pass Criteria:**
- Response code: 200
- Status: "ok"
- Timestamp is current
- Uptime value is positive number

**Log Location:** Browser console
**Pass/Fail:** ___

---

### Test 1.2: Database Connection

**Objective:** Verify database is accessible

**Steps:**
1. Server console should show: `Database connected successfully at: [timestamp]`
2. Server console should show: `Database tables created/verified successfully`

**Expected Result:**
- No ECONNREFUSED errors
- No "Database initialization error" messages
- Clean startup log

**Pass Criteria:**
- Database connection established
- All tables created
- No errors in startup log

**Log Location:** Server console
**Pass/Fail:** ___

---

### Test 1.3: Client Load

**Objective:** Verify client loads without errors

**Steps:**
1. Open both browser windows with `http://localhost:5173`
2. Check browser console (F12) for errors
3. Check network tab for failed requests

**Expected Result:**
- Page loads in <2 seconds
- No 404 errors
- No console errors
- No failed network requests

**Pass Criteria:**
- Page displays without errors
- Console is clean
- All assets loaded

**Log Location:** Browser developer tools
**Pass/Fail:** ___

---

## PHASE 2: SOCKET.IO CONNECTIVITY TESTS (10 MINUTES)

### Test 2.1: Single Client Connection

**Objective:** Verify Socket.io establishes WebSocket connection

**Steps:**
1. Open browser window 1 at `http://localhost:5173`
2. Open browser console (F12)
3. Look for Socket.io connection message

**Expected Result:**
```
Connected to server [socket-id]
```

**Pass Criteria:**
- Connection message appears
- No connection errors
- Socket ID is generated

**Log Location:** Browser console
**Pass/Fail:** ___

---

### Test 2.2: Multiple Client Connections

**Objective:** Verify two clients can connect simultaneously

**Steps:**
1. Load both browser windows at `http://localhost:5173`
2. Check both consoles for connection messages

**Expected Result:**
- Window 1: "Connected to server: [socket-id-1]"
- Window 2: "Connected to server: [socket-id-2]"
- Socket IDs are different

**Pass Criteria:**
- Both connections successful
- Different socket IDs
- No duplicate connections

**Log Location:** Browser console (both windows)
**Pass/Fail:** ___

---

### Test 2.3: Connection Stability

**Objective:** Verify connections remain stable for extended time

**Steps:**
1. Wait 30 seconds with both clients connected
2. Check for disconnect messages
3. Server log should show no "Socket disconnected" events

**Expected Result:**
- No disconnections occur
- Console shows no errors
- Server shows no disconnect logs

**Pass Criteria:**
- Stable connection for 30+ seconds
- No spontaneous disconnections
- Clean console/server logs

**Log Location:** Browser console, Server console
**Pass/Fail:** ___

---

## PHASE 3: AUTHENTICATION TESTS (10 MINUTES)

### Test 3.1: User Registration

**Objective:** Verify user account creation

**Steps (Window 1):**
1. Click "Register" button
2. Enter username: `player1-test`
3. Enter email: `player1@test.com`
4. Enter password: `password123`
5. Click "Register"

**Expected Result:**
- Success message displayed
- Redirected to login page OR auto-logged in
- No console errors

**Pass Criteria:**
- User created successfully
- No error messages
- Application continues normally

**Database Check:**
```sql
SELECT * FROM users WHERE username = 'player1-test';
```
Should return: 1 row

**Log Location:** Browser console, Server console
**Pass/Fail:** ___

---

### Test 3.2: Duplicate Registration

**Objective:** Verify duplicate usernames are rejected

**Steps (Window 1):**
1. Try to register same username: `player1-test`
2. Different email and password

**Expected Result:**
- Error message: "Username already exists" or similar
- Registration does not proceed
- User not created

**Pass Criteria:**
- Duplicate rejected with error message
- Database unchanged
- No user account created

**Log Location:** Browser console
**Pass/Fail:** ___

---

### Test 3.3: User Login

**Objective:** Verify login authentication

**Steps:**
Window 1:
1. Enter username: `player1-test`
2. Enter password: `password123`
3. Click "Login"

Window 2:
1. Enter username: `player2` (or register new account)
2. Enter password: `password123`
3. Click "Login"

**Expected Result:**
- Both windows show logged-in state
- Each displays different username
- Redirected to lobby or main game screen

**Pass Criteria:**
- Both users logged in successfully
- No auth errors
- Session established for each

**Log Location:** Browser console, Server console
**Pass/Fail:** ___

---

### Test 3.4: Invalid Login

**Objective:** Verify invalid credentials are rejected

**Steps:**
1. Try login with wrong password
2. Try login with non-existent user

**Expected Result:**
- Error message displayed
- Login rejected
- Page returns to login screen
- No session created

**Pass Criteria:**
- Invalid credentials rejected
- Error message shown
- No authentication bypass

**Log Location:** Browser console
**Pass/Fail:** ___

---

## PHASE 4: LOBBY & MATCHMAKING TESTS (15 MINUTES)

### Test 4.1: Lobby Join (Window 1)

**Objective:** Verify player can join lobby

**Steps (Window 1):**
1. After login, click "Find Match" or "Join Lobby"
2. Wait for confirmation

**Expected Result:**
- Player 1 joins lobby
- See message: "Waiting for opponent..."
- Status shows: "In Lobby" or "Searching"

**Pass Criteria:**
- Lobby join successful
- Waiting state displayed
- No errors in console

**Log Location:** Browser console
**Pass/Fail:** ___

---

### Test 4.2: Lobby Join (Window 2)

**Objective:** Verify second player joins same lobby

**Steps (Window 2):**
1. After login, click "Find Match" or "Join Lobby"
2. Should be matched with Window 1

**Expected Result:**
- Window 1: Shows "player2-test joined" or "Opponent found: player2"
- Window 2: Shows "player1-test joined" or "Opponent found: player1"
- Both show ready buttons
- Lobby shows both players

**Pass Criteria:**
- Both players in same lobby
- Can see each other
- Ready buttons available

**Log Location:** Browser console
**Pass/Fail:** ___

---

### Test 4.3: Match Ready State

**Objective:** Verify both players must ready before match starts

**Steps:**
1. Window 1: Click "Ready"
2. Observe Window 2: Should show "Waiting for opponent to ready"
3. Window 2: Click "Ready"

**Expected Result:**
- Window 1: Ready state marked
- Window 2: Notified of readiness
- Both ready → Game automatically starts
- Game initialization begins

**Pass Criteria:**
- Ready states propagate
- Game starts when both ready
- No manual start button needed

**Log Location:** Browser console
**Pass/Fail:** ___

---

### Test 4.4: Unready/Cancel

**Objective:** Verify player can cancel match

**Steps:**
1. One player clicks "Ready"
2. Same player clicks "Unready" or "Cancel"

**Expected Result:**
- Ready state cancelled
- Returns to waiting state
- Other player notified

**Pass Criteria:**
- Ready state toggles correctly
- Match does not start
- Notification sent to other player

**Log Location:** Browser console
**Pass/Fail:** ___

---

## PHASE 5: GAME INITIALIZATION TESTS (10 MINUTES)

### Test 5.1: Game State Sync

**Objective:** Verify both clients receive identical initial game state

**Steps:**
1. Both players ready, game starts
2. Note the initial state for both windows

**Expected Result:**
- Both windows show:
  - Same round number (Round 1)
  - Same timer value (60 seconds)
  - Both players visible in arena
  - Player 1 on left (red)
  - Player 2 on right (blue)
  - Both health bars at 100%

**Pass Criteria:**
- Identical initial state
- No desynchronization
- All UI elements match

**Log Location:** Browser display
**Pass/Fail:** ___

---

### Test 5.2: Arena Rendering

**Objective:** Verify game arena renders correctly

**Steps:**
1. Observe game canvas in both windows
2. Check for:
   - Background (sky gradient)
   - Ground
   - Ring ropes
   - Ring posts
   - Center line

**Expected Result:**
- Complete arena visible
- All elements properly positioned
- Same rendering in both windows

**Pass Criteria:**
- Arena fully rendered
- No missing elements
- Identical in both clients

**Log Location:** Browser display
**Pass/Fail:** ___

---

### Test 5.3: Player Spawn Points

**Objective:** Verify players spawn at correct positions

**Steps:**
1. Observe player positions at game start
2. Player 1 should be on left
3. Player 2 should be on right

**Expected Result:**
- Player 1 (red): ~200px from left
- Player 2 (blue): ~1000px from left
- Both at ground level
- Sufficient distance between players

**Pass Criteria:**
- Correct spawn positions
- Proper spacing
- Same in both windows

**Log Location:** Browser display
**Pass/Fail:** ___

---

## PHASE 6: GAME MECHANICS TESTS (20 MINUTES)

### Test 6.1: Movement Input

**Objective:** Verify player movement works

**Steps (Window 1):**
1. Press Left Arrow key
2. Observe player movement
3. Player should move left
4. Window 2 should see same movement

**Expected Result:**
- Window 1: Local player moves left
- Window 2: Opponent appears to move left
- Smooth movement with gravity
- No jittering or lag
- Player stops at arena boundaries

**Pass Criteria:**
- Movement works in both directions
- Synchronized between clients
- Realistic physics
- Boundary collision

**Log Location:** Browser display, Console
**Pass/Fail:** ___

---

### Test 6.2: Jump Input

**Objective:** Verify jump mechanic

**Steps (Window 1):**
1. Press Space or Up Arrow
2. Player should jump
3. Window 2 should see same jump

**Expected Result:**
- Player leaves ground
- Arc path with gravity
- Lands back on ground
- Animation plays
- Both clients show same jump

**Pass Criteria:**
- Jump animation plays
- Gravity applied correctly
- Synchronized between clients
- Landing detected

**Log Location:** Browser display
**Pass/Fail:** ___

---

### Test 6.3: Punch Input

**Objective:** Verify punch action

**Steps (Window 1):**
1. Press Punch button or 'P' key
2. Watch player animation
3. Window 2 should see punch

**Expected Result:**
- Window 1: Local punch animation
- Window 2: Opponent punch animation
- Both show punch effect
- No immediate damage (test detection next)

**Pass Criteria:**
- Punch animation plays
- Synchronized between clients
- No console errors
- Animation completes

**Log Location:** Browser display
**Pass/Fail:** ___

---

### Test 6.4: Kick Input

**Objective:** Verify kick action

**Steps (Window 1):**
1. Press Kick button or 'K' key
2. Watch player animation
3. Window 2 should see kick

**Expected Result:**
- Window 1: Local kick animation
- Window 2: Opponent kick animation
- Both show kick effect
- Kick extends further than punch

**Pass Criteria:**
- Kick animation plays
- Extended reach vs punch
- Synchronized between clients
- Animation completes

**Log Location:** Browser display
**Pass/Fail:** ___

---

### Test 6.5: Block Input

**Objective:** Verify blocking mechanic

**Steps (Window 1):**
1. Hold down Block button or 'B' key
2. Player enters block stance
3. Window 2 should see block

**Expected Result:**
- Player animation changes to block pose
- Window 2 sees opponent blocking
- Visual feedback clear
- Block stance maintained while held

**Pass Criteria:**
- Block animation plays
- Synchronized between clients
- Visual difference from idle
- Can exit block instantly

**Log Location:** Browser display
**Pass/Fail:** ___

---

### Test 6.6: Hit Detection - Punch Hits

**Objective:** Verify punch hit detection

**Steps:**
1. Window 1 Player moves close to Window 2 Player
2. Window 1: Punch while close
3. Observe damage in Window 2

**Expected Result:**
- Window 2: Player 2 health decreases
- Both windows show health update
- Damage amount visible (e.g., 100 → 95)
- Hit feedback (flash, sound, etc.)

**Pass Criteria:**
- Hit registered
- Damage applied
- Synchronized update
- Damage amount reasonable (5-15 HP)

**Log Location:** Browser display
**Pass/Fail:** ___

---

### Test 6.7: Hit Detection - Kick Hits

**Objective:** Verify kick hit detection

**Steps:**
1. Window 1: Kick while in range
2. Window 2: Observe damage

**Expected Result:**
- Window 2: Player 2 health decreases
- Damage more than punch (e.g., 10-20 HP)
- Both clients synchronized
- Hit feedback visible

**Pass Criteria:**
- Hit registered
- Kick damage > punch damage
- Synchronized between clients
- Feedback displayed

**Log Location:** Browser display
**Pass/Fail:** ___

---

### Test 6.8: Hit Detection - Blocked Punch

**Objective:** Verify blocking reduces damage

**Steps:**
1. Window 2: Hold Block
2. Window 1: Punch Window 2
3. Observe reduced damage

**Expected Result:**
- Window 2: Health decreases less than unblocked
- Visual feedback shows block
- Damage reduced by ~50%
- Both clients synchronized

**Pass Criteria:**
- Block reduces damage
- Damage is ~50% of normal
- Synchronized between clients
- Visual feedback shown

**Log Location:** Browser display
**Pass/Fail:** ___

---

### Test 6.9: Health Bar Updates

**Objective:** Verify health bars display correctly

**Steps:**
1. Check health bar colors
2. Red should decrease as damage taken
3. Check both clients show same health

**Expected Result:**
- Health bar: Green (healthy) → Red (low)
- Bar width decreases with damage
- Both clients synchronized
- Numbers match (e.g., 85/100)

**Pass Criteria:**
- Health bars visible
- Update correctly
- Synchronized between clients
- Visual representation accurate

**Log Location:** Browser display
**Pass/Fail:** ___

---

## PHASE 7: ROUND MECHANICS TESTS (10 MINUTES)

### Test 7.1: Round Timer

**Objective:** Verify round timer counts down

**Steps:**
1. Game starts in Round 1
2. Note timer: Should show ~60 seconds
3. Wait 5 seconds
4. Timer should show ~55 seconds

**Expected Result:**
- Timer visible in UI
- Counts down every second
- Both clients synchronized
- Format: MM:SS

**Pass Criteria:**
- Timer counts down
- Accurate timing
- Synchronized between clients
- Never goes negative

**Log Location:** Browser display
**Pass/Fail:** ___

---

### Test 7.2: Round Transition

**Objective:** Verify round changes after time expires

**Steps:**
1. Wait for Round 1 timer to reach 0
2. Observe transition
3. Round 2 should start

**Expected Result:**
- Round 1 ends
- UI shows "Round 1 Ended" message
- Both players reset to spawn positions
- Health bars reset to 100%
- Timer resets to 60
- Round 2 indicator shows
- Both clients synchronized

**Pass Criteria:**
- Timer reaches 0
- Round ends cleanly
- Reset happens
- Round 2 starts
- Both clients synchronized

**Log Location:** Browser display
**Pass/Fail:** ___

---

### Test 7.3: Health Reset Between Rounds

**Objective:** Verify health is restored between rounds

**Steps:**
1. First round: Both players take damage
2. Note health values (e.g., 80/100, 85/100)
3. Round ends
4. Observe health reset

**Expected Result:**
- Both players' health reset to 100/100
- Happens when round ends
- Both clients synchronized
- Health bars show full green

**Pass Criteria:**
- Health reset to 100%
- Happens between rounds
- Synchronized reset
- Visual confirmation

**Log Location:** Browser display
**Pass/Fail:** ___

---

### Test 7.4: Three Rounds Total

**Objective:** Verify match is 3 rounds

**Steps:**
1. Watch all 3 rounds complete
2. Count round transitions
3. Verify match ends after Round 3

**Expected Result:**
- Round 1 completes → Round 2 starts
- Round 2 completes → Round 3 starts
- Round 3 completes → Match ends
- No Round 4

**Pass Criteria:**
- Exactly 3 rounds
- Clear transitions
- Match ends correctly
- Both clients synchronized

**Log Location:** Browser display
**Pass/Fail:** ___

---

## PHASE 8: MATCH COMPLETION TESTS (10 MINUTES)

### Test 8.1: Match End Condition

**Objective:** Verify match ends after 3 rounds OR one player dies

**Condition A: Time Expiration**
- After 3 rounds, match ends automatically

**Condition B: Health Depleted**
- If player health reaches 0, opponent wins immediately

**Steps:**
1. Let 3 rounds complete naturally OR
2. Attack same player repeatedly until health = 0

**Expected Result:**
- Match ends with winner declaration
- If time: Compare final scores
- If K.O.: Immediate winner announcement
- Both clients show same result

**Pass Criteria:**
- Match ends appropriately
- Winner correctly identified
- Both clients synchronized
- Results displayed

**Log Location:** Browser display
**Pass/Fail:** ___

---

### Test 8.2: Winner Determination

**Objective:** Verify correct winner is declared

**Steps:**
1. Match completes
2. Check who dealt more damage OR
3. Check who had more health remaining

**Expected Result:**
- Winner shown (higher final score)
- Loser shown (lower final score)
- Both clients show same winner
- Victory/defeat screens displayed

**Pass Criteria:**
- Correct winner identified
- Synchronized between clients
- Visual feedback for winner/loser
- Match stats shown

**Log Location:** Browser display
**Pass/Fail:** ___

---

### Test 8.3: Match Stats Display

**Objective:** Verify match statistics are shown

**Expected Stats:**
- Final round number
- Damage dealt (Player 1 and Player 2)
- Damage taken (Player 1 and Player 2)
- Punches landed
- Kicks landed
- Blocks used
- Match duration
- Winner

**Steps:**
1. After match ends, view stats screen
2. Verify all stats present
3. Check values are reasonable

**Expected Result:**
- Stats screen displays
- All statistics visible
- Numbers accurate (sum of rounds)
- Both clients show same stats

**Pass Criteria:**
- Stats completely displayed
- Synchronized between clients
- Values make logical sense
- No missing information

**Log Location:** Browser display
**Pass/Fail:** ___

---

## PHASE 9: DATABASE PERSISTENCE TESTS (10 MINUTES)

### Test 9.1: Match Saved to Database

**Objective:** Verify completed match is saved

**Steps:**
1. After match completes, let it save
2. Open database query tool
3. Run: `SELECT * FROM matches ORDER BY match_id DESC LIMIT 1;`

**Expected Result:**
```sql
match_id | player1_id | player2_id | winner_id | rounds_data | started_at | ended_at
    [X]  |    [Y]     |    [Z]     |    [W]    |   [JSON]    | [timestamp]| [timestamp]
```

**Pass Criteria:**
- Match record exists
- Player IDs correct
- Winner ID set
- Timestamps recorded
- rounds_data contains match details

**Log Location:** Database query
**Pass/Fail:** ___

---

### Test 9.2: Player Statistics Updated

**Objective:** Verify player stats are updated after match

**Steps:**
1. After match saves
2. Run: `SELECT * FROM user_stats WHERE user_id IN ([player1_id], [player2_id]);`

**Expected Result:**
- Winner's wins increased by 1
- Loser's losses increased by 1
- damage_dealt values updated
- damage_taken values updated
- total_punches updated
- total_kicks updated

**Pass Criteria:**
- Stats updated correctly
- Win/loss count accurate
- Damage counters match match
- All stats incremented

**Log Location:** Database query
**Pass/Fail:** ___

---

### Test 9.3: Session Recorded

**Objective:** Verify session is recorded in database

**Steps:**
1. Run: `SELECT * FROM sessions ORDER BY connected_at DESC LIMIT 2;`

**Expected Result:**
- Two session records (one per player)
- User IDs match the match
- connected_at timestamp recorded
- Status shows active or completed
- disconnected_at may be null or recent

**Pass Criteria:**
- Both player sessions recorded
- Timestamps correct
- Status updated correctly
- Data integrity maintained

**Log Location:** Database query
**Pass/Fail:** ___

---

### Test 9.4: Multiple Matches Accumulation

**Objective:** Verify multiple matches are tracked

**Steps:**
1. Play 3 separate matches
2. Query: `SELECT COUNT(*) FROM matches;`
3. Should return 3

**Expected Result:**
- Each match saved separately
- Total count increases
- Stats accumulate correctly
- No duplicates

**Pass Criteria:**
- Multiple matches tracked
- Count accurate
- Stats accumulate
- Data integrity maintained

**Log Location:** Database query
**Pass/Fail:** ___

---

## PHASE 10: PERFORMANCE & STABILITY TESTS (10 MINUTES)

### Test 10.1: FPS Counter

**Objective:** Verify frame rate during gameplay

**Steps:**
1. Start game
2. Look for FPS counter (top-left corner)
3. Note value during gameplay
4. Check during:
   - Idle
   - Movement
   - Combat
   - Round transitions

**Expected Result:**
- FPS shows steady ~60
- No drops below 50 during gameplay
- Consistent across both clients
- Smooth animations

**Pass Criteria:**
- FPS > 55 during normal gameplay
- Stable frame timing
- No major fluctuations
- Smooth visual experience

**Log Location:** On-screen FPS counter
**Pass/Fail:** ___

---

### Test 10.2: Network Latency

**Objective:** Verify network latency is acceptable

**Steps:**
1. Open Network tab in browser DevTools
2. Look for Socket.io messages
3. Note round-trip times
4. Test during combat (high activity)

**Expected Result:**
- Messages sent and received <20ms (local)
- No messages lost
- Consistent latency
- No timeouts

**Pass Criteria:**
- Latency < 100ms
- Stable network connection
- No packet loss
- No connection timeouts

**Log Location:** Browser DevTools Network tab
**Pass/Fail:** ___

---

### Test 10.3: Memory Usage

**Objective:** Verify no memory leaks

**Steps:**
1. Open browser DevTools
2. Go to Memory/Performance tab
3. Take heap snapshot at start
4. Play 2-3 full matches
5. Take heap snapshot at end
6. Compare memory usage

**Expected Result:**
- Memory stable (growth <50% after gameplay)
- No continuous growth pattern
- Garbage collection working
- No obvious leaks

**Pass Criteria:**
- Memory stable or decreasing after GC
- No continuous growth
- Reasonable memory usage (<100MB)
- Performance remains smooth

**Log Location:** Browser DevTools Memory tab
**Pass/Fail:** ___

---

### Test 10.4: Connection Stability (Long Duration)

**Objective:** Verify connection remains stable during extended play

**Steps:**
1. Keep both clients connected
2. Play 5 consecutive matches (30+ minutes)
3. Monitor for disconnections
4. Check console for errors

**Expected Result:**
- No unexpected disconnections
- No error messages
- Clean console logs
- Both clients remain responsive
- Match results consistent

**Pass Criteria:**
- Connection holds for 30+ minutes
- No spontaneous disconnects
- Smooth continued operation
- No performance degradation

**Log Location:** Browser console, Server logs
**Pass/Fail:** ___

---

## PHASE 11: ERROR HANDLING TESTS (10 MINUTES)

### Test 11.1: Console Error Check

**Objective:** Verify no unhandled JavaScript errors

**Steps:**
1. Complete full game (login → 3 rounds → end)
2. Check browser console for errors
3. Look for:
   - Red error messages
   - Uncaught exceptions
   - Socket.io errors
   - Network failures

**Expected Result:**
- Console is clean
- Only info/warning messages
- No red error boxes
- No "Uncaught" errors

**Pass Criteria:**
- Zero console errors
- Only expected logs
- Clean error handling
- Graceful error messages if any

**Log Location:** Browser console (F12)
**Pass/Fail:** ___

---

### Test 11.2: Server Error Check

**Objective:** Verify no unhandled server errors

**Steps:**
1. Check server console for errors during gameplay
2. Look for:
   - Uncaught exceptions
   - Database errors
   - Socket.io errors
   - Protocol violations

**Expected Result:**
- Server console is clean
- Only info/debug logs
- No error traces
- No crashes

**Pass Criteria:**
- Zero server errors
- Clean logs throughout
- No unhandled rejections
- Server stays running

**Log Location:** Server console terminal
**Pass/Fail:** ___

---

### Test 11.3: Network Error Recovery

**Objective:** Verify graceful handling of network issues

**Steps:**
1. During gameplay, simulate network issue:
   - Close DevTools Network tab while "offline" enabled
   - Or artificially throttle connection
2. Observe behavior
3. Re-enable network

**Expected Result:**
- Client shows connection status
- Automatic reconnection attempted
- Game resumes after reconnect
- No data corruption
- Clear error/recovery messages

**Pass Criteria:**
- Graceful disconnection handling
- Auto-reconnect attempted
- Game recovers cleanly
- User informed of status

**Log Location:** Browser console
**Pass/Fail:** ___

---

### Test 11.4: Disconnect During Match

**Objective:** Verify behavior if player disconnects mid-match

**Steps:**
1. Start a game
2. During middle of match, disconnect one client
3. Observe other client
4. Reconnect first client

**Expected Result:**
- Other player sees disconnect
- Game shows warning/timeout
- Possible auto-win for remaining player
- Clean match conclusion
- Can restart new match after reconnect

**Pass Criteria:**
- Graceful disconnection handling
- Match can continue or ends cleanly
- No stuck/frozen states
- Recovery possible

**Log Location:** Browser display, Server logs
**Pass/Fail:** ___

---

## PHASE 12: FINAL INTEGRATION CHECK (5 MINUTES)

### Test 12.1: Full Game Loop

**Objective:** Complete end-to-end test with all systems

**Scenario:**
1. Clean start (both clients fresh)
2. Register 2 new users
3. Login with both
4. Both join lobby
5. Both ready
6. Play 3 rounds of combat
7. Match completes
8. Check database for results
9. Both logout

**Expected Results:**
- All steps complete without errors
- Database shows:
  - 2 new users created
  - 1 match completed with correct players
  - Stats updated correctly
  - 2 sessions completed
- Console logs clean
- Both clients show consistent state

**Pass Criteria:**
- Complete game loop works
- All data persisted correctly
- No synchronization issues
- Repeatable process

**Log Location:** Entire system
**Pass/Fail:** ___

---

## TEST SUMMARY SCORING

### Final Tally

**Total Tests:** 50+
**Completion:** ___/50 Passed
**Percentage:** ___%

### Categories Passed

- [ ] Infrastructure Tests: ___/3
- [ ] Socket.io Tests: ___/3
- [ ] Authentication Tests: ___/4
- [ ] Lobby Tests: ___/4
- [ ] Game Initialization: ___/3
- [ ] Game Mechanics: ___/9
- [ ] Round Mechanics: ___/4
- [ ] Match Completion: ___/3
- [ ] Database Persistence: ___/4
- [ ] Performance Tests: ___/4
- [ ] Error Handling: ___/4
- [ ] Integration: ___/1

### Pass/Fail Verdict

**If > 95% Pass:** PRODUCTION READY
**If > 85% Pass:** READY WITH MINOR FIXES
**If > 70% Pass:** NEEDS FIXES BEFORE PRODUCTION
**If < 70% Pass:** MAJOR ISSUES - REWORK NEEDED

---

## ISSUES FOUND DURING TESTING

### Critical Issues (Blocks Production)
1. Issue: ___
   Expected: ___
   Actual: ___
   Fix: ___

### Major Issues (Needs Fixing)
1. Issue: ___

### Minor Issues (Nice to Have)
1. Issue: ___

---

## SIGN OFF

**Test Start Date:** _______________
**Test End Date:** _______________
**Tester:** _______________
**Test Lead Approval:** _______________
**Ready for Production:** [ ] YES [ ] NO

**Comments:**

---

## APPENDIX: KEYBOARD CONTROLS

```
Movement:
  Left Arrow  - Move Left
  Right Arrow - Move Right
  Space       - Jump

Actions:
  P or Punch Button  - Punch
  K or Kick Button   - Kick
  B or Block Button  - Block (hold)

UI:
  F12                - Developer Console
  Ctrl+Shift+K       - Clear Console
```

---

**Testing Plan Generated:** February 8, 2026
**Estimated Duration:** 60-90 minutes
**Status:** Ready for execution after fixes
