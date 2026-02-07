import { PlayerState, HitResult } from '../types/game';

export function validateHit(
  attacker: PlayerState,
  defender: PlayerState,
  attackType: 'punch' | 'kick'
): HitResult {
  // Define attack ranges
  const range = attackType === 'punch' ? 80 : 120;
  const hitboxWidth = 60;
  const hitboxHeight = 100;

  // Calculate distance between players
  const distanceX = Math.abs(attacker.position.x - defender.position.x);
  const distanceY = Math.abs(attacker.position.y - defender.position.y);

  // Check if defender is in range (both X and Y)
  const inRangeX = distanceX <= range;
  const inRangeY = distanceY <= hitboxHeight / 2;

  // If defender is blocking, reduce damage or miss
  const isBlocking = defender.isBlocking;

  // Calculate if hit is successful
  const success = inRangeX && inRangeY && !isBlocking;

  // Determine critical hit (10% chance)
  const isCritical = Math.random() < 0.1;

  // Calculate base damage
  let damage = 0;
  if (success) {
    const baseDamage = attackType === 'punch' ? 10 : 20;
    damage = baseDamage * (isCritical ? 1.5 : 1);
  } else if (inRangeX && inRangeY && isBlocking) {
    // Reduced damage when blocking
    const baseDamage = attackType === 'punch' ? 10 : 20;
    damage = baseDamage * 0.3; // 30% damage when blocking
  }

  return {
    success,
    damage: Math.floor(damage),
    distance: distanceX,
    isCritical,
  };
}

export function isValidPosition(x: number, y: number): boolean {
  // Arena bounds: 1280x720 game area
  const ARENA_WIDTH = 1280;
  const ARENA_HEIGHT = 720;
  const PADDING = 50;

  return (
    x >= PADDING &&
    x <= ARENA_WIDTH - PADDING &&
    y >= PADDING &&
    y <= ARENA_HEIGHT - PADDING
  );
}

export function clampPosition(x: number, y: number): { x: number; y: number } {
  const ARENA_WIDTH = 1280;
  const ARENA_HEIGHT = 720;
  const PADDING = 50;

  return {
    x: Math.max(PADDING, Math.min(ARENA_WIDTH - PADDING, x)),
    y: Math.max(PADDING, Math.min(ARENA_HEIGHT - PADDING, y)),
  };
}
