# 🎥 Yuno Chat - Video Chat Uygulaması

Modern, retro neon temalı video chat uygulaması. Gerçek zamanlı eşleştirme sistemi ve gelişmiş UI/UX özellikleri ile.

## ✨ Özellikler

### 🎯 Ana Özellikler
- **Gerçek Zamanlı Eşleştirme** - Kullanıcıları anında eşleştiren akıllı sistem
- **40 Saniye Timeout** - Hızlı ve etkili match bulma
- **Otomatik Yeniden Bağlantı** - Partner bağlantısı koptuğunda otomatik yeni arama
- **Shared Pool Sistemi** - LocalStorage tabanlı kullanıcı havuzu
- **Retro Neon UI** - Cyberpunk tarzı modern arayüz

### 🎨 UI/UX Özellikleri
- **Responsive Design** - Tüm cihazlarda mükemmel görünüm
- **Glass Morphism** - Modern cam efektli tasarım
- **Neon Animasyonlar** - Göz alıcı geçiş efektleri
- **Dark Theme** - Göz dostu karanlık tema
- **Interactive Elements** - Hover ve click animasyonları

### 🔧 Teknik Özellikler
- **Next.js 16** - Modern React framework
- **TypeScript** - Type-safe geliştirme
- **Tailwind CSS v4** - Utility-first CSS framework
- **WebRTC Ready** - Video/audio streaming için hazır altyapı
- **Supabase Integration** - Backend ve veritabanı desteği

## 🚀 Kurulum

### Gereksinimler
- Node.js 18+ 
- npm veya yarn
- Modern web tarayıcısı

### Adımlar

1. **Repository'yi klonla**
```bash
git clone https://github.com/orhdmr7337/Yuno-chat.git
cd Yuno-chat
```

2. **Web uygulamasını başlat**
```bash
cd yuno-web
npm install
npm run dev
```

3. **Tarayıcıda aç**
```
http://localhost:3000
```

## 📱 Kullanım

### 🎮 Temel Kullanım
1. **Ana Sayfa** - Dashboard'dan başla
2. **Video Chat** - Match aramak için video butonuna bas
3. **Eşleştirme** - 40 saniye içinde partner bulunur
4. **Chat** - Video ve metin chat başlar
5. **Yeniden Bağlantı** - Bağlantı koptuğunda otomatik yeni arama

### 🎯 Match Sistemi
- **Anında Eşleştirme** - Pool'da partner varsa 2 saniye içinde match
- **Akıllı Bekleme** - Pool'da bekleyip yeni kullanıcıları karşıla
- **Timeout Koruması** - 40 saniye sonra otomatik dashboard'a dön
- **Session Management** - Çakışma önleyici session kontrolü

## 🏗️ Proje Yapısı

```
Yuno-Chat/
├── yuno-web/                 # Ana web uygulaması
│   ├── src/
│   │   ├── app/             # Next.js app router
│   │   │   ├── auth/        # Kimlik doğrulama
│   │   │   ├── chat/        # Video chat sistemi
│   │   │   ├── dashboard/   # Ana dashboard
│   │   │   ├── groups/      # Grup chat
│   │   │   ├── messages/    # Mesajlaşma
│   │   │   └── settings/    # Ayarlar
│   │   ├── components/      # Yeniden kullanılabilir bileşenler
│   │   └── lib/            # Utility fonksiyonlar
├── yuno-mobile/             # React Native mobil uygulama
├── yuno-admin/              # Admin paneli
├── docs/                    # Dokümantasyon
├── supabase/               # Backend konfigürasyonu
└── webrtc-server/          # WebRTC signaling server
```

## 🎨 Tema ve Tasarım

### Renk Paleti
- **Primary:** Cyan (#06b6d4) - Ana vurgu rengi
- **Secondary:** Blue (#3b82f6) - İkincil vurgu
- **Accent:** Purple (#8b5cf6) - Özel vurgular
- **Background:** Dark gradients - Koyu tema
- **Glass:** Semi-transparent - Cam efektleri

### Animasyonlar
- **Neon Glow** - Parlayan kenar efektleri
- **Smooth Transitions** - Yumuşak geçişler
- **Hover Effects** - Etkileşimli hover durumları
- **Loading Spinners** - Yükleme animasyonları

## 🔧 Geliştirme

### Komutlar
```bash
# Geliştirme sunucusu
npm run dev

# Production build
npm run build

# Linting
npm run lint

# Type checking
npm run type-check
```

### Teknoloji Stack
- **Frontend:** Next.js, React, TypeScript
- **Styling:** Tailwind CSS, Custom CSS
- **Backend:** Supabase, PostgreSQL
- **Real-time:** WebRTC, Socket.io
- **Deployment:** Vercel, Netlify

## 📋 Özellik Listesi

### ✅ Tamamlanan
- [x] Retro neon UI tasarımı
- [x] Match sistemi (40s timeout)
- [x] Pool management
- [x] Otomatik reconnection
- [x] Chat interface
- [x] Responsive design
- [x] Session management

### 🚧 Geliştirme Aşamasında
- [ ] WebRTC video streaming
- [ ] Gerçek backend entegrasyonu
- [ ] Kullanıcı profilleri
- [ ] Grup chat sistemi
- [ ] Mobil uygulama

### 🔮 Gelecek Özellikler
- [ ] AI moderasyon
- [ ] Video efektleri
- [ ] Ses efektleri
- [ ] Premium özellikler
- [ ] Çoklu dil desteği

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit yapın (`git commit -m 'Add amazing feature'`)
4. Push yapın (`git push origin feature/amazing-feature`)
5. Pull Request açın

## 📄 Lisans

Bu proje MIT lisansı altında lisanslanmıştır. Detaylar için [LICENSE](LICENSE) dosyasına bakın.

## 👨‍💻 Geliştirici

**Orhan Demir** - [@orhdmr7337](https://github.com/orhdmr7337)

## 🙏 Teşekkürler

- Next.js ekibine modern React framework için
- Tailwind CSS ekibine utility-first CSS için
- Supabase ekibine backend hizmetleri için
- Tüm açık kaynak topluluğuna

---

⭐ Bu projeyi beğendiyseniz yıldız vermeyi unutmayın!
