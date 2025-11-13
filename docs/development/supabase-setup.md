# Yuno Chat - Supabase Backend Kurulumu

## 🚀 Supabase Projesi Oluşturma

### 1. Supabase Hesabı ve Proje
```bash
# 1. Supabase'e git: https://supabase.com
# 2. "Start your project" tıkla
# 3. GitHub ile giriş yap
# 4. "New Project" oluştur

Proje Bilgileri:
- Name: yuno-chat
- Database Password: [güçlü şifre oluştur]
- Region: Europe West (Ireland) - eu-west-1
- Pricing Plan: Free tier (başlangıç için)
```

### 2. Supabase CLI Kurulumu
```bash
# NPM ile kurulum
npm install -g supabase

# Veya Homebrew (macOS)
brew install supabase/tap/supabase

# Veya Scoop (Windows)
scoop bucket add supabase https://github.com/supabase/scoop-bucket.git
scoop install supabase
```

### 3. Proje Bağlantısı
```bash
# Proje klasörüne git
cd c:\Users\SERVER\Desktop\Yuno-Chat

# Supabase login
supabase login

# Proje initialize
supabase init

# Remote projeye bağlan
supabase link --project-ref YOUR_PROJECT_REF
# Project REF: Supabase dashboard'dan Settings > General > Reference ID
```

## 🗄️ Database Schema Kurulumu

### 1. Migration Dosyaları Oluşturma
```bash
# İlk migration oluştur
supabase migration new initial_schema

# Bu dosya oluşacak: supabase/migrations/20231113000000_initial_schema.sql
```

### 2. Ana Tablolar Migration
```sql
-- supabase/migrations/20231113000001_initial_schema.sql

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
```

### 3. İndeksler ve Optimizasyon
```sql
-- supabase/migrations/20231113000002_indexes.sql

-- Performance indexes
CREATE INDEX idx_match_queue_active ON match_queue(status, created_at) 
  WHERE status = 'waiting';

CREATE INDEX idx_sessions_participants ON sessions(participant_1, participant_2);
CREATE INDEX idx_sessions_room ON sessions(room_id);
CREATE INDEX idx_sessions_active ON sessions(status, created_at) 
  WHERE status = 'active';

CREATE INDEX idx_chat_events_session ON chat_events(session_id, created_at);
CREATE INDEX idx_chat_events_moderation ON chat_events(moderation_status) 
  WHERE moderation_status = 'flagged';

CREATE INDEX idx_moderation_flags_status ON moderation_flags(status, created_at);
CREATE INDEX idx_moderation_flags_severity ON moderation_flags(severity, created_at) 
  WHERE status = 'pending';

CREATE INDEX idx_friends_user ON friends(user_id, status);
CREATE INDEX idx_friends_lookup ON friends(user_id, friend_id);

CREATE INDEX idx_profiles_nickname ON profiles(nickname);
CREATE INDEX idx_profiles_premium ON profiles(premium_until) 
  WHERE premium_until > NOW();

-- Full-text search for interests
CREATE INDEX idx_profiles_interests_gin ON profiles USING gin(interests);
```

### 4. Row Level Security (RLS) Politikaları
```sql
-- supabase/migrations/20231113000003_rls_policies.sql

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE match_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE moderation_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE friends ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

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

-- Friends policies
CREATE POLICY "Users can manage own friends" ON friends
  FOR ALL USING (auth.uid() = user_id OR auth.uid() = friend_id);

-- Payments policies
CREATE POLICY "Users can view own payments" ON payments
  FOR SELECT USING (auth.uid() = user_id);

-- Moderation flags policies
CREATE POLICY "Users can create reports" ON moderation_flags
  FOR INSERT WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "Users can view own reports" ON moderation_flags
  FOR SELECT USING (auth.uid() = reporter_id);
```

### 5. Triggers ve Functions
```sql
-- supabase/migrations/20231113000004_functions_triggers.sql

-- Updated at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply to profiles table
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

-- Auto-expire queue entries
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
    COALESCE(NEW.raw_user_meta_data->>'nickname', 'User' || substr(NEW.id::text, 1, 8))
  );
  RETURN NEW;
END;
$$ language 'plpgsql' security definer;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

## 🔧 Supabase Konfigürasyonu

### 1. Environment Variables
```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Database URL (for migrations)
DATABASE_URL=postgresql://postgres:[password]@db.[project-ref].supabase.co:5432/postgres
```

### 2. Supabase Client Setup
```typescript
// lib/supabase.ts
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Types
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          nickname: string
          avatar_url: string | null
          blur_preference: boolean
          interests: string[]
          mood: string
          karma: number
          // ... other fields
        }
        Insert: {
          id: string
          nickname: string
          // ... required fields for insert
        }
        Update: {
          nickname?: string
          // ... optional fields for update
        }
      }
      // ... other tables
    }
  }
}
```

### 3. Migration Çalıştırma
```bash
# Local development database başlat
supabase start

