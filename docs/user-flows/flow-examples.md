# Yuno Chat - Detaylı Flow Örnekleri ve Kod Implementasyonu

## 🎯 1. Temel Akış - Kod Örnekleri

### Landing Page → Auth Flow
```tsx
// pages/LandingPage.tsx
export const LandingPage = () => {
  const navigate = useNavigate();
  const { setFlow } = useAppStore();
  
  const handleQuickStart = () => {
    setFlow('auth');
    navigate('/auth?mode=guest');
  };
  
  const handleSignUp = () => {
    setFlow('auth');
    navigate('/auth?mode=register');
  };
  
  return (
    <div className="landing-page">
      <Hero />
      <div className="cta-buttons">
        <Button 
          size="lg" 
          variant="primary"
          onClick={handleQuickStart}
        >
          🚀 Hemen Başla
        </Button>
        <Button 
          size="lg" 
          variant="secondary"
          onClick={handleSignUp}
        >
          📝 Hesap Oluştur
        </Button>
      </div>
    </div>
  );
};
```

### Auth Flow Implementation
```tsx
// pages/AuthPage.tsx
export const AuthPage = () => {
  const [mode, setMode] = useState<'login' | 'register' | 'guest'>('login');
  const { setUser, setFlow } = useAppStore();
  const navigate = useNavigate();
  
  const handleGuestLogin = async () => {
    const guestUser = await authService.createGuestUser();
    setUser(guestUser);
    setFlow('onboarding');
    navigate('/onboarding');
  };
  
  const handleRegister = async (data: RegisterData) => {
    const user = await authService.register(data);
    setUser(user);
    setFlow('onboarding');
    navigate('/onboarding');
  };
  
  return (
    <div className="auth-page">
      <AuthTabs mode={mode} onChange={setMode} />
      
      {mode === 'guest' && (
        <GuestLoginForm onSubmit={handleGuestLogin} />
      )}
      
      {mode === 'register' && (
        <RegisterForm onSubmit={handleRegister} />
      )}
      
      {mode === 'login' && (
        <LoginForm onSubmit={handleLogin} />
      )}
    </div>
  );
};
```

## 🔄 2. Eşleşme ve Kuyruk Akışı

### Queue Management
```tsx
// pages/QueuePage.tsx
export const QueuePage = () => {
  const { matchQueue, user, startChat } = useAppStore();
  const [tips, setTips] = useState<string[]>([]);
  const navigate = useNavigate();
  
  useEffect(() => {
    // Join queue on mount
    queueService.join({
      userId: user!.id,
      preferences: user!.preferences
    });
    
    // Listen for match
    const unsubscribe = queueService.onMatch((session) => {
      startChat(session);
      navigate(`/chat/${session.id}`);
    });
    
    // Load tips
    setTips(getTipsForUser(user!));
    
    return () => {
      unsubscribe();
      queueService.leave();
    };
  }, []);
  
  return (
    <div className="queue-page">
      <QueueHeader />
      
      <div className="queue-status">
        <CircularProgress 
          value={matchQueue.position} 
          max={100} 
        />
        <div className="status-text">
          <h2>Eşleşme aranıyor...</h2>
          <p>Sırada {matchQueue.position}. kişisin</p>
          <p>Tahmini bekleme: {matchQueue.estimatedWait}s</p>
        </div>
      </div>
      
      <TipsCarousel tips={tips} />
      
      <div className="queue-actions">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/preferences')}
        >
          ⚙️ Tercihleri Değiştir
        </Button>
        <Button 
          variant="danger" 
          onClick={handleLeaveQueue}
        >
          ❌ İptal Et
        </Button>
      </div>
    </div>
  );
};
```

### Queue Service Implementation
```typescript
// services/queueService.ts
class QueueService {
  private socket: Socket;
  private callbacks: Map<string, Function> = new Map();
  
  constructor() {
    this.socket = io('/queue');
    this.setupEventListeners();
  }
  
  private setupEventListeners() {
    this.socket.on('queue_update', (data) => {
      useAppStore.getState().updateQueue(data);
    });
    
    this.socket.on('match_found', (session) => {
      const callback = this.callbacks.get('match');
      callback?.(session);
    });
    
    this.socket.on('queue_error', (error) => {
      console.error('Queue error:', error);
      useAppStore.getState().setError(error.message);
    });
  }
  
  async join(preferences: MatchPreferences) {
    return new Promise((resolve, reject) => {
      this.socket.emit('join_queue', preferences, (response) => {
        if (response.success) {
          resolve(response.data);
        } else {
          reject(new Error(response.error));
        }
      });
    });
  }
  
  onMatch(callback: (session: ChatSession) => void) {
    this.callbacks.set('match', callback);
    return () => this.callbacks.delete('match');
  }
  
  async leave() {
    this.socket.emit('leave_queue');
  }
  
  async updatePreferences(preferences: MatchPreferences) {
    this.socket.emit('update_preferences', preferences);
  }
}
```

