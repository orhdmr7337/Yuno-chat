-- Yuno Chat - Database Indexes
-- Migration: 20231113000002_indexes.sql
-- Created: 2025-11-13
-- Description: Performance indexes for optimal query performance

-- Performance indexes for match_queue
CREATE INDEX idx_match_queue_active ON match_queue(status, created_at) 
  WHERE status = 'waiting';

CREATE INDEX idx_match_queue_flow_type ON match_queue(flow_type, status);

CREATE INDEX idx_match_queue_user ON match_queue(user_id, status);

-- Performance indexes for sessions
CREATE INDEX idx_sessions_participants ON sessions(participant_1, participant_2);

CREATE INDEX idx_sessions_room ON sessions(room_id);

CREATE INDEX idx_sessions_active ON sessions(status, started_at) 
  WHERE status = 'active';

CREATE INDEX idx_sessions_participant_1 ON sessions(participant_1, status);

CREATE INDEX idx_sessions_participant_2 ON sessions(participant_2, status);

-- Performance indexes for chat_events
CREATE INDEX idx_chat_events_session ON chat_events(session_id, created_at);

CREATE INDEX idx_chat_events_user ON chat_events(user_id, created_at);

CREATE INDEX idx_chat_events_moderation ON chat_events(moderation_status) 
  WHERE moderation_status = 'flagged';

-- Performance indexes for moderation_flags
CREATE INDEX idx_moderation_flags_status ON moderation_flags(status, created_at);

CREATE INDEX idx_moderation_flags_severity ON moderation_flags(severity, created_at) 
  WHERE status = 'pending';

CREATE INDEX idx_moderation_flags_reporter ON moderation_flags(reporter_id, created_at);

CREATE INDEX idx_moderation_flags_target ON moderation_flags(target_id, created_at);

-- Performance indexes for friends
CREATE INDEX idx_friends_user ON friends(user_id, status);

CREATE INDEX idx_friends_lookup ON friends(user_id, friend_id);

CREATE INDEX idx_friends_status ON friends(status, created_at);

-- Performance indexes for profiles
CREATE INDEX idx_profiles_nickname ON profiles(nickname);

CREATE INDEX idx_profiles_premium ON profiles(premium_until) 
  WHERE premium_until IS NOT NULL;

CREATE INDEX idx_profiles_location ON profiles(location_country, location_city);

CREATE INDEX idx_profiles_karma ON profiles(karma DESC);

-- Full-text search indexes
CREATE INDEX idx_profiles_interests_gin ON profiles USING gin(interests);

-- Performance indexes for payments
CREATE INDEX idx_payments_user ON payments(user_id, status);

CREATE INDEX idx_payments_stripe_customer ON payments(stripe_customer_id);

CREATE INDEX idx_payments_subscription ON payments(stripe_subscription_id);

CREATE INDEX idx_payments_active ON payments(status, ends_at) 
  WHERE status = 'completed' AND ends_at IS NOT NULL;

-- Performance indexes for ai_recommendations
CREATE INDEX idx_ai_recommendations_user ON ai_recommendations(user_id);

CREATE INDEX idx_ai_recommendations_updated ON ai_recommendations(last_updated);

-- Composite indexes for complex queries
CREATE INDEX idx_match_queue_composite ON match_queue(flow_type, status, created_at) 
  WHERE status = 'waiting';

CREATE INDEX idx_sessions_composite ON sessions(status, flow_type, started_at);

CREATE INDEX idx_chat_events_composite ON chat_events(session_id, event_type, created_at);

-- Comments for documentation
COMMENT ON INDEX idx_match_queue_active IS 'Optimizes active queue lookups';
COMMENT ON INDEX idx_sessions_participants IS 'Optimizes participant-based session queries';
COMMENT ON INDEX idx_chat_events_session IS 'Optimizes chat message retrieval by session';
COMMENT ON INDEX idx_profiles_interests_gin IS 'Enables fast interest-based matching queries';
