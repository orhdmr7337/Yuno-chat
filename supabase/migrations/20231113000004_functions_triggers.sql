-- Yuno Chat - Functions and Triggers
-- Migration: 20231113000004_functions_triggers.sql
-- Created: 2025-11-13
-- Description: Database functions and triggers for automation

-- Updated at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at trigger to profiles table
CREATE TRIGGER update_profiles_updated_at 
  BEFORE UPDATE ON profiles 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Karma update function
CREATE OR REPLACE FUNCTION update_karma_on_rating()
RETURNS TRIGGER AS $$
BEGIN
  -- Update karma when rating is given
  IF NEW.rating_1 IS NOT NULL AND OLD.rating_1 IS NULL THEN
    UPDATE profiles SET karma = karma + (NEW.rating_1 - 3) * 5 
    WHERE id = NEW.participant_2;
  END IF;
  
  IF NEW.rating_2 IS NOT NULL AND OLD.rating_2 IS NULL THEN
    UPDATE profiles SET karma = karma + (NEW.rating_2 - 3) * 5 
    WHERE id = NEW.participant_1;
  END IF;
  
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_karma_trigger
  AFTER UPDATE ON sessions
  FOR EACH ROW EXECUTE FUNCTION update_karma_on_rating();

-- Auto-expire queue entries function
CREATE OR REPLACE FUNCTION expire_old_queue_entries()
RETURNS void AS $$
BEGIN
  UPDATE match_queue 
  SET status = 'expired' 
  WHERE status = 'waiting' 
  AND expires_at < NOW();
END;
$$ language 'plpgsql';

-- Profile creation trigger (when user signs up)
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, nickname)
  VALUES (
    NEW.id, 
    COALESCE(
      NEW.raw_user_meta_data->>'nickname', 
      'User' || substr(NEW.id::text, 1, 8)
    )
  );
  RETURN NEW;
END;
$$ language 'plpgsql' security definer;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Session duration calculation function
CREATE OR REPLACE FUNCTION calculate_session_duration()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.ended_at IS NOT NULL AND OLD.ended_at IS NULL THEN
    NEW.duration_seconds = EXTRACT(EPOCH FROM (NEW.ended_at - NEW.started_at));
  END IF;
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER calculate_session_duration_trigger
  BEFORE UPDATE ON sessions
  FOR EACH ROW EXECUTE FUNCTION calculate_session_duration();

-- Nickname uniqueness function (case-insensitive)
CREATE OR REPLACE FUNCTION check_nickname_uniqueness()
RETURNS TRIGGER AS $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM profiles 
    WHERE LOWER(nickname) = LOWER(NEW.nickname) 
    AND id != NEW.id
  ) THEN
    RAISE EXCEPTION 'Nickname already exists: %', NEW.nickname;
  END IF;
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER check_nickname_uniqueness_trigger
  BEFORE INSERT OR UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION check_nickname_uniqueness();

-- Auto-moderation trigger for chat events
CREATE OR REPLACE FUNCTION auto_moderate_content()
RETURNS TRIGGER AS $$
BEGIN
  -- Simple keyword-based moderation (extend with AI later)
  IF NEW.content IS NOT NULL THEN
    -- Check for obvious inappropriate content
    IF NEW.content ~* '\b(spam|scam|fake|bot)\b' THEN
      NEW.moderation_status = 'flagged';
      NEW.moderation_score = 0.8;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER auto_moderate_content_trigger
  BEFORE INSERT ON chat_events
  FOR EACH ROW EXECUTE FUNCTION auto_moderate_content();

-- Friend request notification function
CREATE OR REPLACE FUNCTION notify_friend_request()
RETURNS TRIGGER AS $$
BEGIN
  -- This would integrate with a notification system
  -- For now, just log the event
  INSERT INTO chat_events (user_id, event_type, content, metadata)
  VALUES (
    NEW.friend_id,
    'friend_request',
    'You have a new friend request',
    jsonb_build_object('from_user_id', NEW.user_id)
  );
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER notify_friend_request_trigger
  AFTER INSERT ON friends
  FOR EACH ROW 
  WHEN (NEW.status = 'pending')
  EXECUTE FUNCTION notify_friend_request();

-- Premium subscription check function
CREATE OR REPLACE FUNCTION check_premium_status(user_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = user_uuid 
    AND premium_until > NOW()
  );
END;
$$ language 'plpgsql' security definer;

-- Update AI recommendations when profile changes
CREATE OR REPLACE FUNCTION update_ai_recommendations()
RETURNS TRIGGER AS $$
BEGIN
  -- Update AI recommendations when interests or other relevant fields change
  IF NEW.interests != OLD.interests OR NEW.mood != OLD.mood THEN
    INSERT INTO ai_recommendations (user_id, interests_vector, last_updated)
    VALUES (NEW.id, NEW.interests, NOW())
    ON CONFLICT (user_id) 
    DO UPDATE SET 
      interests_vector = NEW.interests,
      last_updated = NOW();
  END IF;
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_ai_recommendations_trigger
  AFTER UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_ai_recommendations();

-- Comments for documentation
COMMENT ON FUNCTION update_updated_at_column() IS 'Automatically updates updated_at timestamp';
COMMENT ON FUNCTION update_karma_on_rating() IS 'Updates user karma based on session ratings';
COMMENT ON FUNCTION expire_old_queue_entries() IS 'Expires old queue entries to prevent stale matches';
COMMENT ON FUNCTION handle_new_user() IS 'Creates profile when new user signs up';
COMMENT ON FUNCTION check_premium_status(UUID) IS 'Checks if user has active premium subscription';
