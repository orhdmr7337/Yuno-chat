-- WebRTC Signaling Table
-- Migration: 20231113000006_webrtc_signals.sql
-- Created: 2025-11-13
-- Description: WebRTC signaling data storage

-- WebRTC signals table for peer-to-peer communication
CREATE TABLE webrtc_signals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  signal_type VARCHAR(20) NOT NULL CHECK (signal_type IN ('offer', 'answer', 'ice-candidate')),
  signal_data JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_webrtc_signals_session ON webrtc_signals(session_id, created_at);
CREATE INDEX idx_webrtc_signals_user ON webrtc_signals(user_id, created_at);
CREATE INDEX idx_webrtc_signals_type ON webrtc_signals(signal_type, session_id);

-- Enable RLS
ALTER TABLE webrtc_signals ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can manage signals for their sessions" ON webrtc_signals
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM sessions 
      WHERE sessions.id = webrtc_signals.session_id 
      AND (sessions.participant_1 = auth.uid() OR sessions.participant_2 = auth.uid())
    )
  );

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE webrtc_signals;

-- Comments
COMMENT ON TABLE webrtc_signals IS 'WebRTC signaling data for peer-to-peer connections';
COMMENT ON COLUMN webrtc_signals.signal_type IS 'Type of WebRTC signal: offer, answer, or ice-candidate';
COMMENT ON COLUMN webrtc_signals.signal_data IS 'WebRTC signal payload (SDP or ICE candidate)';
