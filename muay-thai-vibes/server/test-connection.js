// Quick test script to verify Socket.io connection
const { io } = require('socket.io-client');

const socket = io('http://localhost:3001', {
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionAttempts: 5,
});

socket.on('connect', () => {
  console.log('✓ Connected to server:', socket.id);

  // Test joining lobby
  console.log('\n→ Joining lobby...');
  socket.emit('joinLobby', {
    userId: 123,
    username: 'TestPlayer',
  });
});

socket.on('roomUpdate', (room) => {
  console.log('✓ Room update received:');
  console.log('  Room ID:', room.id);
  console.log('  Status:', room.status);
  console.log('  Player 1:', room.player1.username);
  console.log('  Player 2:', room.player2 ? room.player2.username : 'Waiting...');
});

socket.on('gameStart', (gameState) => {
  console.log('\n✓ Game started!');
  console.log('  Round:', gameState.round);
  console.log('  Timer:', gameState.timer);
});

socket.on('error', (message) => {
  console.error('✗ Error:', message);
});

socket.on('disconnect', (reason) => {
  console.log('\n✗ Disconnected:', reason);
  process.exit(0);
});

socket.on('connect_error', (error) => {
  console.error('✗ Connection error:', error.message);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\nDisconnecting...');
  socket.disconnect();
  process.exit(0);
});

console.log('Connecting to http://localhost:3001...\n');
