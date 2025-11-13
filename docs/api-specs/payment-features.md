# Yuno Chat - Ödeme Sistemi ve Premium Özellikler

## 💳 Ödeme Altyapısı Önerisi

### 🎯 Hibrit Yaklaşım (Önerilen)
**Stripe + Platform Store Entegrasyonu**

```typescript
interface PaymentProvider {
  web: 'stripe';           // Web için Stripe
  ios: 'app_store';        // iOS için App Store
  android: 'google_play';  // Android için Google Play
}
```

### Avantajları:
- **Web**: Stripe ile düşük komisyon (%2.9 + $0.30)
- **Mobile**: Store policy uyumu, kullanıcı güveni
- **Tek backend**: Tüm platformlar için unified subscription management

## 💎 Premium Özellik Katmanları

### 🆓 Free Tier
- Günlük 10 eşleşme limiti
- Temel filtreler (cinsiyet, yaş aralığı)
- Standart tema
- Reklam gösterimi
- AI partner: 5 dakika/gün

### ⭐ Premium ($9.99/ay)
- Sınırsız eşleşme
- Gelişmiş filtreler (konum, ilgi alanı, karma puanı)
- Reklamsız deneyim
- Özel temalar ve avatarlar
- AI partner: 30 dakika/gün
- Arkadaş listesi (50 kişi)
- Yeniden bağlanma özelliği

### 💎 VIP ($19.99/ay)
- Premium'un tüm özellikleri
- Öncelikli eşleştirme (2x hızlı)
- VIP odalar ve etkinlikler
- Sınırsız AI partner
- Gelişmiş moderasyon koruması
- Özel rozet ve profil efektleri
- Arkadaş listesi (200 kişi)
- Video kalitesi artırma

### 🌟 Creator ($49.99/ay)
- VIP'in tüm özellikleri
- Kendi tema odanı oluştur
- Follower sistemi
- Tip alma özelliği
- Analytics dashboard
- Özel moderasyon araçları
- Brand partnership fırsatları

## 🔧 Teknik Implementasyon

### Stripe Web Entegrasyonu
```typescript
// Subscription oluşturma
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function createSubscription(
  customerId: string,
  priceId: string
) {
  const subscription = await stripe.subscriptions.create({
    customer: customerId,
    items: [{ price: priceId }],
    payment_behavior: 'default_incomplete',
    payment_settings: { save_default_payment_method: 'on_subscription' },
    expand: ['latest_invoice.payment_intent'],
  });

  return {
    subscriptionId: subscription.id,
    clientSecret: subscription.latest_invoice?.payment_intent?.client_secret,
  };
}
```

### iOS App Store Connect
```swift
// StoreKit 2 entegrasyonu
import StoreKit

@MainActor
class PurchaseManager: ObservableObject {
    private let productIds = [
        "yuno_chat_premium_monthly",
        "yuno_chat_vip_monthly",
        "yuno_chat_creator_monthly"
    ]
    
    func purchase(_ product: Product) async throws {
        let result = try await product.purchase()
        
        switch result {
        case .success(let verification):
            // Backend'e transaction gönder
            await syncWithBackend(verification)
        case .userCancelled:
            break
        case .pending:
            break
        @unknown default:
            break
        }
    }
}
```

### Android Google Play Billing
```kotlin
// Google Play Billing Library
class BillingManager(private val activity: Activity) {
    private val billingClient = BillingClient.newBuilder(activity)
        .setListener(purchaseUpdateListener)
        .enablePendingPurchases()
        .build()

    private val purchaseUpdateListener = PurchasesUpdatedListener { billingResult, purchases ->
        if (billingResult.responseCode == BillingClient.BillingResponseCode.OK && purchases != null) {
            for (purchase in purchases) {
                handlePurchase(purchase)
            }
        }
    }
}
```

## 💰 Ek Gelir Modelleri

### 🎁 Sanal Hediyeler
```typescript
interface VirtualGift {
  id: string;
  name: string;
  price: number; // credits
  animation: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

const gifts = [
  { id: 'coffee', name: '☕ Kahve', price: 10, rarity: 'common' },
  { id: 'rose', name: '🌹 Gül', price: 25, rarity: 'rare' },
  { id: 'diamond', name: '💎 Elmas', price: 100, rarity: 'legendary' }
];
```

### 🪙 Credit Sistemi
- **1 Credit = $0.10**
- Minimum satın alma: 100 credit ($10)
- Bonus sistemleri:
  - 500 credit → +50 bonus
  - 1000 credit → +150 bonus
  - 2500 credit → +500 bonus

