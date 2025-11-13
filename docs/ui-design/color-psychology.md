# Yuno Chat - Renk Psikolojisi ve UI Stratejisi

## 🎨 Renk Psikolojisi Temelli Tasarım

### 🧠 Renklerin Psikolojik Etkileri

#### Mavi Tonları (Ana Renk)
```css
:root {
  --trust-blue: #0ea5e9;      /* Güven, sakinlik, profesyonellik */
  --deep-blue: #0c4a6e;       /* Güvenilirlik, istikrar */
  --light-blue: #e0f2fe;      /* Temizlik, açıklık */
}
```
**Neden Mavi?**
- Video chat uygulamalarında güven çok kritik
- Sakinleştirici etki (gerginliği azaltır)
- Evrensel olarak pozitif algılanır
- Teknoloji sektöründe standart

#### Accent Renkleri (Duygusal Tetikleyiciler)
```css
:root {
  /* Pozitif Etkileşimler */
  --success-green: #10b981;   /* Başarı, onay, güvenlik */
  --warm-orange: #f59e0b;     /* Enerji, heyecan, arkadaşlık */
  
  /* Dikkat Çekici */
  --vibrant-purple: #8b5cf6;  /* Yaratıcılık, premium hissi */
  --playful-pink: #ec4899;    /* Eğlence, romantizm, gençlik */
  
  /* Uyarı ve Tehlike */
  --warning-amber: #f59e0b;   /* Dikkat, uyarı */
  --danger-red: #ef4444;      /* Tehlike, durdur, rapor */
}
```

### 🌓 Dark/Light Mode Stratejisi

#### Light Mode (Gündüz Kullanımı)
```css
[data-theme="light"] {
  /* Backgrounds */
  --bg-primary: #ffffff;      /* Ana arka plan */
  --bg-secondary: #f8fafc;    /* Kart arka planları */
  --bg-tertiary: #f1f5f9;     /* Input alanları */
  
  /* Text */
  --text-primary: #0f172a;    /* Ana metin */
  --text-secondary: #475569;  /* Yardımcı metin */
  --text-muted: #94a3b8;      /* Placeholder, disabled */
  
  /* Borders */
  --border-light: #e2e8f0;    /* Hafif ayırıcılar */
  --border-medium: #cbd5e1;   /* Belirgin ayırıcılar */
}
```

#### Dark Mode (Gece Kullanımı)
```css
[data-theme="dark"] {
  /* OLED-friendly deep blacks */
  --bg-primary: #000000;      /* True black (OLED için) */
  --bg-secondary: #0f172a;    /* Kart arka planları */
  --bg-tertiary: #1e293b;     /* Input alanları */
  
  /* High contrast text */
  --text-primary: #f1f5f9;    /* Ana metin */
  --text-secondary: #cbd5e1;  /* Yardımcı metin */
  --text-muted: #64748b;      /* Placeholder */
  
  /* Subtle borders */
  --border-light: #334155;    /* Hafif ayırıcılar */
  --border-medium: #475569;   /* Belirgin ayırıcılar */
  
  /* Neon accents for dark mode */
  --accent-neon-blue: #00d4ff;
  --accent-neon-purple: #a855f7;
  --accent-neon-green: #00ff88;
}
```

### 🎭 Tema Modları (Premium)

#### Cyberpunk Theme
```css
[data-theme="cyberpunk"] {
  --bg-primary: #0a0a0a;
  --bg-secondary: #1a0d1a;
  --accent-primary: #ff0080;
  --accent-secondary: #00ffff;
  --text-glow: 0 0 10px currentColor;
}
```

#### Ocean Theme
```css
[data-theme="ocean"] {
  --bg-primary: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  --accent-primary: #4fd1c7;
  --accent-secondary: #81e6d9;
}
```

#### Sunset Theme
```css
[data-theme="sunset"] {
  --bg-primary: linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #fecfef 100%);
  --accent-primary: #ff6b6b;
  --accent-secondary: #ffa726;
}
```

## ⚙️ Ayarlar Sayfası Detaylı Tasarımı

### 📱 Ayarlar Kategorileri

#### 1. Profil ve Gizlilik
```typescript
interface ProfileSettings {
  // Temel Bilgiler
  nickname: string;
  avatar: string;
  bio?: string;
  
  // Gizlilik
  blur_face: boolean;
  show_location: boolean;
  allow_screenshots: boolean;
  
  // Görünürlük
  online_status: 'visible' | 'invisible' | 'away';
  profile_visibility: 'public' | 'friends' | 'private';
}
```

