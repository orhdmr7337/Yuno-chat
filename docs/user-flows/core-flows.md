# Yuno Chat - Kullanıcı Akışları ve Teknik Implementasyon

## 🎯 Temel Kullanıcı Akışları

### 1. Ana Akış (Core Flow)
```
Giriş → İzin → Eşleşme → Sohbet → Çıkış
  ↓       ↓        ↓        ↓       ↓
Landing  Camera   Queue   WebRTC  Rating
Page    Perms    Wait    Session  & Exit
```

#### Detaylı Adımlar:
```mermaid
graph TD
    A[Landing Page] --> B{Kullanıcı Var mı?}
    B -->|Hayır| C[Kayıt Ol]
    B -->|Evet| D[Giriş Yap]
    C --> E[Nickname Seç]
    D --> F[İzinleri Kontrol Et]
    E --> F
    F --> G{Kamera/Mikrofon İzni}
    G -->|Reddedildi| H[Sadece Metin Modu]
    G -->|Verildi| I[Sohbet Tipi Seç]
    H --> J[Eşleşme Kuyruğu]
    I --> J
    J --> K{Eşleşme Bulundu?}
    K -->|Hayır| L[Bekleme Ekranı]
    K -->|Evet| M[Sohbet Başlat]
    L --> K
    M --> N{Sohbet Devam?}
    N -->|Evet| M
    N -->|Hayır| O[Değerlendirme]
    O --> P{Yeni Sohbet?}
    P -->|Evet| J
    P -->|Hayır| Q[Çıkış]
```

### 2. Hızlı Başlangıç Akışı (Quick Start)
```
Anasayfa → "Hemen Başla" → Otomatik Eşleşme
    ↓           ↓              ↓
  Guest       Temp           Random
  Mode       Nickname        Match
```

### 3. Gelişmiş Eşleşme Akışı
```
Giriş → Tercihler → Filtreler → Eşleşme
  ↓        ↓          ↓          ↓
Login   Interests   Age/Loc    Smart
        Tags       Gender     Queue
```

## 🔄 Ek Kullanıcı Deneyimi Akışları

### 1. Bekleme Ekranı Akışı
```typescript
interface WaitingFlow {
  // Bekleme sırasında eğlence
  tips: string[];           // "İlk izlenim önemlidir!"
  funFacts: string[];       // "Şu anda 1,247 kişi online"
  miniGames: boolean;       // Basit oyunlar
  estimatedWait: number;    // Tahmini bekleme süresi
  queuePosition: number;    // Sıradaki pozisyon
}

// Bekleme Ekranı Akışı
Kuyruk → Pozisyon Göster → Eğlence İçeriği → Eşleşme
  ↓           ↓               ↓              ↓
Queue    "3. sıradasın"   Tips/Games    Match Found
```

### 2. Yeniden Bağlanma Akışı
```typescript
interface ReconnectFlow {
  lastPartner: User;
  reconnectChance: number;  // %70 şansla online
  fallbackAction: 'new_match' | 'wait' | 'friends';
}

// Yeniden Bağlanma
Sohbet Bitti → "Tekrar Bağlan?" → Arama → Sonuç
     ↓              ↓              ↓       ↓
   Rating      Reconnect Btn    Search   Success/Fail
```

### 3. Hızlı Geçiş Akışı (Skip Flow)
```
Sohbet → "Sonraki" → Geçiş Animasyonu → Yeni Eşleşme
  ↓         ↓            ↓                ↓
Active    Skip Btn    Swipe Effect    New Partner
```

### 4. Arkadaş Ekleme Akışı
```
Sohbet → "Arkadaş Ekle" → İstek Gönder → Onay Bekle
  ↓           ↓              ↓            ↓
Good Chat   Add Button    Send Request   Pending
```

## 👮 Admin/Moderasyon Akışları

### 1. Canlı Moderasyon Akışı
```
Rapor → Öncelik → İnceleme → Karar → Aksiyon
  ↓       ↓         ↓        ↓       ↓
Alert   High/Med   Review   Ban/    Execute
        Low       Content  Warn    Action
```

### 2. Otomatik Moderasyon Akışı
```
İçerik → AI Analiz → Risk Skoru → Otomatik Aksiyon
  ↓         ↓          ↓            ↓
Text/     OpenAI     0-100        Block/Flag/
Video     Moderate   Score        Allow
```

