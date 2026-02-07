import React, { useState } from 'react';
import { gameSocket } from '../socket/gameSocket';
import { useGameStore } from '../store/gameStore';

export const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const { setUsername: setStoreUsername, setUserId, setGameStatus } = useGameStore();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim()) {
      alert('Please enter a username');
      return;
    }

    if (username.length < 3) {
      alert('Username must be at least 3 characters');
      return;
    }

    setIsConnecting(true);

    // Generate user ID
    const userId = `user_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    try {
      // Connect to socket
      gameSocket.connect(userId, username);

      // Update store
      setStoreUsername(username);
      setUserId(userId);

      // Wait a bit for connection then move to lobby
      setTimeout(() => {
        if (gameSocket.isConnected()) {
          setGameStatus('lobby');
        } else {
          alert('Failed to connect to server. Please try again.');
          setIsConnecting(false);
        }
      }, 1000);
    } catch (error) {
      console.error('Login error:', error);
      alert('Failed to connect to server. Please try again.');
      setIsConnecting(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.loginBox}>
        <h1 style={styles.title}>Muay Thai Vibes</h1>
        <p style={styles.subtitle}>Enter the arena and show your fighting spirit!</p>

        <form onSubmit={handleLogin} style={styles.form}>
          <input
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={styles.input}
            disabled={isConnecting}
            maxLength={20}
            autoFocus
          />

          <button
            type="submit"
            style={{
              ...styles.button,
              ...(isConnecting ? styles.buttonDisabled : {}),
            }}
            disabled={isConnecting}
          >
            {isConnecting ? 'Connecting...' : 'Enter Arena'}
          </button>
        </form>

        <div style={styles.controls}>
          <h3 style={styles.controlsTitle}>Controls:</h3>
          <div style={styles.controlsList}>
            <div style={styles.controlItem}>
              <strong>WASD:</strong> Move
            </div>
            <div style={styles.controlItem}>
              <strong>J:</strong> Punch
            </div>
            <div style={styles.controlItem}>
              <strong>K:</strong> Kick
            </div>
            <div style={styles.controlItem}>
              <strong>L:</strong> Block
            </div>
            <div style={styles.controlItem}>
              <strong>Space:</strong> Jump
            </div>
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
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '20px',
  },
  loginBox: {
    backgroundColor: 'white',
    borderRadius: '20px',
    padding: '40px',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
    maxWidth: '500px',
    width: '100%',
  },
  title: {
    fontSize: '48px',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: '10px',
    color: '#333',
    textShadow: '2px 2px 4px rgba(0, 0, 0, 0.1)',
  },
  subtitle: {
    fontSize: '18px',
    textAlign: 'center',
    color: '#666',
    marginBottom: '30px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  input: {
    padding: '15px 20px',
    fontSize: '18px',
    border: '2px solid #ddd',
    borderRadius: '10px',
    outline: 'none',
    transition: 'border-color 0.3s',
  },
  button: {
    padding: '15px 30px',
    fontSize: '20px',
    fontWeight: 'bold',
    backgroundColor: '#667eea',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'all 0.3s',
    boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
    cursor: 'not-allowed',
    boxShadow: 'none',
  },
  controls: {
    marginTop: '30px',
    padding: '20px',
    backgroundColor: '#f8f9fa',
    borderRadius: '10px',
  },
  controlsTitle: {
    fontSize: '20px',
    fontWeight: 'bold',
    marginBottom: '15px',
    color: '#333',
  },
  controlsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  controlItem: {
    fontSize: '16px',
    color: '#555',
  },
};
