-- Migration: Create matches table
-- Description: Stores match history and results for all completed games

CREATE TABLE IF NOT EXISTS matches (
    match_id SERIAL PRIMARY KEY,
    player1_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    player2_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    winner_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    rounds_data JSONB NOT NULL DEFAULT '[]',
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMP,
    CONSTRAINT different_players CHECK (player1_id != player2_id),
    CONSTRAINT valid_winner CHECK (winner_id IS NULL OR winner_id IN (player1_id, player2_id))
);

-- Indexes for faster match queries
CREATE INDEX IF NOT EXISTS idx_matches_player1 ON matches(player1_id);
CREATE INDEX IF NOT EXISTS idx_matches_player2 ON matches(player2_id);
CREATE INDEX IF NOT EXISTS idx_matches_winner ON matches(winner_id);
CREATE INDEX IF NOT EXISTS idx_matches_started_at ON matches(started_at DESC);
CREATE INDEX IF NOT EXISTS idx_matches_ended_at ON matches(ended_at DESC);

-- GIN index for JSONB queries on rounds_data
CREATE INDEX IF NOT EXISTS idx_matches_rounds_data ON matches USING GIN (rounds_data);

-- Add comments to table
COMMENT ON TABLE matches IS 'Match history and results for completed games';
COMMENT ON COLUMN matches.match_id IS 'Primary key for match identification';
COMMENT ON COLUMN matches.player1_id IS 'First player (foreign key to users)';
COMMENT ON COLUMN matches.player2_id IS 'Second player (foreign key to users)';
COMMENT ON COLUMN matches.winner_id IS 'Winner of the match (NULL if draw or forfeit)';
COMMENT ON COLUMN matches.rounds_data IS 'JSONB array of round results: [{ round: 1, winner: "player1", endReason: "knockout", damage: {...} }]';
COMMENT ON COLUMN matches.started_at IS 'Timestamp when match started';
COMMENT ON COLUMN matches.ended_at IS 'Timestamp when match ended (NULL if in progress)';