### 3. Kullanıcı Yönetimi Akışı
```
Admin Panel → Kullanıcı Ara → Profil → Aksiyon
     ↓            ↓           ↓        ↓
Dashboard    Search User   Details   Ban/Warn/
                                    Delete
```

## 🔧 Teknik Bileşenler

### 1. Frontend Stack
```typescript
// React Router Yapısı
const routes = [
  '/',                    // Landing
  '/auth',               // Login/Register
  '/onboarding',         // Nickname + Permissions
  '/preferences',        // Matching preferences
  '/queue',              // Waiting room
  '/chat/:sessionId',    // Active chat
  '/rating',             // Post-chat rating
  '/friends',            // Friends list
  '/settings',           // User settings
  '/admin'               // Admin panel
];

// Zustand Store Yapısı
interface AppState {
  // User State
  user: User | null;
  isAuthenticated: boolean;
  
  // Chat State
  currentSession: ChatSession | null;
  matchQueue: QueueState;
  
  // UI State
  currentFlow: FlowType;
  loading: boolean;
  error: string | null;
  
  // Actions
  setUser: (user: User) => void;
  joinQueue: (preferences: MatchPreferences) => void;
  startChat: (session: ChatSession) => void;
  endChat: () => void;
}
```

### 2. Backend Bileşenleri
```typescript
// Gerekli Teknolojiler
interface TechStack {
  // Real-time Communication
  websocket: 'Socket.io' | 'Supabase Realtime';
  webrtc: 'LiveKit' | 'Daily.co' | 'Agora';
  
  // Queue Management
  queue: 'Redis' | 'Supabase' | 'Memory';
  matching: 'Custom Algorithm' | 'AI-based';
  
  // Media Servers
  turn: 'Coturn' | 'Twilio' | 'LiveKit';
  sfu: 'LiveKit' | 'Janus' | 'Mediasoup';
  
  // Moderation
  aiModeration: 'OpenAI' | 'Perspective API';
  contentFilter: 'Custom' | 'Sightengine';
  
  // Storage & Database
  database: 'Supabase PostgreSQL';
  storage: 'Supabase Storage';
  cache: 'Redis' | 'Upstash';
}
```

### 3. WebRTC Akış Yönetimi
```typescript
// WebRTC Connection Flow
class WebRTCManager {
  async initializeConnection(sessionId: string) {
    // 1. Get TURN/STUN servers
    const iceServers = await this.getIceServers();
    
    // 2. Create peer connection
    const pc = new RTCPeerConnection({ iceServers });
    
    // 3. Add local stream
    const localStream = await this.getUserMedia();
    localStream.getTracks().forEach(track => {
      pc.addTrack(track, localStream);
    });
    
    // 4. Handle signaling
    this.setupSignaling(pc, sessionId);
    
    return pc;
  }
}
```

## 📱 React Router + Zustand Implementasyonu

### 1. Router Yapısı
```tsx
// App.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useAppStore } from './store/appStore';

function App() {
  const { currentFlow, isAuthenticated } = useAppStore();
  
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        
        {/* Protected Routes */}
        <Route path="/onboarding" element={
          <ProtectedRoute>
            <OnboardingFlow />
          </ProtectedRoute>
        } />
        
        <Route path="/queue" element={
          <ProtectedRoute>
            <QueuePage />
          </ProtectedRoute>
        } />
        
        <Route path="/chat/:sessionId" element={
          <ProtectedRoute>
            <ChatPage />
          </ProtectedRoute>
        } />
        
        {/* Admin Routes */}
        <Route path="/admin/*" element={
          <AdminRoute>
            <AdminPanel />
          </AdminRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}
```

