# Yuno Chat - API Endpoints

## 🔐 Authentication

### POST /auth/signup
Yeni kullanıcı kaydı.

```typescript
interface SignupRequest {
  email: string;
  password?: string;
  provider?: 'google' | 'facebook' | 'apple';
  nickname?: string;
}

interface SignupResponse {
  user: User;
  session: Session;
  profile: Profile;
}
```

### POST /auth/signin
Kullanıcı girişi.

```typescript
interface SigninRequest {
  email: string;
  password?: string;
  provider?: 'google' | 'facebook' | 'apple';
}

interface SigninResponse {
  user: User;
  session: Session;
  profile: Profile;
}
```

## 👤 Profile Management

### GET /api/profile
Kullanıcı profili getir.

```typescript
interface ProfileResponse {
  id: string;
  nickname: string;
  avatar_url?: string;
  blur_preference: boolean;
  interests: string[];
  mood: string;
  karma: number;
  premium_until?: string;
}
```

### PATCH /api/profile
Profil güncelle.

```typescript
interface UpdateProfileRequest {
  nickname?: string;
  avatar_url?: string;
  blur_preference?: boolean;
  interests?: string[];
  mood?: string;
  gender?: string;
  age_range?: string;
}
```

### POST /api/profile/generate-nickname
Rastgele nickname oluştur.

```typescript
interface GenerateNicknameResponse {
  suggestions: string[];
  selected?: string;
}
```

## 🎯 Matching System

### POST /api/match/join-queue
Eşleştirme kuyruğuna katıl.

```typescript
interface JoinQueueRequest {
  flow_type: 'random' | 'themed' | 'ai_partner';
  target_tags?: string[];
  target_gender?: string;
  target_age_range?: string;
  target_location?: string;
  theme?: string;
}

interface JoinQueueResponse {
  queue_id: string;
  estimated_wait_time: number;
  position: number;
}
```

### DELETE /api/match/leave-queue
Kuyruktan çık.

```typescript
interface LeaveQueueRequest {
  queue_id: string;
}
```

### GET /api/match/status
Kuyruk durumu kontrol et.

```typescript
interface QueueStatusResponse {
  status: 'waiting' | 'matched' | 'expired';
  position?: number;
  estimated_wait_time?: number;
  match_id?: string;
  room_id?: string;
}
```

## 💬 Chat & Sessions

### POST /api/sessions
Yeni sohbet oturumu başlat.

```typescript
interface CreateSessionRequest {
  participant_2: string;
  session_type: 'video' | 'audio' | 'text';
  flow_type: string;
  theme?: string;
}

interface CreateSessionResponse {
  session_id: string;
  room_id: string;
  livekit_token: string;
}
```

### GET /api/sessions/:id
Oturum detayları getir.

```typescript
interface SessionResponse {
  id: string;
  room_id: string;
  participants: Profile[];
  session_type: string;
  status: string;
  started_at: string;
  theme?: string;
}
```

### POST /api/sessions/:id/end
Oturumu sonlandır.

```typescript
interface EndSessionRequest {
  rating?: number; // 1-5
  feedback?: string;
  report_reason?: string;
}
```

### POST /api/sessions/:id/messages
Mesaj gönder.

```typescript
interface SendMessageRequest {
  content: string;
  type: 'text' | 'emoji' | 'gif';
  reply_to?: string;
}

interface MessageResponse {
  id: string;
  content: string;
  user_id: string;
  created_at: string;
  moderation_status: string;
}
```

### GET /api/sessions/:id/messages
Oturum mesajlarını getir.

```typescript
interface MessagesResponse {
  messages: Message[];
  has_more: boolean;
  next_cursor?: string;
}
```

## 🤖 AI Features

### POST /api/ai/chat-partner
AI sohbet partneri başlat.

```typescript
interface AIChatRequest {
  personality?: 'friendly' | 'funny' | 'intellectual' | 'supportive';
  topic?: string;
  language?: string;
}

interface AIChatResponse {
  session_id: string;
  ai_personality: string;
  greeting_message: string;
}
```

### POST /api/ai/translate
Mesaj çevir.

```typescript
interface TranslateRequest {
  text: string;
  from_language: string;
  to_language: string;
}

interface TranslateResponse {
  translated_text: string;
  confidence: number;
  detected_language?: string;
}
```

### POST /api/ai/moderate
İçerik moderasyonu.

```typescript
interface ModerateRequest {
  content: string;
  type: 'text' | 'image' | 'video';
  context?: string;
}

interface ModerateResponse {
  is_safe: boolean;
  confidence: number;
  categories: string[];
  action: 'allow' | 'flag' | 'block';
}
```

## 👥 Social Features

### GET /api/friends
Arkadaş listesi.

```typescript
interface FriendsResponse {
  friends: Friend[];
  pending_requests: FriendRequest[];
}

interface Friend {
  id: string;
  nickname: string;
  avatar_url?: string;
  status: 'online' | 'offline' | 'in_chat';
  last_seen?: string;
}
```

### POST /api/friends/add
Arkadaş ekle.

```typescript
interface AddFriendRequest {
  user_id: string;
  message?: string;
}
```

### POST /api/friends/:id/reconnect
Arkadaşla yeniden bağlan.

```typescript
interface ReconnectResponse {
  session_id?: string;
  room_id?: string;
  status: 'connected' | 'offline' | 'busy';
}
```

## 🚨 Moderation

### POST /api/moderation/report
Kullanıcı/içerik rapor et.

```typescript
interface ReportRequest {
  target_id?: string;
  session_id?: string;
  chat_event_id?: string;
  reason: 'inappropriate' | 'spam' | 'harassment' | 'nudity';
  description?: string;
  evidence_url?: string;
}
```

### POST /api/moderation/block
Kullanıcı engelle.

```typescript
interface BlockRequest {
  user_id: string;
  reason?: string;
}
```

## 💎 Premium Features

### GET /api/premium/plans
Premium planları listele.

```typescript
interface PremiumPlansResponse {
  plans: PremiumPlan[];
}

interface PremiumPlan {
  id: string;
  name: string;
  price: number;
  currency: string;
  billing_period: 'monthly' | 'yearly';
  features: string[];
}
```

### POST /api/premium/subscribe
Premium abonelik başlat.

```typescript
interface SubscribeRequest {
  plan_id: string;
  payment_method: string;
}

interface SubscribeResponse {
  subscription_id: string;
  client_secret: string; // Stripe için
  status: string;
}
```

## 📊 Analytics

### POST /api/analytics/event
Analitik event gönder.

```typescript
interface AnalyticsEvent {
  event_name: string;
  properties: Record<string, any>;
  user_id?: string;
  session_id?: string;
  timestamp?: string;
}
```

## 🔄 Realtime Events

### WebSocket: /api/realtime

#### Match Found
```typescript
interface MatchFoundEvent {
  type: 'match_found';
  data: {
    session_id: string;
    room_id: string;
    partner: Profile;
    livekit_token: string;
  };
}
```

#### Message Received
```typescript
interface MessageReceivedEvent {
  type: 'message_received';
  data: {
    message: Message;
    session_id: string;
  };
}
```

#### User Status
```typescript
interface UserStatusEvent {
  type: 'user_status';
  data: {
    user_id: string;
    status: 'online' | 'offline' | 'in_chat';
    last_seen?: string;
  };
}
```

---

**Sonraki:** [Webhook Specs](./webhooks.md)
