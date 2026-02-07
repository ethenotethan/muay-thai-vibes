import React, { useRef, useEffect, useState } from 'react';
import { GameEngine } from '../engine/GameEngine';
import { InputHandler } from '../engine/InputHandler';
import { useGameStore } from '../store/gameStore';
import { HUD } from './HUD';

export const GameCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const inputHandlerRef = useRef<InputHandler | null>(null);
  const [isEngineReady, setIsEngineReady] = useState(false);

  const { currentUserId, gameStatus } = useGameStore();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !currentUserId) return;

    // Initialize game engine
    if (!engineRef.current) {
      engineRef.current = new GameEngine(canvas);
      engineRef.current.start();
      setIsEngineReady(true);
      console.log('Game engine initialized and started');
    }

    // Initialize input handler
    if (!inputHandlerRef.current && gameStatus === 'playing') {
      inputHandlerRef.current = new InputHandler(currentUserId);
      console.log('Input handler initialized');
    }

    return () => {
      if (inputHandlerRef.current) {
        inputHandlerRef.current.cleanup();
        inputHandlerRef.current = null;
      }
    };
  }, [currentUserId, gameStatus]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (engineRef.current) {
        engineRef.current.stop();
        engineRef.current = null;
      }
    };
  }, []);

  return (
    <div style={styles.container}>
      <HUD />
      <div style={styles.canvasWrapper}>
        <canvas
          ref={canvasRef}
          width={1280}
          height={720}
          style={styles.canvas}
        />
        {!isEngineReady && (
          <div style={styles.loadingOverlay}>
            <div style={styles.loadingText}>Loading game engine...</div>
          </div>
        )}
      </div>
      <div style={styles.controlsHint}>
        <div style={styles.hintItem}>WASD: Move</div>
        <div style={styles.hintItem}>J: Punch</div>
        <div style={styles.hintItem}>K: Kick</div>
        <div style={styles.hintItem}>L: Block</div>
        <div style={styles.hintItem}>Space: Jump</div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    backgroundColor: '#1a1a1a',
    position: 'relative',
  },
  canvasWrapper: {
    position: 'relative',
    marginTop: '100px', // Space for HUD
  },
  canvas: {
    border: '4px solid #333',
    borderRadius: '8px',
    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.8)',
    display: 'block',
    backgroundColor: '#000',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: '8px',
  },
  loadingText: {
    color: 'white',
    fontSize: '24px',
    fontWeight: 'bold',
  },
  controlsHint: {
    display: 'flex',
    gap: '20px',
    marginTop: '20px',
    padding: '15px 30px',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: '10px',
    color: 'white',
    fontSize: '14px',
    fontFamily: 'monospace',
  },
  hintItem: {
    padding: '5px 10px',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '5px',
  },
};
