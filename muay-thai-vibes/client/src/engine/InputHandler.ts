import { gameSocket } from '../socket/gameSocket';

interface InputBuffer {
  action: string;
  timestamp: number;
}

export class InputHandler {
  private keys: Map<string, boolean> = new Map();
  private playerId: string;
  private inputBuffer: InputBuffer[] = [];
  private readonly BUFFER_SIZE = 5;
  private readonly BUFFER_TIMEOUT = 100; // ms

  constructor(playerId: string) {
    this.playerId = playerId;
    this.setupListeners();
  }

  private setupListeners() {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    // Prevent default for game keys
    if (['w', 'a', 's', 'd', 'j', 'k', 'l', ' '].includes(e.key.toLowerCase())) {
      e.preventDefault();
    }

    const key = e.key.toLowerCase();

    // Ignore if key is already pressed (prevent key repeat)
    if (this.keys.get(key)) return;

    this.keys.set(key, true);

    // Handle actions
    this.processKeyDown(key);
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    this.keys.set(key, false);

    // Handle key release events
    this.processKeyUp(key);
  };

  private processKeyDown(key: string) {
    // Movement keys - WASD
    if (key === 'a') {
      this.emitAction('move', 'left');
    } else if (key === 'd') {
      this.emitAction('move', 'right');
    } else if (key === 'w') {
      this.emitAction('move', 'up');
    } else if (key === 's') {
      this.emitAction('move', 'down');
    }
    // Attack keys
    else if (key === 'j') {
      this.bufferAction('punch');
      this.emitAction('punch');
    } else if (key === 'k') {
      this.bufferAction('kick');
      this.emitAction('kick');
    }
    // Block key
    else if (key === 'l') {
      this.emitAction('block');
    }
    // Jump key
    else if (key === ' ') {
      this.emitAction('jump');
    }
  }

  private processKeyUp(key: string) {
    // Handle block release
    if (key === 'l') {
      this.emitAction('block', undefined, false);
    }
  }

  private emitAction(
    type: 'punch' | 'kick' | 'block' | 'jump' | 'move',
    direction?: 'up' | 'down' | 'left' | 'right',
    _active: boolean = true
  ) {
    gameSocket.emitAction({
      type,
      playerId: this.playerId,
      direction,
    });
  }

  private bufferAction(action: string) {
    // Add to input buffer
    this.inputBuffer.push({
      action,
      timestamp: Date.now(),
    });

    // Keep buffer size limited
    if (this.inputBuffer.length > this.BUFFER_SIZE) {
      this.inputBuffer.shift();
    }

    // Clean old buffered inputs
    this.cleanBuffer();
  }

  private cleanBuffer() {
    const now = Date.now();
    this.inputBuffer = this.inputBuffer.filter(
      (input) => now - input.timestamp < this.BUFFER_TIMEOUT
    );
  }

  getBufferedActions(): string[] {
    this.cleanBuffer();
    return this.inputBuffer.map((input) => input.action);
  }

  isKeyPressed(key: string): boolean {
    return this.keys.get(key.toLowerCase()) || false;
  }

  getActiveMovementKeys(): string[] {
    const movements: string[] = [];
    if (this.keys.get('w')) movements.push('up');
    if (this.keys.get('s')) movements.push('down');
    if (this.keys.get('a')) movements.push('left');
    if (this.keys.get('d')) movements.push('right');
    return movements;
  }

  cleanup() {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    this.keys.clear();
    this.inputBuffer = [];
  }

  // Reset input state (useful for round transitions)
  reset() {
    this.keys.clear();
    this.inputBuffer = [];
  }
}
