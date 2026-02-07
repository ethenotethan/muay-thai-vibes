# Game Development Agent - Muay Thai Vibes

A multi-agent orchestration system that coordinates specialized development agents to build a multiplayer 2D Muay Thai fighting game using the Claude Agent SDK.

## Quick Start

```bash
# Install dependencies
uv sync

# Set your API key
export ANTHROPIC_API_KEY="your-api-key"

# Run the agent
uv run python game_dev_agent/agent.py
```

Then try: "Set up the complete game infrastructure"

## Game Overview

**Muay Thai Vibes** is a multiplayer 2D side-scrolling fighting game featuring:
- Punch and kick combat mechanics
- 3 rounds × 3 minutes each
- Real-time multiplayer via WebSockets (Socket.io)
- Animations between rounds
- User session and match tracking in PostgreSQL database

## How It Works

1. **Game Orchestrator** analyzes feature requests and breaks them into frontend/backend tasks
2. Spawns **Frontend-Dev** and **Backend-Dev** agents in parallel or sequentially based on dependencies
3. Frontend-Dev builds React UI, game engine, and Socket.io client in `muay-thai-vibes/client/`
4. Backend-Dev builds Express API, Socket.io server, and PostgreSQL database in `muay-thai-vibes/server/`
5. Integration-Tester verifies functionality end-to-end

## Agents

| Agent | Tools | Purpose |
|-------|-------|---------|
| **Game Orchestrator** | `Task` | Coordinates development, delegates to subagents |
| **Frontend-Dev** | `Read`, `Write`, `Edit`, `Bash`, `Glob`, `Grep` | React UI, game engine, Canvas rendering, Socket.io client |
| **Backend-Dev** | `Read`, `Write`, `Edit`, `Bash`, `Glob`, `Grep` | Express API, Socket.io server, PostgreSQL, game validation |
| **Integration-Tester** | `Bash`, `Read`, `Write`, `Glob` | End-to-end testing, multiplayer verification |

## Technology Stack

### Frontend (`muay-thai-vibes/client/`)
- React 18 + TypeScript
- Vite (build tool)
- HTML5 Canvas (game rendering)
- Socket.io-client (multiplayer)
- Zustand (state management)

### Backend (`muay-thai-vibes/server/`)
- Node.js + TypeScript
- Express (REST API)
- Socket.io (WebSocket server)
- PostgreSQL + pg driver
- JWT authentication

## Example Commands

### Initial Setup
"Set up the complete game infrastructure"

Creates database schema → Express server → React client

### Add Features
"Add a roundhouse kick move"

Parallel execution: Frontend adds animation + Backend adds validation

"Add character selection with different stats"

Sequential execution: Database → API → UI

### Fix Bugs
"Players can attack while knocked out, fix this"

Parallel execution: Frontend blocks input + Backend rejects attacks

## Output Structure

```
muay-thai-vibes/
├── client/                  # React frontend
│   ├── src/
│   │   ├── components/     # Lobby, GameCanvas, HUD, RoundTransition
│   │   ├── engine/         # GameEngine, Player, Physics, CollisionDetection
│   │   ├── network/        # SocketClient, GameStateSync
│   │   ├── store/          # Zustand state management
│   │   └── assets/         # Sprites, animations, sounds
│   └── package.json
├── server/                  # Node.js backend
│   ├── src/
│   │   ├── server.ts        # Express + Socket.io entry
│   │   ├── routes/          # REST API (users, matches, stats)
│   │   ├── socket/          # WebSocket handlers (lobby, gameSync)
│   │   ├── game-logic/      # Server validation (hitDetection, damageCalculator)
│   │   └── db/              # Database layer (models, migrations)
│   └── package.json
└── shared/                  # Shared TypeScript types

game-dev-agent/
├── files/                   # Agent output files
│   ├── implementation_plans/
│   └── test_results/
└── logs/                    # Session logs
    └── session_YYYYMMDD_HHMMSS/
        ├── transcript.txt      # Human-readable conversation
        └── tool_calls.jsonl    # Structured tool usage log
```

## Running the Game

### Development Setup

**Terminal 1: Start PostgreSQL**
```bash
# macOS with Homebrew
brew services start postgresql@15

# Or manually
pg_ctl -D /usr/local/var/postgres start

# Create database
createdb muay_thai_game
```

**Terminal 2: Start Backend**
```bash
cd muay-thai-vibes/server
npm install
npm run dev
# Server runs on http://localhost:3001
```

**Terminal 3: Start Frontend**
```bash
cd muay-thai-vibes/client
npm install
npm run dev
# Client runs on http://localhost:5173
```

### Testing Multiplayer

1. Open two browser windows to `http://localhost:5173`
2. Both click "Join Lobby"
3. Both click "Ready"
4. Game starts automatically when both players are ready
5. Test controls:
   - Player 1: WASD (move) + J (punch) + K (kick)
   - Player 2: Arrow keys (move) + 1 (punch) + 2 (kick)

## Orchestration Patterns

