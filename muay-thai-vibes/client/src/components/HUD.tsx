import React from 'react';
import { useGameStore } from '../store/gameStore';

export const HUD: React.FC = () => {
  const { player1, player2, round, timer, player1Score, player2Score } = useGameStore();

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getHealthBarColor = (health: number): string => {
    if (health > 60) return '#00ff00';
    if (health > 30) return '#ffff00';
    return '#ff0000';
  };

  return (
    <div style={styles.container}>
      {/* Player 1 Info */}
      <div style={styles.playerSection}>
        <div style={styles.playerName}>
          {player1?.username || 'Player 1'}
        </div>
        <div style={styles.scoreCircles}>
          {[1, 2, 3].map((i) => (
            <div
              key={`p1-round-${i}`}
              style={{
                ...styles.scoreCircle,
                backgroundColor: i <= player1Score ? '#FFD700' : '#ccc',
              }}
            />
          ))}
        </div>
        <div style={styles.healthBarContainer}>
          <div style={styles.healthBarBackground}>
            <div
              style={{
                ...styles.healthBarFill,
                width: `${player1?.health || 0}%`,
                backgroundColor: getHealthBarColor(player1?.health || 0),
              }}
            />
          </div>
          <div style={styles.healthText}>{player1?.health || 0} HP</div>
        </div>
      </div>

      {/* Center Info */}
      <div style={styles.centerSection}>
        <div style={styles.roundInfo}>ROUND {round}</div>
        <div style={styles.timer}>{formatTime(timer)}</div>
        <div style={styles.bestOf}>Best of 3</div>
      </div>

      {/* Player 2 Info */}
      <div style={styles.playerSection}>
        <div style={styles.playerName}>
          {player2?.username || 'Player 2'}
        </div>
        <div style={styles.scoreCircles}>
          {[1, 2, 3].map((i) => (
            <div
              key={`p2-round-${i}`}
              style={{
                ...styles.scoreCircle,
                backgroundColor: i <= player2Score ? '#FFD700' : '#ccc',
              }}
            />
          ))}
        </div>
        <div style={styles.healthBarContainer}>
          <div style={styles.healthBarBackground}>
            <div
              style={{
                ...styles.healthBarFill,
                width: `${player2?.health || 0}%`,
                backgroundColor: getHealthBarColor(player2?.health || 0),
              }}
            />
          </div>
          <div style={styles.healthText}>{player2?.health || 0} HP</div>
        </div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: '20px',
    background: 'rgba(0, 0, 0, 0.7)',
    color: 'white',
    fontFamily: 'Arial, sans-serif',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  playerSection: {
    width: '35%',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  playerName: {
    fontSize: '24px',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    textShadow: '2px 2px 4px rgba(0, 0, 0, 0.8)',
  },
  scoreCircles: {
    display: 'flex',
    gap: '8px',
  },
  scoreCircle: {
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    border: '2px solid white',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.5)',
  },
  healthBarContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
  },
  healthBarBackground: {
    width: '100%',
    height: '30px',
    backgroundColor: '#333',
    borderRadius: '15px',
    overflow: 'hidden',
    border: '2px solid white',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.5)',
  },
  healthBarFill: {
    height: '100%',
    transition: 'width 0.3s ease-in-out, background-color 0.3s ease-in-out',
    boxShadow: 'inset 0 2px 4px rgba(255, 255, 255, 0.3)',
  },
  healthText: {
    fontSize: '16px',
    fontWeight: 'bold',
    textAlign: 'center',
    textShadow: '1px 1px 2px rgba(0, 0, 0, 0.8)',
  },
  centerSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '10px',
  },
  roundInfo: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#FFD700',
    textShadow: '2px 2px 4px rgba(0, 0, 0, 0.8)',
  },
  timer: {
    fontSize: '48px',
    fontWeight: 'bold',
    fontFamily: 'monospace',
    textShadow: '3px 3px 6px rgba(0, 0, 0, 0.8)',
    color: '#FFFFFF',
  },
  bestOf: {
    fontSize: '14px',
    color: '#ccc',
    textShadow: '1px 1px 2px rgba(0, 0, 0, 0.8)',
  },
};
