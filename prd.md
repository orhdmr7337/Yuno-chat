# Yuno Chat PRD

## Step 0 – Rakip Analizi Notları
- OmeTV: Reklamsız, ülke ve cinsiyet seçimi, hızlı bağlantı, mobil & web istemcileri.[ref-ometv]
- Chitchat.gg: İlgi alanı filtreleri, arkadaş listesi, gelişmiş güvenlik ve içerik paylaşımı (foto/video/GIF).[ref-chitchat]
- Emerald Chat: 24/7 moderasyon, karma puanı, bot karşıtı önlemler, yaş doğrulama ve ilgi tabanlı eşleştirme.[ref-emerald]
- Azar & benzeri uygulamalar: Tema bazlı sohbet odaları, premium filtreler, canlı etkinlikler (araştırma gerektiriyor).
- Fırsat alanları: AI destekli eşleştirme, temalı oda sistemini Supabase Realtime ile senkron kurgulama, güvenli anonimlik ve chatbot fallback.

## Step 1 – Web Platformu Temel Altyapısı
1. Auth katmanı
   - Supabase Auth ile email+şifre, magic link, Google, Facebook, Apple, telefon (OTP) desteği.
   - Disposable email tespiti için üçüncü parti API (Kickbox Disposable, Debounce vb.) entegrasyonu.
   - RLS politikaları ile kullanıcıya ait profillere sadece kendisinin erişmesi.
2. Kayıt akışı
   - Adım 1: Nickname üretici (kelime + sayı, uygunsuz filtre + raporlama).
   - Adım 2: İlgi alanı & ruh hali tag seçimi (çoktan seçmeli + serbest etiket, AI eşleştirme girdisi).
   - Adım 3: Kamera & mikrofon izin kontrolü, yüz bulanıklaştırma tercihi.
   - Adım 4: Onboarding turu (tema seçimi, güvenlik rehberi kabul kutuları).
3. Login sonrası ana ekran
   - "Flow" seçici: Rastgele eşleşme, tema sohbeti, AI partner, arkadaş listesi.
   - Canlı durum göstergeleri (Supabase Realtime presence kanalları).
   - Moderasyon bildirimleri ve profil tamamlama checklist'i.
4. WebRTC entegrasyonu
   - SFU/MCU olarak üçüncü parti (LiveKit, Daily, Agora) veya Supabase Edge Functions üstünden sinyalleme.
   - Kamera + ses + metin aynı panel: çoklayıcı bileşen (grid, pip). Flutter web istemcisiyle ortak UI kitine bağlanacak.
5. Ödeme & premium kanca (ilerisi)
   - Stripe checkout, premium filtreler ve hızlandırılmış eşleşme.

## Step 2 – Supabase Katmanı
1. Postgres şeması
   - `profiles`: user_id, nickname, avatar, blur_preference, interests jsonb, mood, karma.
   - `match_queue`: user_id, flow_type, target_tags, device_type, tz, status.
   - `sessions`: real-time eşleşme oturumları (room_id, participants, start/end).
   - `chat_events`: text/video/voice metadata, transcript + AI etiketleri.
   - `moderation_flags`: reporter_id, target_id, reason, evidence_url, status.
   - `ai_recommendations`: user_id, vector embedding, preferred_matches.
2. Realtime & Presence
   - `match_queue` için Supabase Realtime kanal aboneliği; Flutter istemcileri presence sinyalleriyle bekleyen kullanıcıları görecek.
   - Oturum state senkronizasyonu (`sessions` tablosu + Edge Function webhook).
3. Dosya & medya
   - Supabase Storage: avatar, blur mask, kısa video snippet (şifrelenmiş).
   - CDN cache, URL imzalama, otomatik temizlik cron'u.
4. Edge Functions
   - Disposable mail kontrolü, moderasyon (NSFW/violence AI servisi), AI eşleştirme skor hesaplama.
   - Stripe webhook, rapor değerlendirme, ban listesi senkronizasyonu.
5. Güvenlik
   - RLS (row level security) kuralları, auditing triggerları.
   - Sign-in rate limiting (Edge Function + Redis/Upstash).
   - Supabase Secrets ile üçüncü parti API anahtar yönetimi.

## Step 3 – Flutter İstemcileri (Web, Android, iOS)
1. Kod tabanı
   - Flutter 3.x, Riverpod/Bloc state management, Supabase Dart SDK.
   - Platform kanalları: WebRTC (flutter_webrtc), yerel bildirimler, in-app purchases (Android/iOS).
2. UI taslakları
   - Tasarım sistemi: Renk tokenları (dark/light), tipografi (Display, Headline, Body), ikon seti.
   - Tema değişimi: Gündüz/Gece + kullanıcı modları (ör. "Chill", "Enerjik").
   - Component library: Flow kartları, avatar stack, mood picker, blur slider.
