# Yuno Chat - Sistem Mimarisi

## 🏗️ Genel Mimari

```mermaid
graph TB
    subgraph "Frontend"
        A[Next.js Web App] 
        B[Expo React Native]
    end
    
    subgraph "Backend - Supabase"
        C[Auth Service]
        D[PostgreSQL + pgvector]
        E[Realtime Engine]
        F[Storage]
        G[Edge Functions]
    end
    
    subgraph "External Services"
        H[LiveKit - WebRTC]
        I[OpenAI - AI Moderation]
        J[Stripe - Payments]
        K[FCM - Push Notifications]
    end
    
    A --> C
    B --> C
    A --> E
    B --> E
    A --> H
    B --> H
    G --> I
    G --> J
    B --> K
```

## 🔧 Teknoloji Stack'i

### Frontend
- **Web**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Mobile**: Expo React Native + TypeScript + NativeWind
- **Shared**: Turborepo monorepo yapısı
- **State Management**: Zustand + React Query
- **UI Components**: Radix UI (web) + NativeBase (mobile)

### Backend (Supabase)
- **Database**: PostgreSQL 15 + pgvector (AI embeddings)
- **Auth**: Supabase Auth (OAuth + Magic Links)
- **Realtime**: Supabase Realtime (WebSocket)
- **Storage**: Supabase Storage (avatarlar, medya)
- **Functions**: Supabase Edge Functions (Deno)

### External Services
- **WebRTC**: LiveKit (video/audio streaming)
- **AI**: OpenAI GPT-4 (moderasyon + chatbot)
- **Payments**: Stripe (premium abonelikler)
- **Push**: Firebase Cloud Messaging
- **Analytics**: PostHog
- **Monitoring**: Sentry + Logflare

## 🔄 Veri Akışı

### 1. Kullanıcı Kayıt/Giriş
```
User → Next.js/RN → Supabase Auth → JWT Token → Client State
```

### 2. Eşleştirme Süreci
```
User → Match Queue → Realtime Channel → AI Matching → WebRTC Room
```

### 3. Sohbet Akışı
```
Video/Audio → LiveKit → Supabase Realtime → Chat Messages → AI Moderation
```

## 🛡️ Güvenlik Katmanları

### 1. Authentication
- JWT token tabanlı auth
- OAuth providers (Google, Apple, Facebook)
- Magic link authentication
- Session management

### 2. Authorization
- Row Level Security (RLS) politikaları
- API rate limiting
- CORS konfigürasyonu
- Input validation

### 3. Content Moderation
- AI tabanlı metin analizi
- Video frame analizi
- Real-time reporting sistemi
- Automated banning

## 📊 Performans Optimizasyonları

### 1. Caching
- Browser cache (static assets)
- Supabase query cache
- CDN (Cloudflare)
- Redis cache (user sessions)

### 2. Database
- Indexing stratejisi
- Connection pooling
- Query optimization
- Horizontal scaling

### 3. Real-time
- WebSocket connection pooling
- Message batching
- Presence optimization
- Geographic distribution

## 🔮 Scalability Planı

### Phase 1: MVP (0-1K users)
- Single Supabase instance
- Basic LiveKit setup
- Minimal caching

### Phase 2: Growth (1K-10K users)
- Database read replicas
- CDN implementation
- Advanced caching
- Load balancing

### Phase 3: Scale (10K+ users)
- Multi-region deployment
- Microservices migration
- Advanced monitoring
- Auto-scaling

---

**Sonraki:** [Database Schema](../database/schema.md)