### Parallel Execution (Independent Tasks)
Example: "Add a new move"
- Frontend: Animation, input binding, hitbox
- Backend: Validation, damage calculation
- **Both spawn simultaneously** → Faster completion

### Sequential Execution (Dependent Tasks)
Example: "Set up initial infrastructure"
1. Backend: Create database schema
2. Backend: Build Express + Socket.io server (needs DB)
3. Frontend: Create React client (needs server API)
- **One completes before next starts** → Ensures proper dependencies

## Subagent Tracking with Hooks

The system tracks all tool calls using SDK hooks.

### What Gets Tracked
- **Who**: Which agent (FRONTEND-DEV-1, BACKEND-DEV-1, etc.)
- **What**: Tool name (Read, Write, Bash, etc.)
- **When**: Timestamp
- **Input/Output**: Parameters and results

### Log Output

**transcript.txt** - Human-readable:
```
[FRONTEND-DEV-1] → Write
    Input: file='GameCanvas.tsx'
[BACKEND-DEV-1] → Write
    Input: file='server.ts'
```

**tool_calls.jsonl** - Structured JSON:
```json
{"event":"tool_call_start","agent_id":"FRONTEND-DEV-1","tool_name":"Write",...}
{"event":"tool_call_complete","success":true,"output_size":1856}
```

## Development

### Prerequisites
- Python 3.10+
- Node.js 20+
- PostgreSQL 15+
- Anthropic API key

### Installation
```bash
# Install Python dependencies
uv sync

# Set API key
export ANTHROPIC_API_KEY="your-key-here"
```

## License

MIT

A multi-agent research system that coordinates specialized subagents to research any topic and generate comprehensive PDF reports with data visualizations.

## Quick Start

```bash
# Install dependencies
uv sync

# Set your API key
export ANTHROPIC_API_KEY="your-api-key"

# Run the agent
uv run python research_agent/agent.py
```

Then ask: "Research quantum computing developments in 2025"

## How It Works

1. **Lead Agent** breaks your request into 2-4 subtopics
2. Spawns **Researcher** subagents in parallel to search the web
3. Each Researcher saves findings to `files/research_notes/`
4. Spawns **Data Analyst** to extract metrics and generate charts in `files/charts/`
5. Spawns **Report Writer** to create final PDF report in `files/reports/`

## Agents

| Agent | Tools | Purpose |
|-------|-------|---------|
| **Lead Agent** | `Task` | Coordinates research, delegates to subagents |
| **Researcher** | `WebSearch`, `Write` | Gathers information from the web |
| **Data Analyst** | `Glob`, `Read`, `Bash`, `Write` | Extracts metrics, generates charts |
| **Report Writer** | `Skill`, `Write`, `Glob`, `Read`, `Bash` | Creates PDF reports with embedded visuals |

## Slash Commands

| Command | Description |
|---------|-------------|
| `/research <topic>` | Start focused research on any topic |
| `/competitive-analysis <company>` | Analyze companies or products |
| `/market-trends <industry>` | Research industry trends |
| `/fact-check <claim>` | Verify claims and statements |
| `/summarize` | Summarize all current research findings |

## Example Queries

- "Research quantum computing developments"
- "What are current trends in renewable energy?"
- `/competitive-analysis Tesla`
- `/market-trends artificial intelligence`

## Output Structure

```
files/
├── research_notes/     # Markdown files from researchers
├── data/               # Data summaries from analyst
├── charts/             # PNG visualizations
└── reports/            # Final PDF reports

logs/
└── session_YYYYMMDD_HHMMSS/
    ├── transcript.txt      # Human-readable conversation
    └── tool_calls.jsonl    # Structured tool usage log
```

## Subagent Tracking with Hooks

The system tracks all tool calls using SDK hooks.

### What Gets Tracked

- **Who**: Which agent (RESEARCHER-1, DATA-ANALYST-1, etc.)
- **What**: Tool name (WebSearch, Write, Bash, etc.)
- **When**: Timestamp
- **Input/Output**: Parameters and results

### How It Works

Hooks intercept every tool call before and after execution:

```python
hooks = Hooks(
    pre_tool_use=[tracker.pre_tool_use_hook],
    post_tool_use=[tracker.post_tool_use_hook]
)
```

The `parent_tool_use_id` links tool calls to their subagent:
- Lead Agent spawns a Researcher via `Task` tool → gets ID "task_123"
- All tool calls from that Researcher include `parent_tool_use_id = "task_123"`
- Hooks use this ID to identify which subagent made the call

### Log Output

**transcript.txt** - Human-readable:
```
[RESEARCHER-1] → WebSearch
    Input: query='quantum computing 2025'
[DATA-ANALYST-1] → Bash
    Input: python matplotlib chart generation
```

**tool_calls.jsonl** - Structured JSON:
```json
{"event":"tool_call_start","agent_id":"RESEARCHER-1","tool_name":"WebSearch",...}
{"event":"tool_call_complete","success":true,"output_size":15234}
```
