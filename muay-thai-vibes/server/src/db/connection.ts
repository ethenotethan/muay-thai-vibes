import { Pool } from 'pg';
import * as dotenv from 'dotenv';

dotenv.config();

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://localhost/muay_thai_game',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('connect', () => {
  console.log('Database connection established');
});

pool.on('error', (err) => {
  console.error('Unexpected database error:', err);
  process.exit(-1);
});

export async function initDatabase() {
  try {
    // Test connection
    const result = await pool.query('SELECT NOW()');
    console.log('Database connected successfully at:', result.rows[0].now);

    // Create tables if they don't exist
    await createTables();

    return true;
  } catch (error) {
    console.error('Database initialization error:', error);
    throw error;
  }
}

async function createTables() {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Sessions table
    await client.query(`
      CREATE TABLE IF NOT EXISTS sessions (
        session_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        connected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        disconnected_at TIMESTAMP,
        status VARCHAR(20) DEFAULT 'active'
      )
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id)
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_sessions_status ON sessions(status)
    `);

    // Matches table
    await client.query(`
      CREATE TABLE IF NOT EXISTS matches (
        match_id SERIAL PRIMARY KEY,
        player1_id INTEGER REFERENCES users(id),
        player2_id INTEGER REFERENCES users(id),
        winner_id INTEGER REFERENCES users(id),
        rounds_data JSONB NOT NULL,
        started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        ended_at TIMESTAMP
      )
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_matches_player1 ON matches(player1_id)
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_matches_player2 ON matches(player2_id)
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_matches_winner ON matches(winner_id)
    `);

    // User stats table
    await client.query(`
      CREATE TABLE IF NOT EXISTS user_stats (
        user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        wins INTEGER DEFAULT 0,
        losses INTEGER DEFAULT 0,
        total_punches INTEGER DEFAULT 0,
        total_kicks INTEGER DEFAULT 0,
        total_damage_dealt INTEGER DEFAULT 0,
        total_damage_taken INTEGER DEFAULT 0,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Trigger to auto-create stats for new users
    await client.query(`
      CREATE OR REPLACE FUNCTION create_user_stats()
      RETURNS TRIGGER AS $$
      BEGIN
        INSERT INTO user_stats (user_id) VALUES (NEW.id);
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `);

    await client.query(`
      DROP TRIGGER IF EXISTS trigger_create_user_stats ON users;
    `);

    await client.query(`
      CREATE TRIGGER trigger_create_user_stats
        AFTER INSERT ON users
        FOR EACH ROW
        EXECUTE FUNCTION create_user_stats();
    `);

    await client.query('COMMIT');
    console.log('Database tables created/verified successfully');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error creating tables:', error);
    throw error;
  } finally {
    client.release();
  }
}

export async function closeDatabase() {
  await pool.end();
  console.log('Database connection pool closed');
}
