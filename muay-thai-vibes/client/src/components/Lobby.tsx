import React, { useEffect, useState } from 'react';
import { gameSocket } from '../socket/gameSocket';
import { useGameStore } from '../store/gameStore';

export const Lobby: React.FC = () => {
  const [isSearching, setIsSearching] = useState(false);
  const [matchFound, setMatchFound] = useState(false);
  const { currentUserId, currentUsername, roomId, gameStatus } = useGameStore();

  useEffect(() => {
    // Check if game status changed to ready or playing
    if (gameStatus === 'ready' || gameStatus === 'playing') {
      setMatchFound(true);
    }
  }, [gameStatus]);

  const handleFindMatch = () => {
    if (!currentUserId || !currentUsername) {
      alert('User information missing. Please refresh and login again.');
      return;
    }

    setIsSearching(true);
    gameSocket.joinLobby(currentUserId, currentUsername);
  };

  const handleCancelSearch = () => {
    if (currentUserId) {
      gameSocket.leaveLobby(currentUserId);
    }
    setIsSearching(false);
  };

  const handleReady = () => {
    if (roomId && currentUserId) {
      gameSocket.setReady(roomId, currentUserId);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.lobbyBox}>
        <h1 style={styles.title}>Matchmaking Lobby</h1>

        <div style={styles.userInfo}>
          <p style={styles.username}>Welcome, {currentUsername}!</p>
        </div>

        {!isSearching && !matchFound && (
          <div style={styles.content}>
            <p style={styles.description}>
              Ready to prove yourself in the arena? Find an opponent and show your Muay Thai skills!
            </p>
            <button onClick={handleFindMatch} style={styles.findMatchButton}>
              Find Match
            </button>
          </div>
        )}

        {isSearching && !matchFound && (
          <div style={styles.content}>
            <div style={styles.searchingAnimation}>
              <div style={styles.spinner}></div>
              <p style={styles.searchingText}>Searching for opponent...</p>
            </div>
            <button onClick={handleCancelSearch} style={styles.cancelButton}>
              Cancel Search
            </button>
          </div>
        )}

        {matchFound && (
          <div style={styles.content}>
            <div style={styles.matchFoundBox}>
              <h2 style={styles.matchFoundTitle}>Match Found!</h2>
              <p style={styles.matchFoundText}>Preparing to enter the arena...</p>
              {roomId && (
                <div style={styles.roomInfo}>
                  <p>Room ID: {roomId}</p>
                  <button onClick={handleReady} style={styles.readyButton}>
                    I'm Ready!
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        <div style={styles.stats}>
          <div style={styles.statItem}>
            <div style={styles.statValue}>Best of 3</div>
            <div style={styles.statLabel}>Rounds</div>
          </div>
          <div style={styles.statItem}>
            <div style={styles.statValue}>3:00</div>
            <div style={styles.statLabel}>Per Round</div>
          </div>
          <div style={styles.statItem}>
            <div style={styles.statValue}>1v1</div>
            <div style={styles.statLabel}>Players</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    padding: '20px',
  },
  lobbyBox: {
    backgroundColor: 'white',
    borderRadius: '20px',
    padding: '40px',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
    maxWidth: '600px',
    width: '100%',
  },
  title: {
    fontSize: '42px',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: '20px',
    color: '#333',
  },
  userInfo: {
    textAlign: 'center',
    marginBottom: '30px',
    padding: '15px',
    backgroundColor: '#f8f9fa',
    borderRadius: '10px',
  },
  username: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#f5576c',
    margin: 0,
  },
  content: {
    minHeight: '200px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '20px',
  },
  description: {
    fontSize: '18px',
    textAlign: 'center',
    color: '#666',
    marginBottom: '20px',
  },
  findMatchButton: {
    padding: '20px 40px',
    fontSize: '24px',
    fontWeight: 'bold',
    backgroundColor: '#f5576c',
    color: 'white',
    border: 'none',
    borderRadius: '15px',
    cursor: 'pointer',
    transition: 'all 0.3s',
    boxShadow: '0 6px 20px rgba(245, 87, 108, 0.4)',
  },
  searchingAnimation: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '20px',
  },
  spinner: {
    width: '60px',
    height: '60px',
    border: '6px solid #f3f3f3',
    borderTop: '6px solid #f5576c',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  searchingText: {
    fontSize: '20px',
    color: '#666',
    fontWeight: 'bold',
  },
  cancelButton: {
    padding: '12px 30px',
    fontSize: '16px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'all 0.3s',
  },
  matchFoundBox: {
    padding: '30px',
    backgroundColor: '#d4edda',
    borderRadius: '15px',
    border: '2px solid #28a745',
    textAlign: 'center',
  },
  matchFoundTitle: {
    fontSize: '32px',
    color: '#28a745',
    marginBottom: '10px',
    fontWeight: 'bold',
  },
  matchFoundText: {
    fontSize: '18px',
    color: '#155724',
    marginBottom: '20px',
  },
  roomInfo: {
    marginTop: '20px',
  },
  readyButton: {
    marginTop: '15px',
    padding: '15px 40px',
    fontSize: '20px',
    fontWeight: 'bold',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'all 0.3s',
  },
  stats: {
    display: 'flex',
    justifyContent: 'space-around',
    marginTop: '40px',
    padding: '20px',
    backgroundColor: '#f8f9fa',
    borderRadius: '10px',
  },
  statItem: {
    textAlign: 'center',
  },
  statValue: {
    fontSize: '28px',
    fontWeight: 'bold',
    color: '#f5576c',
  },
  statLabel: {
    fontSize: '14px',
    color: '#666',
    marginTop: '5px',
  },
};
