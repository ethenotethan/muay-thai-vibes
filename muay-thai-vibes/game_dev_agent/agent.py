"""Entry point for game development agent using AgentDefinition for subagents."""

import asyncio
import os
from pathlib import Path
from dotenv import load_dotenv
from claude_agent_sdk import ClaudeSDKClient, ClaudeAgentOptions, AgentDefinition, HookMatcher

from game_dev_agent.utils.subagent_tracker import SubagentTracker
from game_dev_agent.utils.transcript import setup_session, TranscriptWriter
from game_dev_agent.utils.message_handler import process_assistant_message

# Load environment variables
load_dotenv()

# Paths to prompt files
PROMPTS_DIR = Path(__file__).parent / "prompts"


def load_prompt(filename: str) -> str:
    """Load a prompt from the prompts directory."""
    prompt_path = PROMPTS_DIR / filename
    with open(prompt_path, "r", encoding="utf-8") as f:
        return f.read().strip()


async def chat():
    """Start interactive chat with the game development agent."""

    # Check API key first, before creating any files
    if not os.environ.get("ANTHROPIC_API_KEY"):
        print("\nError: ANTHROPIC_API_KEY not found.")
        print("Set it in a .env file or export it in your shell.")
        print("Get your key at: https://console.anthropic.com/settings/keys\n")
        return

    # Setup session directory and transcript
    transcript_file, session_dir = setup_session()

    # Create transcript writer
    transcript = TranscriptWriter(transcript_file)

    # Load prompts
    game_orchestrator_prompt = load_prompt("game_orchestrator.txt")
    frontend_dev_prompt = load_prompt("frontend_dev.txt")
    backend_dev_prompt = load_prompt("backend_dev.txt")
    integration_tester_prompt = load_prompt("integration_tester.txt")

    # Initialize subagent tracker with transcript writer and session directory
    tracker = SubagentTracker(transcript_writer=transcript, session_dir=session_dir)

    # Define specialized subagents
    agents = {
        "frontend-dev": AgentDefinition(
            description=(
                "Frontend development specialist for React-based game client. Builds UI components "
                "(Lobby, GameCanvas, HUD), implements game engine (sprites, physics, collision), "
                "handles keyboard input, and integrates Socket.io for real-time multiplayer. "
                "Outputs to muay-thai-vibes/client/ directory. Uses React, TypeScript, Vite, "
                "HTML5 Canvas, Socket.io-client, and Zustand for state management."
            ),
            tools=["Read", "Write", "Edit", "Bash", "Glob", "Grep"],
            prompt=frontend_dev_prompt,
            model="sonnet"
        ),
        "backend-dev": AgentDefinition(
            description=(
                "Backend development specialist for Node.js game server. Builds Express REST API "
                "for user/match management, implements Socket.io for real-time game state "
                "synchronization, creates PostgreSQL schema and migrations, implements session "
                "management and game logic validation. Outputs to muay-thai-vibes/server/ directory. "
                "Uses Node.js, Express, Socket.io, PostgreSQL, JWT authentication."
            ),
            tools=["Read", "Write", "Edit", "Bash", "Glob", "Grep"],
            prompt=backend_dev_prompt,
            model="sonnet"
        ),
        "integration-tester": AgentDefinition(
            description=(
                "Testing specialist for end-to-end validation. Runs frontend and backend tests, "
                "verifies Socket.io multiplayer connectivity, validates database operations, checks "
                "API endpoints, and reports issues. Uses Bash to execute test suites and Read to "
                "analyze results. Writes test reports to files/test_results/."
            ),
            tools=["Bash", "Read", "Write", "Glob"],
            prompt=integration_tester_prompt,
            model="haiku"
        )
    }

    # Set up hooks for tracking
    hooks = {
        'PreToolUse': [
            HookMatcher(
                matcher=None,  # Match all tools
                hooks=[tracker.pre_tool_use_hook]
            )
        ],
        'PostToolUse': [
            HookMatcher(
                matcher=None,  # Match all tools
                hooks=[tracker.post_tool_use_hook]
            )
        ]
    }

    options = ClaudeAgentOptions(
        permission_mode="bypassPermissions",
        setting_sources=["project"],  # Load skills from project .claude directory
        system_prompt=game_orchestrator_prompt,
        allowed_tools=["Task"],
        agents=agents,
        hooks=hooks,
        model="haiku"
    )

    print("\n" + "=" * 50)
    print("  Game Development Agent - Muay Thai Vibes")
    print("=" * 50)
    print("\nMulti-agent orchestration system for building")
    print("a multiplayer 2D Muay Thai fighting game.")
    print("\nOutputs to: muay-thai-vibes/")
    print("Type 'exit' to quit.\n")

    try:
        async with ClaudeSDKClient(options=options) as client:
            while True:
                # Get input
                try:
                    user_input = input("\nYou: ").strip()
                except (EOFError, KeyboardInterrupt):
                    break

                if not user_input or user_input.lower() in ["exit", "quit", "q"]:
                    break

                # Write user input to transcript (file only, not console)
                transcript.write_to_file(f"\nYou: {user_input}\n")

                # Send to agent
                await client.query(prompt=user_input)

                transcript.write("\nAgent: ", end="")

                # Stream and process response
                async for msg in client.receive_response():
                    if type(msg).__name__ == 'AssistantMessage':
                        process_assistant_message(msg, tracker, transcript)

                transcript.write("\n")
    finally:
        transcript.write("\n\nGoodbye!\n")
        transcript.close()
        tracker.close()
        print(f"\nSession logs saved to: {session_dir}")
        print(f"  - Transcript: {transcript_file}")
        print(f"  - Tool calls: {session_dir / 'tool_calls.jsonl'}")


if __name__ == "__main__":
    asyncio.run(chat())
