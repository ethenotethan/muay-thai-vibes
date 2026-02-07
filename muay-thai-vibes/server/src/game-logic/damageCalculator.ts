export function calculateDamage(
  attackType: 'punch' | 'kick',
  isCritical: boolean = false,
  isBlocked: boolean = false
): number {
  const baseDamage = {
    punch: 10,
    kick: 20,
  };

  let damage = baseDamage[attackType];

  // Apply critical multiplier
  if (isCritical) {
    damage *= 1.5;
  }

  // Reduce damage if blocked
  if (isBlocked) {
    damage *= 0.3;
  }

  return Math.floor(damage);
}

export function checkKnockout(health: number): boolean {
  return health <= 0;
}

export function calculateRoundScore(
  player1Health: number,
  player2Health: number
): { winner: number; margin: number } {
  if (player1Health > player2Health) {
    return { winner: 1, margin: player1Health - player2Health };
  } else if (player2Health > player1Health) {
    return { winner: 2, margin: player2Health - player1Health };
  } else {
    return { winner: 0, margin: 0 }; // Draw
  }
}

export function determineMatchWinner(roundWinners: number[]): number {
  const player1Wins = roundWinners.filter((w) => w === 1).length;
  const player2Wins = roundWinners.filter((w) => w === 2).length;

  if (player1Wins > player2Wins) return 1;
  if (player2Wins > player1Wins) return 2;
  return 0; // Draw (shouldn't happen in best of 3)
}