## 💬 3. Chat Flow Implementation

### Chat Page Component
```tsx
// pages/ChatPage.tsx
export const ChatPage = () => {
  const { sessionId } = useParams();
  const { currentSession, endChat } = useAppStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const navigate = useNavigate();
  
  useEffect(() => {
    if (!sessionId || !currentSession) {
      navigate('/queue');
      return;
    }
    
    initializeChat();
    
    return () => {
      cleanupChat();
    };
  }, [sessionId]);
  
  const initializeChat = async () => {
    try {
      // Initialize WebRTC
      const { local, remote } = await chatService.startSession(sessionId!);
      setLocalStream(local);
      setRemoteStream(remote);
      
      // Listen for messages
      chatService.onMessage((message) => {
        setMessages(prev => [...prev, message]);
      });
      
      // Listen for partner disconnect
      chatService.onPartnerDisconnect(() => {
        handlePartnerLeft();
      });
      
    } catch (error) {
      console.error('Failed to initialize chat:', error);
      navigate('/queue');
    }
  };
  
  const handleSendMessage = (text: string) => {
    const message: Message = {
      id: generateId(),
      text,
      sender: 'me',
      timestamp: Date.now()
    };
    
    setMessages(prev => [...prev, message]);
    chatService.sendMessage(sessionId!, text);
  };
  
  const handleSkip = () => {
    chatService.endSession(sessionId!);
    endChat();
    navigate('/rating');
  };
  
  return (
    <div className="chat-page">
      <ChatHeader 
        partner={currentSession?.partner}
        onSkip={handleSkip}
      />
      
      <div className="chat-content">
        <VideoSection 
          localStream={localStream}
          remoteStream={remoteStream}
        />
        
        <ChatSection 
          messages={messages}
          onSendMessage={handleSendMessage}
        />
      </div>
      
      <ChatControls 
        onToggleVideo={() => chatService.toggleVideo()}
        onToggleAudio={() => chatService.toggleAudio()}
        onSkip={handleSkip}
      />
    </div>
  );
};
```

### WebRTC Chat Service
```typescript
// services/chatService.ts
class ChatService {
  private socket: Socket;
  private peerConnection: RTCPeerConnection | null = null;
  private localStream: MediaStream | null = null;
  
  constructor() {
    this.socket = io('/chat');
  }
  
  async startSession(sessionId: string) {
    // Get user media
    this.localStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true
    });
    
    // Create peer connection
    this.peerConnection = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' }
      ]
    });
    
    // Add local stream
    this.localStream.getTracks().forEach(track => {
      this.peerConnection!.addTrack(track, this.localStream!);
    });
    
    // Handle remote stream
    let remoteStream = new MediaStream();
    this.peerConnection.ontrack = (event) => {
      event.streams[0].getTracks().forEach(track => {
        remoteStream.addTrack(track);
      });
    };
    
    // Handle signaling
    this.setupSignaling(sessionId);
    
    return {
      local: this.localStream,
      remote: remoteStream
    };
  }
  
  private setupSignaling(sessionId: string) {
    this.socket.emit('join_session', sessionId);
    
    this.socket.on('offer', async (offer) => {
      await this.peerConnection!.setRemoteDescription(offer);
      const answer = await this.peerConnection!.createAnswer();
      await this.peerConnection!.setLocalDescription(answer);
      this.socket.emit('answer', answer);
    });
    
    this.socket.on('answer', async (answer) => {
      await this.peerConnection!.setRemoteDescription(answer);
    });
    
    this.socket.on('ice-candidate', async (candidate) => {
      await this.peerConnection!.addIceCandidate(candidate);
    });
    
    this.peerConnection!.onicecandidate = (event) => {
      if (event.candidate) {
        this.socket.emit('ice-candidate', event.candidate);
      }
    };
  }
  
  sendMessage(sessionId: string, text: string) {
    this.socket.emit('chat_message', { sessionId, text });
  }
  
  onMessage(callback: (message: Message) => void) {
    this.socket.on('chat_message', callback);
  }
  
  onPartnerDisconnect(callback: () => void) {
    this.socket.on('partner_disconnect', callback);
  }
  
  toggleVideo() {
    if (this.localStream) {
      const videoTrack = this.localStream.getVideoTracks()[0];
      videoTrack.enabled = !videoTrack.enabled;
    }
  }
  
  toggleAudio() {
    if (this.localStream) {
      const audioTrack = this.localStream.getAudioTracks()[0];
      audioTrack.enabled = !audioTrack.enabled;
    }
  }
  
  endSession(sessionId: string) {
    this.socket.emit('end_session', sessionId);
    this.cleanup();
  }
  
  private cleanup() {
    this.peerConnection?.close();
    this.localStream?.getTracks().forEach(track => track.stop());
    this.socket.disconnect();
  }
}
```

## 🎨 4. UI Bileşenleri

