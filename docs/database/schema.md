# Yuno Chat - Database Schema

## 📊 Tablo Yapısı

### 1. profiles
Kullanıcı profil bilgileri ve tercihleri.

```sql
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
```

### 2. match_queue
Eşleştirme kuyruğu ve kullanıcı tercihleri.

```sql
CREATE TABLE match_queue (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  flow_type VARCHAR(20) NOT NULL, -- 'random', 'themed', 'ai_partner'
  target_tags JSONB DEFAULT '[]'::jsonb,
  target_gender VARCHAR(20),
  target_age_range VARCHAR(10),
  target_location VARCHAR(100),
  device_type VARCHAR(20), -- 'web', 'mobile'
  timezone VARCHAR(50),
  status VARCHAR(20) DEFAULT 'waiting', -- 'waiting', 'matched', 'expired'
  priority INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '5 minutes')
);
```

### 3. sessions
Aktif sohbet oturumları.

```sql
CREATE TABLE sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id VARCHAR(100) UNIQUE NOT NULL,
  participant_1 UUID REFERENCES profiles(id),
  participant_2 UUID REFERENCES profiles(id),
  session_type VARCHAR(20) DEFAULT 'video', -- 'video', 'audio', 'text'
  flow_type VARCHAR(20) NOT NULL,
  theme VARCHAR(50),
  status VARCHAR(20) DEFAULT 'active', -- 'active', 'ended', 'reported'
  started_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  duration_seconds INTEGER,
  rating_1 INTEGER CHECK (rating_1 >= 1 AND rating_1 <= 5),
  rating_2 INTEGER CHECK (rating_2 >= 1 AND rating_2 <= 5)
);
```

### 4. chat_events
Sohbet mesajları ve etkinlikleri.

```sql
CREATE TABLE chat_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id),
  event_type VARCHAR(20) NOT NULL, -- 'message', 'join', 'leave', 'skip'
  content TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  is_ai_generated BOOLEAN DEFAULT false,
  moderation_status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'approved', 'flagged'
  moderation_score DECIMAL(3,2),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 5. moderation_flags
Moderasyon raporları ve ihlaller.

```sql
CREATE TABLE moderation_flags (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  reporter_id UUID REFERENCES profiles(id),
  target_id UUID REFERENCES profiles(id),
  session_id UUID REFERENCES sessions(id),
  chat_event_id UUID REFERENCES chat_events(id),
  reason VARCHAR(50) NOT NULL, -- 'inappropriate', 'spam', 'harassment', 'nudity'
  description TEXT,
  evidence_url TEXT,
  status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'reviewed', 'resolved', 'dismissed'
  severity VARCHAR(20) DEFAULT 'medium', -- 'low', 'medium', 'high', 'critical'
  auto_detected BOOLEAN DEFAULT false,
  reviewed_by UUID REFERENCES profiles(id),
  reviewed_at TIMESTAMPTZ,
  action_taken VARCHAR(50), -- 'warning', 'temp_ban', 'permanent_ban', 'no_action'
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 6. friends
Arkadaş listesi ve yeniden bağlanma.

```sql
CREATE TABLE friends (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  friend_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'accepted', 'blocked'
  last_session_id UUID REFERENCES sessions(id),
  last_interaction TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, friend_id)
);
```

### 7. ai_recommendations
AI eşleştirme ve öneriler.

```sql
CREATE TABLE ai_recommendations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  embedding VECTOR(1536), -- OpenAI embedding boyutu
  interests_vector VECTOR(100),
  personality_traits JSONB DEFAULT '{}'::jsonb,
  preferred_match_types JSONB DEFAULT '[]'::jsonb,
  conversation_style VARCHAR(50),
  last_updated TIMESTAMPTZ DEFAULT NOW()
);
```

### 8. payments
Premium abonelik ve ödemeler.

```sql
CREATE TABLE payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  stripe_customer_id VARCHAR(100),
  stripe_subscription_id VARCHAR(100),
  plan_type VARCHAR(20) NOT NULL, -- 'basic', 'premium', 'vip'
  amount INTEGER NOT NULL, -- cents
  currency VARCHAR(3) DEFAULT 'USD',
  status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'completed', 'failed', 'refunded'
  billing_period VARCHAR(20), -- 'monthly', 'yearly'
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

## 🔐 Row Level Security (RLS) Politikaları

### profiles tablosu
```sql
-- Kullanıcılar sadece kendi profillerini görebilir/düzenleyebilir
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);
```

### sessions tablosu
```sql
-- Kullanıcılar sadece katıldıkları oturumlari görebilir
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own sessions" ON sessions
  FOR SELECT USING (
    auth.uid() = participant_1 OR 
    auth.uid() = participant_2
  );
```

### chat_events tablosu
```sql
-- Kullanıcılar sadece kendi oturumlarındaki mesajları görebilir
ALTER TABLE chat_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view session messages" ON chat_events
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM sessions 
      WHERE sessions.id = chat_events.session_id 
      AND (sessions.participant_1 = auth.uid() OR sessions.participant_2 = auth.uid())
    )
  );
```

## 📈 İndeksler

### Performans optimizasyonu için kritik indeksler
```sql
-- Match queue için hızlı arama
CREATE INDEX idx_match_queue_active ON match_queue(status, created_at) 
  WHERE status = 'waiting';

-- Session lookup
CREATE INDEX idx_sessions_participants ON sessions(participant_1, participant_2);
CREATE INDEX idx_sessions_room ON sessions(room_id);

-- Chat events için session bazlı sıralama
CREATE INDEX idx_chat_events_session ON chat_events(session_id, created_at);

-- AI recommendations için vector similarity
CREATE INDEX idx_ai_recommendations_embedding ON ai_recommendations 
  USING ivfflat (embedding vector_cosine_ops);

-- Moderation flags için admin panel
CREATE INDEX idx_moderation_flags_status ON moderation_flags(status, created_at);
```

## 🔄 Triggers

### Otomatik timestamp güncellemeleri
```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at 
  BEFORE UPDATE ON profiles 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### Karma puanı güncellemeleri
```sql
CREATE OR REPLACE FUNCTION update_karma_on_rating()
RETURNS TRIGGER AS $$
BEGIN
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
```

---

**Sonraki:** [Migration Files](./migrations.md)
