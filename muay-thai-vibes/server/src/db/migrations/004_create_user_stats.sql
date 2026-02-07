-- Migration: Create user_stats table
-- Description: Stores aggregated statistics for each user's performance

CREATE TABLE IF NOT EXISTS user_stats (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    wins INTEGER DEFAULT 0 CHECK (wins >= 0),
    losses INTEGER DEFAULT 0 CHECK (losses >= 0),
    total_punches INTEGER DEFAULT 0 CHECK (total_punches >= 0),
    total_kicks INTEGER DEFAULT 0 CHECK (total_kicks >= 0),
    total_damage_dealt INTEGER DEFAULT 0 CHECK (total_damage_dealt >= 0),
    total_damage_taken INTEGER DEFAULT 0 CHECK (total_damage_taken >= 0),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for leaderboard queries
CREATE INDEX IF NOT EXISTS idx_user_stats_wins ON user_stats(wins DESC);
CREATE INDEX IF NOT EXISTS idx_user_stats_losses ON user_stats(losses);
CREATE INDEX IF NOT EXISTS idx_user_stats_total_damage_dealt ON user_stats(total_damage_dealt DESC);

-- Trigger function to auto-create stats for new users
CREATE OR REPLACE FUNCTION create_user_stats()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO user_stats (user_id)
    VALUES (NEW.id)
    ON CONFLICT (user_id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to execute the function after user creation
DROP TRIGGER IF EXISTS trigger_create_user_stats ON users;
CREATE TRIGGER trigger_create_user_stats
    AFTER INSERT ON users
    FOR EACH ROW
    EXECUTE FUNCTION create_user_stats();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_user_stats_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update timestamp on stats changes
DROP TRIGGER IF EXISTS trigger_update_user_stats_timestamp ON user_stats;
CREATE TRIGGER trigger_update_user_stats_timestamp
    BEFORE UPDATE ON user_stats
    FOR EACH ROW
    EXECUTE FUNCTION update_user_stats_timestamp();

-- Add comments to table
COMMENT ON TABLE user_stats IS 'Aggregated performance statistics for each user';
COMMENT ON COLUMN user_stats.user_id IS 'Primary key and foreign key to users table';
COMMENT ON COLUMN user_stats.wins IS 'Total number of matches won';
COMMENT ON COLUMN user_stats.losses IS 'Total number of matches lost';
COMMENT ON COLUMN user_stats.total_punches IS 'Total number of punches thrown';
COMMENT ON COLUMN user_stats.total_kicks IS 'Total number of kicks thrown';
COMMENT ON COLUMN user_stats.total_damage_dealt IS 'Total damage dealt to opponents';
COMMENT ON COLUMN user_stats.total_damage_taken IS 'Total damage received from opponents';
COMMENT ON COLUMN user_stats.updated_at IS 'Last time stats were updated';
