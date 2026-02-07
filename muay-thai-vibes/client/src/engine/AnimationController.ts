import { Player } from './Player';
import { AnimationState } from '../types/game';

interface Animation {
  name: AnimationState;
  duration: number; // in milliseconds
  loop: boolean;
}

const ANIMATIONS: Record<AnimationState, Animation> = {
  idle: { name: 'idle', duration: 1000, loop: true },
  walk: { name: 'walk', duration: 600, loop: true },
  punch: { name: 'punch', duration: 300, loop: false },
  kick: { name: 'kick', duration: 400, loop: false },
  hit: { name: 'hit', duration: 200, loop: false },
  block: { name: 'block', duration: 500, loop: true },
  jump: { name: 'jump', duration: 500, loop: false },
  ko: { name: 'ko', duration: 1000, loop: false },
};

export class AnimationController {
  private player: Player;
  private currentAnimation: Animation;
  private elapsedTime: number = 0;
  private animationComplete: boolean = false;

  constructor(player: Player) {
    this.player = player;
    this.currentAnimation = ANIMATIONS.idle;
  }

  update(deltaTime: number) {
    this.elapsedTime += deltaTime;

    // Check if animation should complete
    if (!this.currentAnimation.loop && this.elapsedTime >= this.currentAnimation.duration) {
      this.animationComplete = true;
      this.handleAnimationComplete();
    }

    // Handle animation loops
    if (this.currentAnimation.loop && this.elapsedTime >= this.currentAnimation.duration) {
      this.elapsedTime = 0;
    }

    // Update animation state based on player state
    this.updateAnimationState();
  }

  private updateAnimationState() {
    const currentState = this.player.state.currentAnimation;
    const newAnimation = ANIMATIONS[currentState];

    // Only change animation if it's different
    if (newAnimation.name !== this.currentAnimation.name) {
      this.changeAnimation(newAnimation);
    }
  }

  private changeAnimation(animation: Animation) {
    this.currentAnimation = animation;
    this.elapsedTime = 0;
    this.animationComplete = false;
  }

  private handleAnimationComplete() {
    const currentName = this.currentAnimation.name;

    switch (currentName) {
      case 'punch':
      case 'kick':
        this.player.resetAttack();
        this.player.state.currentAnimation = 'idle';
        break;

      case 'hit':
        if (this.player.state.health > 0) {
          this.player.state.currentAnimation = 'idle';
        } else {
          this.player.state.currentAnimation = 'ko';
        }
        break;

      case 'jump':
        // Jump animation completes but player might still be in air
        if (!this.player.state.isJumping) {
          this.player.state.currentAnimation = 'idle';
        }
        break;

      case 'ko':
        // Stay in KO state
        break;

      default:
        break;
    }
  }

  getAnimationProgress(): number {
    return Math.min(this.elapsedTime / this.currentAnimation.duration, 1);
  }

  getCurrentFrame(): number {
    // Placeholder for sprite frame calculation
    // In a full implementation, this would calculate which sprite frame to show
    const totalFrames = 4; // Example: 4 frames per animation
    const progress = this.getAnimationProgress();
    return Math.floor(progress * totalFrames) % totalFrames;
  }

  isAnimationComplete(): boolean {
    return this.animationComplete;
  }

  getAnimationName(): AnimationState {
    return this.currentAnimation.name;
  }

  getAnimationDuration(): number {
    return this.currentAnimation.duration;
  }

  // Force a specific animation
  forceAnimation(animationName: AnimationState) {
    const animation = ANIMATIONS[animationName];
    if (animation) {
      this.changeAnimation(animation);
      this.player.state.currentAnimation = animationName;
    }
  }

  // Reset to idle
  reset() {
    this.changeAnimation(ANIMATIONS.idle);
    this.player.state.currentAnimation = 'idle';
  }
}
