import { Player } from './Player';
import { AnimationController } from './AnimationController';
import { useGameStore } from '../store/gameStore';
import { PlayerState } from '../types/game';

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private requestId: number | null = null;
  private lastTime = 0;
  private readonly TARGET_FPS = 60;
  private readonly FRAME_TIME = 1000 / this.TARGET_FPS;
  private fpsCounter = 0;
  private fpsTime = 0;
  private currentFps = 0;

  private player1: Player | null = null;
  private player2: Player | null = null;
  private animationController1: AnimationController | null = null;
  private animationController2: AnimationController | null = null;

  // Interpolation for smooth movement (reserved for future use)
  // private interpolationAlpha = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Failed to get 2D context');
    }
    this.ctx = context;

    // Subscribe to game store updates
    this.subscribeToStore();
  }

  private subscribeToStore() {
    // Update players from store
    useGameStore.subscribe((state) => {
      if (state.player1 && !this.player1) {
        this.initializePlayer1(state.player1);
      }
      if (state.player2 && !this.player2) {
        this.initializePlayer2(state.player2);
      }

      // Update existing players from server state
      if (state.player1 && this.player1) {
        this.updatePlayerFromServer(this.player1, state.player1);
      }
      if (state.player2 && this.player2) {
        this.updatePlayerFromServer(this.player2, state.player2);
      }
    });
  }

  private initializePlayer1(playerState: PlayerState) {
    this.player1 = new Player(
      playerState.id,
      playerState.username,
      playerState.position,
      '#FF4444'
    );
    this.animationController1 = new AnimationController(this.player1);
  }

  private initializePlayer2(playerState: PlayerState) {
    this.player2 = new Player(
      playerState.id,
      playerState.username,
      playerState.position,
      '#4444FF'
    );
    this.animationController2 = new AnimationController(this.player2);
  }

  private updatePlayerFromServer(player: Player, serverState: PlayerState) {
    // Smooth interpolation for position updates
    const lerpFactor = 0.2; // Adjust for smoothness vs responsiveness

    player.state.position.x = this.lerp(
      player.state.position.x,
      serverState.position.x,
      lerpFactor
    );
    player.state.position.y = this.lerp(
      player.state.position.y,
      serverState.position.y,
      lerpFactor
    );

    // Update other properties directly
    player.state.health = serverState.health;
    player.state.currentAnimation = serverState.currentAnimation;
    player.state.facing = serverState.facing;
    player.state.isAttacking = serverState.isAttacking;
    player.state.isBlocking = serverState.isBlocking;
    player.state.isJumping = serverState.isJumping;
  }

  private lerp(start: number, end: number, factor: number): number {
    return start + (end - start) * factor;
  }

  start() {
    if (this.requestId !== null) {
      console.warn('Game engine already running');
      return;
    }
    console.log('Starting game engine');
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  private loop = (currentTime: number) => {
    this.requestId = requestAnimationFrame(this.loop);

    const deltaTime = currentTime - this.lastTime;

    // FPS counter
    this.fpsCounter++;
    this.fpsTime += deltaTime;
    if (this.fpsTime >= 1000) {
      this.currentFps = this.fpsCounter;
      this.fpsCounter = 0;
      this.fpsTime = 0;
    }

    // Only update if enough time has passed
    if (deltaTime >= this.FRAME_TIME) {
      this.update(deltaTime);
      this.render();
      this.lastTime = currentTime;
    }
  };

  private update(deltaTime: number) {
    // Update player 1
    if (this.player1) {
      this.player1.update(deltaTime);
      this.animationController1?.update(deltaTime);
    }

    // Update player 2
    if (this.player2) {
      this.player2.update(deltaTime);
      this.animationController2?.update(deltaTime);
    }

    // Check for collisions (basic overlap detection)
    if (this.player1 && this.player2) {
      this.checkCollisions();
    }
  }

  private checkCollisions() {
    if (!this.player1 || !this.player2) return;

    const p1Box = this.player1.state.hitbox;
    const p2Box = this.player2.state.hitbox;

    // Check if players are overlapping
    const isOverlapping =
      p1Box.x < p2Box.x + p2Box.width &&
      p1Box.x + p1Box.width > p2Box.x &&
      p1Box.y < p2Box.y + p2Box.height &&
      p1Box.y + p1Box.height > p2Box.y;

    // Push players apart if overlapping
    if (isOverlapping) {
      const pushDistance = 5;
      if (this.player1.state.position.x < this.player2.state.position.x) {
        this.player1.state.position.x -= pushDistance;
        this.player2.state.position.x += pushDistance;
      } else {
        this.player1.state.position.x += pushDistance;
        this.player2.state.position.x -= pushDistance;
      }
    }
  }

  private render() {
    // Clear canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw background
    this.drawBackground();

    // Draw arena
    this.drawArena();

    // Draw players
    if (this.player1) {
      this.player1.render(this.ctx);
    }
    if (this.player2) {
      this.player2.render(this.ctx);
    }

    // Draw FPS counter (debug)
    this.drawFPS();
  }

  private drawBackground() {
    // Sky gradient
    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(1, '#E0F6FF');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  private drawArena() {
    // Draw ground
    this.ctx.fillStyle = '#8B4513';
    this.ctx.fillRect(0, 600, this.canvas.width, 120);

    // Draw ring ropes
    this.ctx.strokeStyle = '#FFFFFF';
    this.ctx.lineWidth = 3;

    // Top rope
    this.ctx.beginPath();
    this.ctx.moveTo(50, 300);
    this.ctx.lineTo(this.canvas.width - 50, 300);
    this.ctx.stroke();

    // Middle rope
    this.ctx.beginPath();
    this.ctx.moveTo(50, 400);
    this.ctx.lineTo(this.canvas.width - 50, 400);
    this.ctx.stroke();

    // Bottom rope
    this.ctx.beginPath();
    this.ctx.moveTo(50, 500);
    this.ctx.lineTo(this.canvas.width - 50, 500);
    this.ctx.stroke();

    // Draw posts
    this.ctx.fillStyle = '#696969';
    this.ctx.fillRect(40, 250, 20, 350);
    this.ctx.fillRect(this.canvas.width - 60, 250, 20, 350);

    // Draw center line
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    this.ctx.lineWidth = 2;
    this.ctx.setLineDash([10, 10]);
    this.ctx.beginPath();
    this.ctx.moveTo(this.canvas.width / 2, 250);
    this.ctx.lineTo(this.canvas.width / 2, 600);
    this.ctx.stroke();
    this.ctx.setLineDash([]);
  }

  private drawFPS() {
    this.ctx.fillStyle = '#000000';
    this.ctx.font = '14px monospace';
    this.ctx.textAlign = 'left';
    this.ctx.fillText(`FPS: ${this.currentFps}`, 10, 20);
  }

  stop() {
    if (this.requestId !== null) {
      cancelAnimationFrame(this.requestId);
      this.requestId = null;
      console.log('Game engine stopped');
    }
  }

  reset() {
    this.player1 = null;
    this.player2 = null;
    this.animationController1 = null;
    this.animationController2 = null;
  }

  getPlayer1(): Player | null {
    return this.player1;
  }

  getPlayer2(): Player | null {
    return this.player2;
  }
}
