-- Yuno Chat - Initial Database Schema
-- Migration: 20231113000001_initial_schema.sql
-- Created: 2025-11-13
-- Description: Core tables for Yuno Chat application

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Profiles table (extends auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  nickname VARCHAR(50) UNIQUE NOT NULL,
  avatar_url TEXT,
  blur_preference BOOLEAN DEFAULT true,
  interests JSONB DEFAULT '[]'::jsonb,
  mood VARCHAR(20) DEFAULT 'neutral',
  karma INTEGER DEFAULT 100,
  gender VARCHAR(20),
  age_range VARCHAR(10),
  location_country VARCHAR(2),
  location_city VARCHAR(100),
  premium_until TIMESTAMPTZ,
  is_banned BOOLEAN DEFAULT false,
  ban_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Match queue table
CREATE TABLE match_queue (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  flow_type VARCHAR(20) NOT NULL CHECK (flow_type IN ('random', 'themed', 'ai_partner')),
  target_tags JSONB DEFAULT '[]'::jsonb,
  target_gender VARCHAR(20),
  target_age_range VARCHAR(10),
  target_location VARCHAR(100),
  device_type VARCHAR(20) CHECK (device_type IN ('web', 'mobile')),
  timezone VARCHAR(50),
  status VARCHAR(20) DEFAULT 'waiting' CHECK (status IN ('waiting', 'matched', 'expired')),
  priority INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '5 minutes')
);

-- Sessions table
CREATE TABLE sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id VARCHAR(100) UNIQUE NOT NULL,
  participant_1 UUID REFERENCES profiles(id),
  participant_2 UUID REFERENCES profiles(id),
  session_type VARCHAR(20) DEFAULT 'video' CHECK (session_type IN ('video', 'audio', 'text')),
  flow_type VARCHAR(20) NOT NULL,
  theme VARCHAR(50),
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'ended', 'reported')),
  started_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  duration_seconds INTEGER,
  rating_1 INTEGER CHECK (rating_1 >= 1 AND rating_1 <= 5),
  rating_2 INTEGER CHECK (rating_2 >= 1 AND rating_2 <= 5)
);

-- Chat events table
CREATE TABLE chat_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id),
  event_type VARCHAR(20) NOT NULL CHECK (event_type IN ('message', 'join', 'leave', 'skip')),
  content TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  is_ai_generated BOOLEAN DEFAULT false,
  moderation_status VARCHAR(20) DEFAULT 'pending' CHECK (moderation_status IN ('pending', 'approved', 'flagged')),
  moderation_score DECIMAL(3,2),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Moderation flags table
CREATE TABLE moderation_flags (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  reporter_id UUID REFERENCES profiles(id),
  target_id UUID REFERENCES profiles(id),
  session_id UUID REFERENCES sessions(id),
  chat_event_id UUID REFERENCES chat_events(id),
  reason VARCHAR(50) NOT NULL CHECK (reason IN ('inappropriate', 'spam', 'harassment', 'nudity', 'violence')),
  description TEXT,
  evidence_url TEXT,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved', 'dismissed')),
  severity VARCHAR(20) DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  auto_detected BOOLEAN DEFAULT false,
  reviewed_by UUID REFERENCES profiles(id),
  reviewed_at TIMESTAMPTZ,
  action_taken VARCHAR(50),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Friends table
CREATE TABLE friends (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  friend_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'blocked')),
  last_session_id UUID REFERENCES sessions(id),
  last_interaction TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, friend_id)
);

-- Payments table
CREATE TABLE payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  stripe_customer_id VARCHAR(100),
  stripe_subscription_id VARCHAR(100),
  plan_type VARCHAR(20) NOT NULL CHECK (plan_type IN ('basic', 'premium', 'vip')),
  amount INTEGER NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  billing_period VARCHAR(20) CHECK (billing_period IN ('monthly', 'yearly')),
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI recommendations table (for matching algorithm)
CREATE TABLE ai_recommendations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  interests_vector JSONB DEFAULT '{}'::jsonb,
  personality_traits JSONB DEFAULT '{}'::jsonb,
  preferred_match_types JSONB DEFAULT '[]'::jsonb,
  conversation_style VARCHAR(50),
  last_updated TIMESTAMPTZ DEFAULT NOW()
);

-- Comments for documentation
COMMENT ON TABLE profiles IS 'User profiles extending Supabase auth.users';
COMMENT ON TABLE match_queue IS 'Queue for matching users based on preferences';
COMMENT ON TABLE sessions IS 'Active chat sessions between users';
COMMENT ON TABLE chat_events IS 'All chat messages and events within sessions';
COMMENT ON TABLE moderation_flags IS 'User reports and moderation actions';
COMMENT ON TABLE friends IS 'Friend relationships between users';
COMMENT ON TABLE payments IS 'Payment transactions and subscription data';
COMMENT ON TABLE ai_recommendations IS 'AI-based user matching recommendations';