3. Özellik haritası
   - Web: onboarding wizard, flow seçici, WebRTC paneli, canlı chat, rapor butonu.
   - Android/iOS: push bildirim, haptics, arka plan eşleşme araması, share sheet.
   - Tümü: Nickname generator, AI partner mod, sohbet transkripti (isteğe bağlı).
4. Testing & dağıtım
   - Widget testleri, golden test, integration test (firebase_testlab/bitrise).
   - CI/CD: GitHub Actions → Supabase migrations, Flutter build (web, apk, ipa via codemagic/appflowy).

## Step 4 – Yapay Zekâlı Eşleştirme & Chatbot
1. Eşleştirme pipeline
   - Kullanıcı özellik vektörü (ilgi, ruh hali, geçmiş karma) → Supabase vector eklentisi veya pgvector.
   - Edge Function: skor hesaplama, kuyrukta en uygun adayları bulma.
   - Cold-start: coğrafya + tema + rastgeleleştirme.
2. Moderasyon AI
   - Yüz bulanıklaştırma: istemci tarafı WebGL shader veya server-side ffmpeg filter.
   - Video/görüntü NSFW tespiti (Hive.ai, SightEngine) entegrasyonu.
   - Metin toksisite filtresi (OpenAI moderation API veya Perspective API).
3. Chatbot modu
   - Kullanıcı yalnızsa: LLM tabanlı partner (OpenAI/Groq). Karakter kartları (müzik sever, komedyen vb.).
   - Sohbet özetini Supabase'e kaydetme, kullanıcıya transkript.

## Step 5 – Güvenlik, Anonimlik & Uyumluluk
1. Nickname politikaları, uygunsuz substring kara listesi.
2. Kamera bulanıklaştırma toggle (varsayılan açık). İnsan doğrulaması için onaylı rozet.
3. 18+ yaş doğrulama: üçüncü parti (Persona, Veriff) veya kredi kartı preauth.
4. Kural sözleşmesi, davranış kodu, raporlama akışı (3 raporda otomatik inceleme).
5. KVKK/GDPR uyumu: veri saklama süreleri, silme istekleri, loglama.

## Step 6 – Tema Sohbetleri & Çoklu Kanal Deneyimi
1. Tema odaları: müzik, oyun, dil değişimi, terapi vb. Supabase Realtime kanal ID + UI kart.
2. Multi-modal panel: Video üst, metin alt, emoji & GIF picker, ekran paylaşımı (web) veya dosya gönderme (mobil).
3. Arkadaş listesi & yeniden bağlanma: `friends` tablosu + son görüşme kayıtları.
4. Premium etkinlikler: planlanmış grup odaları, influencer yayınları.

## Step 7 – İlk Kullanıcı Flow'u
1. Landing → CTA "Sohbete Başla" (Flow seçimi öncesi).
2. Auth seçimi: Google/Facebook/Email/Guest (guest kısıtlı, 10 dk deneme).
3. Disposable email kontrolü, magic link gönderimi.
4. Nickname & avatar üretimi (arka plan blur, renk temaları).
5. İlgi & mood seçimi, AI chatbot onayı.
6. Güvenlik rehberi, kamera/ mikrofon testi, blur ayarı.
7. Flow seçimi: rastgele video (varsayılan) veya tematik.
8. Eşleşme bekleme ekranı (progress + ipucu kartları).
9. Eşleşme başarılı → Video panel açılır, yan panelde metin & rapor.
10. Sohbet bitişi → Değerlendirme (thumbs up/down, rapor, favoriye ekle).
11. Sonraki adım önerileri: arkadaş ekle, tema odaya geç, AI partner dene.

## Step 8 – Operasyonel Gereksinimler
1. Observability: Supabase logs, OpenTelemetry, Sentry (Flutter/web) + Logflare entegrasyonu.
2. Analytics: PostHog/Amplitude event şeması (flow seçimleri, drop-off noktaları, moderasyon raporları).
3. Feature flag: Supabase Edge config veya LaunchDarkly (AI partner beta).
4. Roadmap yönetimi: Linear/Jira epics (Auth, Matching, Moderation, Monetization).
5. Dokümantasyon: `docs/` dizini (tech specs, UI kit tokens, moderation playbook).

## Step 9 – Backlog & Sonraki Adımlar
1. UI kit taslaklarının Figma üretimi, Flutter ThemeData aktarımları.
2. Supabase şema migrasyonlarını tanımlayan SQL dosyaları (`supabase/migrations`).
3. AI servis sağlayıcı seçimi (OpenAI, Groq, Anthropic) ve maliyet hesaplaması.
4. Moderasyon ekibi SOP'ları, vardiya planı.
5. Monetizasyon stratejisi: premium abonelik, coin sistemi, reklam (opsiyonel).

[ref-ometv]: https://ome.tv/
[ref-chitchat]: https://www.chitchat.gg/
[ref-emerald]: https://emeraldchat.com/
