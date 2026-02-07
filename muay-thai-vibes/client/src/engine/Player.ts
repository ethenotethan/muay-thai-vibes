import { PlayerState, Position, Rectangle } from '../types/game';

export class Player {
  public state: PlayerState;
  private groundLevel = 600; // Y position for ground
  private readonly GRAVITY = 0.8;
  private readonly JUMP_FORCE = -15;
  private readonly MOVE_SPEED = 5;

  constructor(
    id: string,
    username: string,
    position: Position,
    color: string = '#FF0000'
  ) {
    this.state = {
      id,
      username,
      position,
      velocity: { x: 0, y: 0 },
      health: 100,
      maxHealth: 100,
      currentAnimation: 'idle',
      facing: 'right',
      isAttacking: false,
      isBlocking: false,
      isJumping: false,
      hitbox: { x: position.x, y: position.y, width: 60, height: 120 },
      color,
    };
  }

  update(deltaTime: number) {
    // Apply gravity
    if (this.state.position.y < this.groundLevel) {
      this.state.velocity.y += this.GRAVITY;
      this.state.isJumping = true;
    } else {
      this.state.position.y = this.groundLevel;
      this.state.velocity.y = 0;
      this.state.isJumping = false;
    }

    // Update position based on velocity
    const deltaFactor = deltaTime / 16; // Normalize to 60 FPS
    this.state.position.x += this.state.velocity.x * deltaFactor;
    this.state.position.y += this.state.velocity.y * deltaFactor;

    // Update hitbox
    this.state.hitbox.x = this.state.position.x;
    this.state.hitbox.y = this.state.position.y;

    // Clamp position to canvas bounds
    this.state.position.x = Math.max(0, Math.min(1220, this.state.position.x));
    this.state.position.y = Math.max(0, Math.min(this.groundLevel, this.state.position.y));

    // Decay horizontal velocity
    this.state.velocity.x *= 0.9;
  }

  move(direction: 'left' | 'right' | 'up' | 'down') {
    if (this.state.isAttacking) return; // Can't move while attacking

    switch (direction) {
      case 'left':
        this.state.velocity.x = -this.MOVE_SPEED;
        this.state.facing = 'left';
        if (!this.state.isJumping) {
          this.state.currentAnimation = 'walk';
        }
        break;
      case 'right':
        this.state.velocity.x = this.MOVE_SPEED;
        this.state.facing = 'right';
        if (!this.state.isJumping) {
          this.state.currentAnimation = 'walk';
        }
        break;
    }
  }

  jump() {
    if (!this.state.isJumping && this.state.position.y >= this.groundLevel) {
      this.state.velocity.y = this.JUMP_FORCE;
      this.state.isJumping = true;
      this.state.currentAnimation = 'jump';
    }
  }

  punch() {
    if (!this.state.isAttacking && !this.state.isJumping) {
      this.state.isAttacking = true;
      this.state.currentAnimation = 'punch';
    }
  }

  kick() {
    if (!this.state.isAttacking && !this.state.isJumping) {
      this.state.isAttacking = true;
      this.state.currentAnimation = 'kick';
    }
  }

  block(isBlocking: boolean) {
    if (!this.state.isAttacking) {
      this.state.isBlocking = isBlocking;
      this.state.currentAnimation = isBlocking ? 'block' : 'idle';
    }
  }

  takeDamage(amount: number) {
    if (this.state.isBlocking) {
      amount *= 0.5; // Reduce damage when blocking
    }

    this.state.health = Math.max(0, this.state.health - amount);
    this.state.currentAnimation = 'hit';

    if (this.state.health === 0) {
      this.state.currentAnimation = 'ko';
    }
  }

  resetAttack() {
    this.state.isAttacking = false;
    this.state.currentAnimation = 'idle';
  }

  render(ctx: CanvasRenderingContext2D) {
    // Draw player as a circle for now (can be replaced with sprites)
    ctx.save();

    // Draw body
    ctx.fillStyle = this.state.color;
    ctx.beginPath();
    ctx.arc(
      this.state.position.x + 30,
      this.state.position.y + 60,
      40,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Draw facing direction indicator
    ctx.fillStyle = '#000000';
    const facingX = this.state.facing === 'right' ? 20 : -20;
    ctx.beginPath();
    ctx.arc(
      this.state.position.x + 30 + facingX,
      this.state.position.y + 60,
      10,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Draw animation state indicator
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(
      this.state.currentAnimation,
      this.state.position.x + 30,
      this.state.position.y - 10
    );

    // Draw username
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 14px Arial';
    ctx.fillText(
      this.state.username,
      this.state.position.x + 30,
      this.state.position.y - 25
    );

    // Draw health bar
    this.renderHealthBar(ctx);

    // Draw hitbox (debug)
    if (import.meta.env.DEV) {
      ctx.strokeStyle = 'rgba(255, 0, 0, 0.3)';
      ctx.strokeRect(
        this.state.hitbox.x,
        this.state.hitbox.y,
        this.state.hitbox.width,
        this.state.hitbox.height
      );
    }

    ctx.restore();
  }

  private renderHealthBar(ctx: CanvasRenderingContext2D) {
    const barWidth = this.state.hitbox.width;
    const barHeight = 5;
    const barX = this.state.position.x;
    const barY = this.state.position.y - 40;

    // Background (red)
    ctx.fillStyle = '#FF0000';
    ctx.fillRect(barX, barY, barWidth, barHeight);

    // Foreground (green)
    const healthPercent = this.state.health / this.state.maxHealth;
    ctx.fillStyle = healthPercent > 0.3 ? '#00FF00' : '#FFFF00';
    ctx.fillRect(barX, barY, barWidth * healthPercent, barHeight);

    // Border
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barWidth, barHeight);
  }

  // Update state from server
  updateFromServer(serverState: Partial<PlayerState>) {
    Object.assign(this.state, serverState);
  }

  getAttackHitbox(): Rectangle | null {
    if (!this.state.isAttacking) return null;

    const range = this.state.currentAnimation === 'kick' ? 80 : 60;
    const offsetX = this.state.facing === 'right' ? this.state.hitbox.width : -range;

    return {
      x: this.state.position.x + offsetX,
      y: this.state.position.y + 20,
      width: range,
      height: 80,
    };
  }
}
