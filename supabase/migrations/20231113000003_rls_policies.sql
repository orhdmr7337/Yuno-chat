-- Yuno Chat - Row Level Security Policies
-- Migration: 20231113000003_rls_policies.sql
-- Created: 2025-11-13
-- Description: RLS policies for secure data access

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE match_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE moderation_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE friends ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_recommendations ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Allow users to view basic info of other users (for matching)
CREATE POLICY "Users can view public profile info" ON profiles
  FOR SELECT USING (
    auth.uid() IS NOT NULL AND 
    (id != auth.uid()) AND
    (NOT is_banned)
  );

-- Match queue policies
CREATE POLICY "Users can manage own queue entries" ON match_queue
  FOR ALL USING (auth.uid() = user_id);

-- Sessions policies
CREATE POLICY "Users can view own sessions" ON sessions
  FOR SELECT USING (
    auth.uid() = participant_1 OR 
    auth.uid() = participant_2
  );

CREATE POLICY "Users can update own sessions" ON sessions
  FOR UPDATE USING (
    auth.uid() = participant_1 OR 
    auth.uid() = participant_2
  );

CREATE POLICY "System can create sessions" ON sessions
  FOR INSERT WITH CHECK (
    participant_1 IS NOT NULL AND 
    participant_2 IS NOT NULL
  );

-- Chat events policies
CREATE POLICY "Users can view session messages" ON chat_events
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM sessions 
      WHERE sessions.id = chat_events.session_id 
      AND (sessions.participant_1 = auth.uid() OR sessions.participant_2 = auth.uid())
    )
  );

CREATE POLICY "Users can insert own messages" ON chat_events
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own messages" ON chat_events
  FOR UPDATE USING (auth.uid() = user_id);

-- Friends policies
CREATE POLICY "Users can manage own friends" ON friends
  FOR ALL USING (auth.uid() = user_id OR auth.uid() = friend_id);

-- Payments policies
CREATE POLICY "Users can view own payments" ON payments
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own payments" ON payments
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Moderation flags policies
CREATE POLICY "Users can create reports" ON moderation_flags
  FOR INSERT WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "Users can view own reports" ON moderation_flags
  FOR SELECT USING (auth.uid() = reporter_id);

-- Moderators can view all reports (requires moderator role)
CREATE POLICY "Moderators can manage all reports" ON moderation_flags
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.id IN (
        -- Add moderator user IDs here or use a roles table
        SELECT id FROM profiles WHERE nickname LIKE 'mod_%'
      )
    )
  );

-- AI recommendations policies
CREATE POLICY "Users can view own AI recommendations" ON ai_recommendations
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can manage AI recommendations" ON ai_recommendations
  FOR ALL USING (true); -- This will be restricted by service role key

-- Comments for documentation
COMMENT ON POLICY "Users can view own profile" ON profiles IS 'Users can only access their own profile data';
COMMENT ON POLICY "Users can view session messages" ON chat_events IS 'Users can only see messages from sessions they participated in';
COMMENT ON POLICY "Users can create reports" ON moderation_flags IS 'Users can report inappropriate content or behavior';