### 2. Zustand Store
```typescript
// store/appStore.ts
import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

interface AppState {
  // User State
  user: User | null;
  isAuthenticated: boolean;
  
  // Flow State
  currentFlow: 'landing' | 'auth' | 'onboarding' | 'queue' | 'chat' | 'rating';
  
  // Chat State
  currentSession: ChatSession | null;
  matchQueue: {
    status: 'idle' | 'searching' | 'found' | 'failed';
    position: number;
    estimatedWait: number;
  };
  
  // Actions
  setUser: (user: User | null) => void;
  setFlow: (flow: AppState['currentFlow']) => void;
  joinQueue: (preferences: MatchPreferences) => void;
  startChat: (session: ChatSession) => void;
  endChat: () => void;
}

export const useAppStore = create<AppState>()(
  subscribeWithSelector((set, get) => ({
    // Initial State
    user: null,
    isAuthenticated: false,
    currentFlow: 'landing',
    currentSession: null,
    matchQueue: {
      status: 'idle',
      position: 0,
      estimatedWait: 0
    },
    
    // Actions
    setUser: (user) => set({ 
      user, 
      isAuthenticated: !!user 
    }),
    
    setFlow: (currentFlow) => set({ currentFlow }),
    
    joinQueue: async (preferences) => {
      set({ 
        currentFlow: 'queue',
        matchQueue: { status: 'searching', position: 0, estimatedWait: 30 }
      });
      
      // Start queue service
      await queueService.join(preferences);
    },
    
    startChat: (session) => set({ 
      currentSession: session,
      currentFlow: 'chat',
      matchQueue: { status: 'found', position: 0, estimatedWait: 0 }
    }),
    
    endChat: () => set({ 
      currentSession: null,
      currentFlow: 'rating',
      matchQueue: { status: 'idle', position: 0, estimatedWait: 0 }
    })
  }))
);
```

### 3. Flow Bileşenleri
```tsx
// components/flows/OnboardingFlow.tsx
export const OnboardingFlow = () => {
  const [step, setStep] = useState(1);
  const { setUser, setFlow } = useAppStore();
  
  const steps = [
    { component: NicknameStep, title: "Nickname Seç" },
    { component: PermissionsStep, title: "İzinler" },
    { component: PreferencesStep, title: "Tercihler" }
  ];
  
  const handleComplete = () => {
    setFlow('queue');
    navigate('/queue');
  };
  
  return (
    <div className="onboarding-flow">
      <ProgressBar current={step} total={steps.length} />
      <StepComponent 
        {...steps[step - 1]} 
        onNext={() => setStep(step + 1)}
        onComplete={handleComplete}
      />
    </div>
  );
};

// components/flows/QueueFlow.tsx
export const QueueFlow = () => {
  const { matchQueue, startChat } = useAppStore();
  
  useEffect(() => {
    const unsubscribe = queueService.onMatch((session) => {
      startChat(session);
      navigate(`/chat/${session.id}`);
    });
    
    return unsubscribe;
  }, []);
  
  return (
    <div className="queue-flow">
      <WaitingAnimation />
      <QueueStatus 
        position={matchQueue.position}
        estimatedWait={matchQueue.estimatedWait}
      />
      <TipsCarousel />
      <CancelButton onClick={() => queueService.leave()} />
    </div>
  );
};
```

### 4. Servis Katmanı
```typescript
// services/queueService.ts
class QueueService {
  private socket: Socket;
  
  async join(preferences: MatchPreferences) {
    this.socket.emit('join_queue', preferences);
  }
  
  onMatch(callback: (session: ChatSession) => void) {
    this.socket.on('match_found', callback);
    return () => this.socket.off('match_found', callback);
  }
  
  async leave() {
    this.socket.emit('leave_queue');
  }
}

// services/chatService.ts
class ChatService {
  private webrtc: WebRTCManager;
  
  async startSession(sessionId: string) {
    const connection = await this.webrtc.initializeConnection(sessionId);
    return connection;
  }
  
  sendMessage(sessionId: string, message: string) {
    this.socket.emit('chat_message', { sessionId, message });
  }
  
  endSession(sessionId: string) {
    this.socket.emit('end_session', { sessionId });
  }
}
```

## 🎨 Flow Diyagramları (Basit)

### Ana Akış
```
[Giriş] → [İzin] → [Kuyruk] → [Sohbet] → [Çıkış]
   ↓        ↓        ↓         ↓         ↓
Landing  Camera   Queue    WebRTC    Rating
  Page   Perms    Wait    Session   & Exit
```

### Hızlı Geçiş
```
[Sohbet] → [Skip] → [Geçiş] → [Yeni Sohbet]
    ↓        ↓        ↓          ↓
  Active   Button  Animation   New Match
```

### Moderasyon
```
[Rapor] → [AI] → [İnsan] → [Karar] → [Aksiyon]
   ↓       ↓       ↓        ↓         ↓
 Alert   Auto    Manual   Ban/Warn  Execute
        Check   Review
```

Bu yapı ile:
- ✅ **Basit ve anlaşılır** akışlar
- ✅ **Modüler** bileşen yapısı  
- ✅ **Ölçeklenebilir** state management
- ✅ **Teknik gereksinimleri** karşılar
- ✅ **Admin/moderasyon** desteği

Hangi akışı daha detaylandırmak istiyorsun?
