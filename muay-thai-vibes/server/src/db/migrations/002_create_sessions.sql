-- Migration: Create sessions table
-- Description: Tracks active and historical user sessions for connection management

CREATE TABLE IF NOT EXISTS sessions (
    session_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    connected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    disconnected_at TIMESTAMP,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'disconnected', 'timeout'))
);

-- Indexes for faster session queries
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_status ON sessions(status);
CREATE INDEX IF NOT EXISTS idx_sessions_connected_at ON sessions(connected_at);

-- Add comments to table
COMMENT ON TABLE sessions IS 'User connection sessions for tracking online status';
COMMENT ON COLUMN sessions.session_id IS 'Unique session identifier (UUID)';
COMMENT ON COLUMN sessions.user_id IS 'Foreign key to users table';
COMMENT ON COLUMN sessions.connected_at IS 'Timestamp when user connected';
COMMENT ON COLUMN sessions.disconnected_at IS 'Timestamp when user disconnected (NULL if still connected)';
COMMENT ON COLUMN sessions.status IS 'Session status: active, disconnected, or timeout';