# Migrations uygula
supabase db push

# Remote'a push et
supabase db push --linked

# Migration status kontrol
supabase migration list

# Yeni migration oluştur
supabase migration new add_new_feature
```

## 🔐 Authentication Setup

### 1. Auth Providers Konfigürasyonu
```bash
# Supabase Dashboard > Authentication > Providers

# Email/Password: Enabled
# Google OAuth: 
#   - Client ID: your-google-client-id
#   - Client Secret: your-google-client-secret
#   - Redirect URL: https://your-project.supabase.co/auth/v1/callback

# Facebook OAuth:
#   - App ID: your-facebook-app-id  
#   - App Secret: your-facebook-app-secret

# Apple OAuth:
#   - Services ID: your-apple-services-id
#   - Team ID: your-apple-team-id
#   - Key ID: your-apple-key-id
#   - Private Key: your-apple-private-key
```

### 2. Auth Helper Functions
```typescript
// lib/auth.ts
import { supabase } from './supabase'

export const signInWithGoogle = async () => {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth/callback`
    }
  })
  return { data, error }
}

export const signInWithEmail = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  })
  return { data, error }
}

export const signUp = async (email: string, password: string, nickname: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        nickname
      }
    }
  })
  return { data, error }
}

export const signOut = async () => {
  const { error } = await supabase.auth.signOut()
  return { error }
}

export const getCurrentUser = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}
```

## 🔄 Realtime Setup

### 1. Realtime Konfigürasyonu
```sql
-- Enable realtime for tables
ALTER PUBLICATION supabase_realtime ADD TABLE match_queue;
ALTER PUBLICATION supabase_realtime ADD TABLE sessions;
ALTER PUBLICATION supabase_realtime ADD TABLE chat_events;
ALTER PUBLICATION supabase_realtime ADD TABLE friends;
```

### 2. Realtime Client
```typescript
// lib/realtime.ts
import { supabase } from './supabase'

export const subscribeToMatchQueue = (userId: string, callback: (payload: any) => void) => {
  return supabase
    .channel('match_queue')
    .on('postgres_changes', 
      { 
        event: '*', 
        schema: 'public', 
        table: 'match_queue',
        filter: `user_id=eq.${userId}`
      }, 
      callback
    )
    .subscribe()
}

export const subscribeToSession = (sessionId: string, callback: (payload: any) => void) => {
  return supabase
    .channel(`session_${sessionId}`)
    .on('postgres_changes',
      {
        event: '*',
        schema: 'public', 
        table: 'chat_events',
        filter: `session_id=eq.${sessionId}`
      },
      callback
    )
    .subscribe()
}
```

## 🧪 Test Data (Seeds)

### 1. Test Kullanıcıları
```sql
-- supabase/seed.sql
INSERT INTO profiles (id, nickname, interests, mood, karma) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'TestUser1', '["music", "gaming"]', 'happy', 120),
('550e8400-e29b-41d4-a716-446655440002', 'TestUser2', '["movies", "travel"]', 'excited', 95),
('550e8400-e29b-41d4-a716-446655440003', 'TestUser3', '["books", "art"]', 'calm', 110);
```

### 2. Seed Çalıştırma
```bash
# Seed data yükle
supabase db reset --linked
psql -h db.your-project.supabase.co -U postgres -d postgres -f supabase/seed.sql
```

## ✅ Kurulum Kontrol Listesi

- [ ] Supabase projesi oluşturuldu
- [ ] Supabase CLI kuruldu ve bağlandı
- [ ] Database migration dosyaları oluşturuldu
- [ ] Tablolar ve indeksler oluşturuldu
- [ ] RLS politikaları uygulandı
- [ ] Triggers ve functions eklendi
- [ ] Auth providers konfigüre edildi
- [ ] Realtime etkinleştirildi
- [ ] Environment variables ayarlandı
- [ ] Test data yüklendi

## 🚀 Sonraki Adımlar

1. **Edge Functions** oluştur (AI moderasyon, matching algorithm)
2. **Storage buckets** konfigüre et (avatarlar, medya)
3. **Webhook endpoints** kur (Stripe, external APIs)
4. **Monitoring** ve **logging** kur
5. **Backup strategy** uygula

Bu kurulum ile Supabase backend'iniz hazır! Frontend entegrasyonuna geçebiliriz.
