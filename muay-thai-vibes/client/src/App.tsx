import React from 'react';
import { useGameStore } from './store/gameStore';
import { Login } from './components/Login';
import { Lobby } from './components/Lobby';
import { GameCanvas } from './components/GameCanvas';

function App() {
  const { gameStatus, winner, player1Score, player2Score } = useGameStore();

  // Render based on game status
  const renderScreen = () => {
    switch (gameStatus) {
      case 'login':
        return <Login />;

      case 'lobby':
      case 'ready':
        return <Lobby />;

      case 'playing':
        return <GameCanvas />;

      case 'roundTransition':
        return (
          <div style={styles.transitionContainer}>
            <GameCanvas />
            <div style={styles.transitionOverlay}>
              <div style={styles.transitionBox}>
                <h1 style={styles.transitionTitle}>Round Complete!</h1>
                <div style={styles.scoreDisplay}>
                  <div style={styles.scoreItem}>
                    Player 1: {player1Score} rounds
                  </div>
                  <div style={styles.scoreItem}>
                    Player 2: {player2Score} rounds
                  </div>
                </div>
                <p style={styles.transitionText}>Next round starting soon...</p>
              </div>
            </div>
          </div>
        );

      case 'finished':
        return (
          <div style={styles.finishedContainer}>
            <div style={styles.finishedBox}>
              <h1 style={styles.finishedTitle}>Match Complete!</h1>
              <div style={styles.winnerAnnouncement}>
                {winner && (
                  <>
                    <div style={styles.winnerText}>Winner:</div>
                    <div style={styles.winnerName}>{winner}</div>
                  </>
                )}
              </div>
              <div style={styles.finalScore}>
                <div style={styles.finalScoreItem}>
                  Player 1: {player1Score} rounds
                </div>
                <div style={styles.finalScoreItem}>
                  Player 2: {player2Score} rounds
                </div>
              </div>
              <button
                onClick={() => {
                  useGameStore.getState().reset();
                  window.location.reload();
                }}
                style={styles.playAgainButton}
              >
                Back to Lobby
              </button>
            </div>
          </div>
        );

      default:
        return <Login />;
    }
  };

  return <div style={styles.app}>{renderScreen()}</div>;
}

const styles: Record<string, React.CSSProperties> = {
  app: {
    width: '100%',
    height: '100vh',
    margin: 0,
    padding: 0,
    overflow: 'hidden',
  },
  transitionContainer: {
    position: 'relative',
    width: '100%',
    height: '100vh',
  },
  transitionOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  transitionBox: {
    backgroundColor: 'white',
    padding: '50px',
    borderRadius: '20px',
    textAlign: 'center',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
  },
  transitionTitle: {
    fontSize: '48px',
    fontWeight: 'bold',
    color: '#333',
    marginBottom: '30px',
  },
  scoreDisplay: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
    marginBottom: '30px',
  },
  scoreItem: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#555',
  },
  transitionText: {
    fontSize: '20px',
    color: '#666',
  },
  finishedContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  },
  finishedBox: {
    backgroundColor: 'white',
    padding: '60px',
    borderRadius: '30px',
    textAlign: 'center',
    boxShadow: '0 30px 80px rgba(0, 0, 0, 0.4)',
    maxWidth: '600px',
  },
  finishedTitle: {
    fontSize: '56px',
    fontWeight: 'bold',
    color: '#333',
    marginBottom: '30px',
  },
  winnerAnnouncement: {
    marginBottom: '40px',
  },
  winnerText: {
    fontSize: '24px',
    color: '#666',
    marginBottom: '10px',
  },
  winnerName: {
    fontSize: '48px',
    fontWeight: 'bold',
    color: '#FFD700',
    textShadow: '2px 2px 4px rgba(0, 0, 0, 0.2)',
  },
  finalScore: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
    marginBottom: '40px',
    padding: '20px',
    backgroundColor: '#f8f9fa',
    borderRadius: '15px',
  },
  finalScoreItem: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#555',
  },
  playAgainButton: {
    padding: '20px 50px',
    fontSize: '24px',
    fontWeight: 'bold',
    backgroundColor: '#667eea',
    color: 'white',
    border: 'none',
    borderRadius: '15px',
    cursor: 'pointer',
    transition: 'all 0.3s',
    boxShadow: '0 6px 20px rgba(102, 126, 234, 0.4)',
  },
};

export default App;