**UI Bileşenleri:**
- Avatar upload (crop, filter options)
- Nickname generator button
- Bio character counter (150 char limit)
- Toggle switches (iOS style)
- Privacy explanation tooltips

#### 2. Eşleştirme Tercihleri
```typescript
interface MatchingPreferences {
  // Demografik Filtreler
  age_range: [number, number];
  gender_preference: 'any' | 'male' | 'female' | 'non-binary';
  location_radius: number; // km
  
  // İlgi Alanları
  interests: string[];
  mood_preference: string[];
  
  // Davranış
  auto_skip_inappropriate: boolean;
  require_verified_users: boolean;
  block_reported_users: boolean;
}
```

**UI Bileşenleri:**
- Range slider (yaş aralığı)
- Multi-select chips (ilgi alanları)
- Map radius selector
- Verification badge toggle

#### 3. Bildirim Ayarları
```typescript
interface NotificationSettings {
  // Push Notifications
  match_found: boolean;
  friend_request: boolean;
  message_received: boolean;
  
  // Email Notifications
  weekly_summary: boolean;
  security_alerts: boolean;
  promotional_emails: boolean;
  
  // In-App
  sound_effects: boolean;
  vibration: boolean;
  notification_preview: boolean;
}
```

#### 4. Video ve Ses Ayarları
```typescript
interface MediaSettings {
  // Video
  camera_quality: 'auto' | 'low' | 'medium' | 'high';
  default_camera: 'front' | 'back';
  video_effects: boolean;
  
  // Audio
  noise_cancellation: boolean;
  echo_cancellation: boolean;
  microphone_sensitivity: number; // 0-100
  
  // Bandwidth
  data_saver_mode: boolean;
  wifi_only_hd: boolean;
}
```

#### 5. Güvenlik ve Moderasyon
```typescript
interface SecuritySettings {
  // Hesap Güvenliği
  two_factor_enabled: boolean;
  login_alerts: boolean;
  session_timeout: number; // minutes
  
  // Moderasyon
  auto_report_inappropriate: boolean;
  content_filter_level: 'strict' | 'moderate' | 'minimal';
  block_list: string[];
  
  // Veri
  data_retention_period: number; // days
  analytics_sharing: boolean;
}
```

### 🎨 Ayarlar UI Komponenti

```tsx
// Settings Page Component
const SettingsPage = () => {
  return (
    <ScrollView className="bg-bg-primary">
      {/* Header */}
      <View className="px-6 py-4 border-b border-border-light">
        <Text className="text-2xl font-bold text-text-primary">
          Ayarlar
        </Text>
      </View>

      {/* Settings Sections */}
      <SettingsSection 
        title="Profil ve Gizlilik"
        icon="user"
        items={[
          {
            label: "Profil Bilgileri",
            component: <ProfileEditor />,
            description: "Nickname, avatar ve bio düzenle"
          },
          {
            label: "Yüz Bulanıklaştırma",
            component: <Toggle value={blurFace} onChange={setBlurFace} />,
            description: "Kamerada yüzünü otomatik bulanıklaştır"
          }
        ]}
      />

      <SettingsSection 
        title="Eşleştirme"
        icon="heart"
        items={[
          {
            label: "Yaş Aralığı",
            component: <RangeSlider min={18} max={65} value={ageRange} />,
            description: "Eşleşmek istediğin yaş aralığı"
          },
          {
            label: "İlgi Alanları",
            component: <InterestSelector interests={interests} />,
            description: "Ortak ilgi alanlarına göre eşleş"
          }
        ]}
      />
    </ScrollView>
  );
};
```

## 🚨 Hata Yönetimi ve Kullanıcı Deneyimi

### 📋 Hata Kategorileri

#### 1. Bağlantı Hataları
```typescript
interface ConnectionError {
  type: 'network' | 'webrtc' | 'server';
  message: string;
  recovery_action: string;
  retry_count: number;
}

const connectionErrors = {
  network: {
    title: "Bağlantı Sorunu",
    message: "İnternet bağlantınızı kontrol edin",
    action: "Tekrar Dene",
    icon: "wifi-off"
  },
  webrtc: {
    title: "Video Bağlantısı Kurulamadı",
    message: "Kamera ve mikrofon izinlerini kontrol edin",
    action: "İzinleri Kontrol Et",
    icon: "video-off"
  }
};
```