### Waiting Animation Component
```tsx
// components/WaitingAnimation.tsx
export const WaitingAnimation = () => {
  return (
    <div className="waiting-animation">
      <div className="pulse-container">
        <div className="pulse pulse-1"></div>
        <div className="pulse pulse-2"></div>
        <div className="pulse pulse-3"></div>
      </div>
      <div className="searching-text">
        <span className="text">Eşleşme aranıyor</span>
        <span className="dots">
          <span>.</span>
          <span>.</span>
          <span>.</span>
        </span>
      </div>
    </div>
  );
};
```

### Tips Carousel Component
```tsx
// components/TipsCarousel.tsx
export const TipsCarousel = ({ tips }: { tips: string[] }) => {
  const [currentTip, setCurrentTip] = useState(0);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTip(prev => (prev + 1) % tips.length);
    }, 3000);
    
    return () => clearInterval(interval);
  }, [tips.length]);
  
  return (
    <div className="tips-carousel">
      <div className="tip-container">
        <div className="tip-icon">💡</div>
        <div className="tip-text">
          {tips[currentTip]}
        </div>
      </div>
      <div className="tip-indicators">
        {tips.map((_, index) => (
          <div 
            key={index}
            className={`indicator ${index === currentTip ? 'active' : ''}`}
            onClick={() => setCurrentTip(index)}
          />
        ))}
      </div>
    </div>
  );
};
```

## 🔧 5. Backend Flow Handlers

### Queue Handler (Node.js + Socket.io)
```typescript
// server/handlers/queueHandler.ts
export class QueueHandler {
  private queue: Map<string, QueueEntry> = new Map();
  private matching = false;
  
  handleJoinQueue(socket: Socket, preferences: MatchPreferences) {
    const entry: QueueEntry = {
      socketId: socket.id,
      userId: socket.userId,
      preferences,
      joinedAt: Date.now()
    };
    
    this.queue.set(socket.id, entry);
    
    // Update queue position
    this.updateQueuePositions();
    
    // Try to find match
    this.tryMatch();
    
    socket.emit('queue_joined', {
      position: this.getPosition(socket.id),
      estimatedWait: this.getEstimatedWait()
    });
  }
  
  private async tryMatch() {
    if (this.matching || this.queue.size < 2) return;
    
    this.matching = true;
    
    const entries = Array.from(this.queue.values());
    
    for (let i = 0; i < entries.length - 1; i++) {
      for (let j = i + 1; j < entries.length; j++) {
        const user1 = entries[i];
        const user2 = entries[j];
        
        if (this.isMatch(user1, user2)) {
          await this.createMatch(user1, user2);
          this.queue.delete(user1.socketId);
          this.queue.delete(user2.socketId);
          break;
        }
      }
    }
    
    this.matching = false;
  }
  
  private isMatch(user1: QueueEntry, user2: QueueEntry): boolean {
    // Simple matching logic
    const prefs1 = user1.preferences;
    const prefs2 = user2.preferences;
    
    // Check age compatibility
    if (prefs1.ageRange && prefs2.age) {
      if (prefs2.age < prefs1.ageRange[0] || prefs2.age > prefs1.ageRange[1]) {
        return false;
      }
    }
    
    // Check interests overlap
    if (prefs1.interests && prefs2.interests) {
      const commonInterests = prefs1.interests.filter(
        interest => prefs2.interests!.includes(interest)
      );
      if (commonInterests.length === 0) return false;
    }
    
    return true;
  }
  
  private async createMatch(user1: QueueEntry, user2: QueueEntry) {
    const sessionId = generateSessionId();
    
    const session: ChatSession = {
      id: sessionId,
      participants: [user1.userId, user2.userId],
      startedAt: Date.now(),
      status: 'active'
    };
    
    // Save to database
    await db.sessions.create(session);
    
    // Notify both users
    io.to(user1.socketId).emit('match_found', {
      sessionId,
      partner: await getUserProfile(user2.userId)
    });
    
    io.to(user2.socketId).emit('match_found', {
      sessionId,
      partner: await getUserProfile(user1.userId)
    });
  }
}
```

Bu implementasyon ile:

### ✅ **Basit ve Anlaşılır Akışlar:**
- Landing → Auth → Queue → Chat → Rating
- Her adım net sorumluluklara sahip
- Kullanıcı her zaman nerede olduğunu biliyor

### ✅ **Teknik Gereksinimler:**
- **WebRTC**: Peer-to-peer video/audio
- **Socket.io**: Real-time messaging ve signaling
- **Zustand**: Basit state management
- **React Router**: Sayfa yönlendirme

### ✅ **Kullanıcı Deneyimi:**
- Bekleme sırasında eğlenceli içerik
- Hızlı geçiş ve skip özellikleri
- Responsive ve mobile-friendly

### ✅ **Moderasyon Desteği:**
- Otomatik AI moderasyon
- Manuel inceleme sistemi
- Kullanıcı rapor mekanizması

Hangi flow'u daha detaylandırmak istiyorsun?