### 🎨 Kozmetik Mağaza
```typescript
interface CosmeticItem {
  category: 'avatar' | 'theme' | 'effect' | 'frame';
  price: number; // credits veya premium currency
  duration?: number; // geçici itemler için (gün)
  exclusive?: boolean; // sadece premium üyeler
}

const cosmeticStore = [
  {
    category: 'avatar',
    items: [
      { name: 'Neon Avatar', price: 50, exclusive: false },
      { name: 'VIP Golden Frame', price: 100, exclusive: true }
    ]
  },
  {
    category: 'theme',
    items: [
      { name: 'Cyberpunk Theme', price: 75, duration: 30 },
      { name: 'Ocean Breeze', price: 60, duration: 30 }
    ]
  }
];
```

## 🔒 Güvenlik ve Fraud Prevention

### Ödeme Güvenliği
```typescript
// Webhook signature verification
import crypto from 'crypto';

export function verifyStripeWebhook(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload, 'utf8')
    .digest('hex');
    
  return crypto.timingSafeEqual(
    Buffer.from(signature, 'hex'),
    Buffer.from(expectedSignature, 'hex')
  );
}
```

### Fraud Detection
```typescript
interface FraudCheck {
  userId: string;
  ipAddress: string;
  deviceFingerprint: string;
  paymentMethod: string;
  amount: number;
  riskScore: number; // 0-100
}

async function assessFraudRisk(payment: FraudCheck): Promise<'allow' | 'review' | 'block'> {
  // Multiple payment methods in short time
  // Unusual spending patterns
  // Geographic inconsistencies
  // Device/IP reputation
  
  if (payment.riskScore > 80) return 'block';
  if (payment.riskScore > 50) return 'review';
  return 'allow';
}
```

## 📊 Analytics ve Metrics

### Revenue Tracking
```typescript
interface RevenueMetrics {
  mrr: number; // Monthly Recurring Revenue
  arr: number; // Annual Recurring Revenue
  churn_rate: number;
  ltv: number; // Lifetime Value
  cac: number; // Customer Acquisition Cost
  conversion_rate: number;
}

// PostHog/Amplitude events
const trackPurchase = (userId: string, plan: string, amount: number) => {
  analytics.track('Purchase Completed', {
    user_id: userId,
    plan_type: plan,
    amount: amount,
    currency: 'USD',
    payment_method: 'stripe'
  });
};
```

### A/B Testing
```typescript
// Pricing experiments
const pricingExperiment = {
  'premium_price_test': {
    control: '$9.99',
    variant_a: '$7.99',
    variant_b: '$12.99'
  }
};
```

## 🌍 Uluslararası Ödeme Desteği

### Bölgesel Fiyatlandırma
```typescript
const regionalPricing = {
  'US': { premium: 9.99, vip: 19.99, currency: 'USD' },
  'TR': { premium: 299, vip: 599, currency: 'TRY' },
  'IN': { premium: 699, vip: 1399, currency: 'INR' },
  'BR': { premium: 49.99, vip: 99.99, currency: 'BRL' }
};
```

### Yerel Ödeme Yöntemleri
- **Türkiye**: Papara, İyzico, BKM Express
- **Hindistan**: UPI, Paytm, Razorpay
- **Brezilya**: PIX, Boleto
- **Avrupa**: SEPA, iDEAL, Sofort

## 🎯 Önerilen Implementasyon Sırası

### Faz 1: Temel Ödeme (4 hafta)
1. Stripe web entegrasyonu
2. Temel premium özellikler
3. Subscription management
4. Webhook handling

### Faz 2: Mobile Stores (6 hafta)
1. iOS App Store Connect
2. Android Google Play
3. Cross-platform subscription sync
4. Receipt validation

### Faz 3: Gelişmiş Özellikler (8 hafta)
1. Credit sistemi
2. Sanal hediyeler
3. Kozmetik mağaza
4. Regional pricing

### Faz 4: Optimizasyon (ongoing)
1. Fraud prevention
2. A/B testing
3. Analytics derinleştirme
4. Conversion optimization

## 💡 Ek Özellik Önerileri

### 🎪 Etkinlik Sistemi
- Haftalık premium etkinlikler
- Özel konuk konuşmacılar
- Tema geceler (müzik, sanat, teknoloji)
- Ticket satışı (premium üyeler indirimli)

### 🏆 Gamification
- Günlük/haftalık görevler
- Achievement sistemi
- Leaderboard (karma, sohbet süresi)
- Seasonal events ve ödüller

### 🤝 Referral Program
- Arkadaş davet et → 1 hafta premium kazan
- Ödeme yapan referral → 1 ay premium kazan
- Multi-level referral sistemi

Hangi alanı öncelemek istiyorsun? Stripe entegrasyonuna mı başlayalım, yoksa premium özellik detaylarını mı derinleştirelim?