#### 2. Kullanıcı Hataları
```typescript
const userErrors = {
  nickname_taken: {
    title: "Bu nickname kullanılıyor",
    message: "Farklı bir nickname seçin veya önerileri deneyin",
    suggestions: ["PurpleFox29", "CoolCat42", "StarGazer88"]
  },
  inappropriate_content: {
    title: "Uygunsuz İçerik Tespit Edildi",
    message: "Lütfen topluluk kurallarına uygun davranın",
    action: "Kuralları Oku"
  }
};
```

### 🎯 Kullanıcı Onboarding Akışı

#### Adım 1: Hoş Geldin Ekranı
```tsx
const WelcomeScreen = () => (
  <View className="flex-1 bg-gradient-to-br from-primary-500 to-purple-600">
    <View className="flex-1 justify-center items-center px-8">
      <Image source={logo} className="w-24 h-24 mb-8" />
      <Text className="text-4xl font-bold text-white mb-4">
        Yuno Chat
      </Text>
      <Text className="text-lg text-white/80 text-center mb-12">
        Dünya çapında yeni insanlarla tanış, sohbet et, arkadaş ol
      </Text>
      
      <Button 
        variant="secondary" 
        size="lg" 
        className="w-full mb-4"
        onPress={() => navigate('signup')}
      >
        Başlayalım
      </Button>
      
      <TouchableOpacity onPress={() => navigate('signin')}>
        <Text className="text-white/60">
          Zaten hesabın var mı? Giriş yap
        </Text>
      </TouchableOpacity>
    </View>
  </View>
);
```

#### Adım 2: Nickname Oluşturma
```tsx
const NicknameScreen = () => {
  const [nickname, setNickname] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  
  return (
    <View className="flex-1 bg-bg-primary px-6">
      <ProgressBar step={1} total={5} />
      
      <Text className="text-2xl font-bold text-text-primary mt-8 mb-4">
        Kendine bir nickname seç
      </Text>
      
      <TextInput
        value={nickname}
        onChangeText={setNickname}
        placeholder="Örn: PurpleFox28"
        className="border border-border-medium rounded-lg p-4 mb-4"
      />
      
      <Button 
        variant="ghost" 
        onPress={generateNickname}
        className="mb-6"
      >
        🎲 Rastgele Oluştur
      </Button>
      
      {suggestions.length > 0 && (
        <View>
          <Text className="text-text-secondary mb-3">Öneriler:</Text>
          <View className="flex-row flex-wrap gap-2">
            {suggestions.map(suggestion => (
              <Chip 
                key={suggestion}
                onPress={() => setNickname(suggestion)}
              >
                {suggestion}
              </Chip>
            ))}
          </View>
        </View>
      )}
    </View>
  );
};
```

## 📚 Eksik Dokümantasyon Alanları

### 1. Teknik Dokümantasyon
```markdown
docs/
├── technical/
│   ├── webrtc-implementation.md     # LiveKit entegrasyon detayları
│   ├── ai-moderation-guide.md       # AI moderasyon algoritmaları
│   ├── performance-optimization.md  # Performans best practices
│   └── security-checklist.md        # Güvenlik kontrol listesi
```

### 2. Kullanıcı Dokümantasyonu
```markdown
docs/user-guides/
├── getting-started.md               # Yeni kullanıcı rehberi
├── safety-guidelines.md             # Güvenlik kuralları
├── troubleshooting.md               # Sorun giderme
└── community-rules.md               # Topluluk kuralları
```

### 3. Geliştirici Dokümantasyonu
```markdown
docs/development/
├── contributing.md                  # Katkıda bulunma rehberi
├── code-style-guide.md             # Kod yazım kuralları
├── testing-strategy.md             # Test stratejisi
└── release-process.md              # Sürüm çıkarma süreci
```

## 🔄 Sonraki Adımlar ve Öncelikler

### Yüksek Öncelik
1. **Database migration dosyaları** oluştur
2. **Monorepo yapısını** kur (Turborepo)
3. **Auth flow wireframe'leri** çiz
4. **Component library** başlangıcını yap

### Orta Öncelik
1. **WebRTC PoC** geliştir
2. **AI moderasyon** servis entegrasyonu
3. **Payment system** detaylandır
4. **Mobile app** store setup

### Düşük Öncelik
1. **Analytics** dashboard tasarımı
2. **Admin panel** wireframe'leri
3. **Marketing** landing page
4. **Legal** dokümantasyon (ToS, Privacy)

Hangi alanı öncelemek istiyorsun? Renk sistemi implementasyonuna mı, ayarlar sayfası tasarımına mı, yoksa eksik dokümantasyonları tamamlamaya mı odaklanalım?
