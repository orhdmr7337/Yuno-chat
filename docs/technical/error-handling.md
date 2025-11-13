# Yuno Chat - Hata Yönetimi ve Kullanıcı Deneyimi

## 🚨 Hata Kategorileri ve Çözümleri

### 1. Bağlantı Hataları

#### Network Connection Errors
```typescript
interface NetworkError {
  type: 'NETWORK_ERROR';
  code: 'NO_INTERNET' | 'TIMEOUT' | 'DNS_FAILURE';
  message: string;
  retryable: boolean;
  retryAfter?: number; // seconds
}

const networkErrorHandling = {
  NO_INTERNET: {
    title: "İnternet Bağlantısı Yok",
    message: "Lütfen internet bağlantınızı kontrol edin",
    icon: "wifi-off",
    actions: [
      { label: "Tekrar Dene", action: "retry" },
      { label: "Ayarlar", action: "openSettings" }
    ],
    autoRetry: true,
    retryInterval: 5000
  },
  TIMEOUT: {
    title: "Bağlantı Zaman Aşımı",
    message: "Sunucuya bağlanırken zaman aşımı oluştu",
    icon: "clock",
    actions: [
      { label: "Tekrar Dene", action: "retry" },
      { label: "Durum Sayfası", action: "openStatus" }
    ]
  }
};
```

#### WebRTC Connection Errors
```typescript
interface WebRTCError {
  type: 'WEBRTC_ERROR';
  code: 'PERMISSION_DENIED' | 'DEVICE_NOT_FOUND' | 'CONNECTION_FAILED';
  details: {
    camera?: boolean;
    microphone?: boolean;
    deviceId?: string;
  };
}

const webrtcErrorHandling = {
  PERMISSION_DENIED: {
    title: "Kamera/Mikrofon İzni Gerekli",
    message: "Video sohbet için kamera ve mikrofon erişimi gerekli",
    icon: "camera-off",
    actions: [
      { label: "İzin Ver", action: "requestPermissions" },
      { label: "Ayarları Aç", action: "openBrowserSettings" },
      { label: "Sadece Metin", action: "textOnlyMode" }
    ],
    helpText: "Tarayıcınızın adres çubuğundaki kamera simgesine tıklayın"
  },
  DEVICE_NOT_FOUND: {
    title: "Kamera/Mikrofon Bulunamadı",
    message: "Cihazınızda kamera veya mikrofon tespit edilemedi",
    icon: "device-missing",
    actions: [
      { label: "Cihazları Yenile", action: "refreshDevices" },
      { label: "Sadece Ses", action: "audioOnlyMode" },
      { label: "Sadece Metin", action: "textOnlyMode" }
    ]
  }
};
```

### 2. Kullanıcı Hataları

#### Authentication Errors
```typescript
interface AuthError {
  type: 'AUTH_ERROR';
  code: 'INVALID_CREDENTIALS' | 'ACCOUNT_LOCKED' | 'EMAIL_NOT_VERIFIED';
  field?: string;
}

const authErrorHandling = {
  INVALID_CREDENTIALS: {
    title: "Giriş Bilgileri Hatalı",
    message: "Email veya şifre yanlış",
    field: "password",
    actions: [
      { label: "Şifremi Unuttum", action: "resetPassword" },
      { label: "Tekrar Dene", action: "retry" }
    ]
  },
  ACCOUNT_LOCKED: {
    title: "Hesap Geçici Olarak Kilitlendi",
    message: "Çok fazla başarısız giriş denemesi. 15 dakika sonra tekrar deneyin.",
    icon: "lock",
    countdown: 900, // 15 minutes
    actions: [
      { label: "Destek", action: "contactSupport" }
    ]
  },
  EMAIL_NOT_VERIFIED: {
    title: "Email Doğrulanmamış",
    message: "Hesabınızı aktifleştirmek için email adresinizi doğrulayın",
    actions: [
      { label: "Email Gönder", action: "resendVerification" },
      { label: "Email Değiştir", action: "changeEmail" }
    ]
  }
};
```

#### Validation Errors
```typescript
interface ValidationError {
  type: 'VALIDATION_ERROR';
  field: string;
  code: string;
  message: string;
}

const validationErrors = {
  nickname: {
    ALREADY_TAKEN: "Bu nickname zaten kullanılıyor",
    TOO_SHORT: "Nickname en az 3 karakter olmalı",
    TOO_LONG: "Nickname en fazla 20 karakter olabilir",
    INVALID_CHARS: "Sadece harf, rakam ve _ kullanabilirsiniz",
    INAPPROPRIATE: "Bu nickname uygunsuz içerik barındırıyor"
  },
  email: {
    INVALID_FORMAT: "Geçerli bir email adresi girin",
    DISPOSABLE: "Geçici email adresleri kabul edilmiyor",
    ALREADY_EXISTS: "Bu email adresi zaten kayıtlı"
  },
  password: {
    TOO_WEAK: "Şifre en az 8 karakter, 1 büyük harf, 1 rakam içermeli",
    COMMON_PASSWORD: "Bu şifre çok yaygın, daha güvenli bir şifre seçin",
    BREACHED: "Bu şifre veri ihlallerinde tespit edilmiş, değiştirin"
  }
};
```

### 3. Sistem Hataları

#### Server Errors
```typescript
interface ServerError {
  type: 'SERVER_ERROR';
  code: number;
  message: string;
  requestId?: string;
}

const serverErrorHandling = {
  500: {
    title: "Sunucu Hatası",
    message: "Beklenmeyen bir hata oluştu. Tekrar deneyin.",
    icon: "server-error",
    actions: [
      { label: "Tekrar Dene", action: "retry" },
      { label: "Destek", action: "contactSupport" }
    ],
    reportable: true
  },
  503: {
    title: "Servis Geçici Olarak Kullanılamıyor",
    message: "Sunucularımızda bakım yapılıyor. Kısa süre sonra tekrar deneyin.",
    icon: "maintenance",
    actions: [
      { label: "Durum Sayfası", action: "openStatus" }
    ],
    autoRetry: true,
    retryAfter: 60
  },
  429: {
    title: "Çok Fazla İstek",
    message: "Çok hızlı işlem yapıyorsunuz. Lütfen bekleyin.",
    icon: "rate-limit",
    countdown: 30,
    actions: []
  }
};
```

## 🎨 Hata UI Bileşenleri

### Error Toast Component
```tsx
interface ErrorToastProps {
  error: AppError;
  onDismiss: () => void;
  onAction?: (action: string) => void;
}

const ErrorToast: React.FC<ErrorToastProps> = ({ error, onDismiss, onAction }) => {
  return (
    <div className="fixed top-4 right-4 max-w-sm bg-red-50 border border-red-200 rounded-lg shadow-lg p-4 z-50">
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <Icon name={error.icon} className="w-5 h-5 text-red-400" />
        </div>
        <div className="ml-3 flex-1">
          <h3 className="text-sm font-medium text-red-800">
            {error.title}
          </h3>
          <p className="mt-1 text-sm text-red-700">
            {error.message}
          </p>
          {error.actions && error.actions.length > 0 && (
            <div className="mt-3 flex space-x-2">
              {error.actions.map((action, index) => (
                <button
                  key={index}
                  onClick={() => onAction?.(action.action)}
                  className="text-sm bg-red-100 text-red-800 px-3 py-1 rounded hover:bg-red-200"
                >
                  {action.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <button
          onClick={onDismiss}
          className="ml-3 flex-shrink-0 text-red-400 hover:text-red-600"
        >
          <Icon name="x" className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
```

### Error Page Component
```tsx
interface ErrorPageProps {
  error: AppError;
  onRetry?: () => void;
  onGoHome?: () => void;
}

const ErrorPage: React.FC<ErrorPageProps> = ({ error, onRetry, onGoHome }) => {
  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="mb-8">
          <Icon 
            name={error.icon} 
            className="w-24 h-24 text-gray-400 mx-auto mb-4" 
          />
          <h1 className="text-2xl font-bold text-text-primary mb-2">
            {error.title}
          </h1>
          <p className="text-text-secondary">
            {error.message}
          </p>
        </div>

        {error.countdown && (
          <div className="mb-6">
            <CountdownTimer 
              seconds={error.countdown}
              onComplete={() => onRetry?.()}
            />
          </div>
        )}

        <div className="space-y-3">
          {error.actions?.map((action, index) => (
            <button
              key={index}
              onClick={() => handleAction(action.action)}
              className="w-full bg-primary-500 text-white py-3 px-4 rounded-lg hover:bg-primary-600"
            >
              {action.label}
            </button>
          ))}
          
          {onGoHome && (
            <button
              onClick={onGoHome}
              className="w-full bg-gray-100 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-200"
            >
              Ana Sayfaya Dön
            </button>
          )}
        </div>

        {error.helpText && (
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-700">
              💡 {error.helpText}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
```

### Inline Error Component
```tsx
interface InlineErrorProps {
  field: string;
  error?: ValidationError;
}

const InlineError: React.FC<InlineErrorProps> = ({ field, error }) => {
  if (!error) return null;

  return (
    <div className="mt-1 flex items-center text-sm text-red-600">
      <Icon name="alert-circle" className="w-4 h-4 mr-1" />
      <span>{error.message}</span>
    </div>
  );
};
```

## 🔄 Error Recovery Strategies

### Automatic Retry Logic
```typescript
class RetryManager {
  private retryAttempts = new Map<string, number>();
  private maxRetries = 3;
  private baseDelay = 1000; // 1 second

  async executeWithRetry<T>(
    operation: () => Promise<T>,
    errorId: string,
    options?: {
      maxRetries?: number;
      exponentialBackoff?: boolean;
      retryCondition?: (error: any) => boolean;
    }
  ): Promise<T> {
    const attempts = this.retryAttempts.get(errorId) || 0;
    const maxRetries = options?.maxRetries || this.maxRetries;

    try {
      const result = await operation();
      this.retryAttempts.delete(errorId); // Reset on success
      return result;
    } catch (error) {
      if (attempts >= maxRetries) {
        this.retryAttempts.delete(errorId);
        throw error;
      }

      if (options?.retryCondition && !options.retryCondition(error)) {
        throw error;
      }

      this.retryAttempts.set(errorId, attempts + 1);
      
      const delay = options?.exponentialBackoff 
        ? this.baseDelay * Math.pow(2, attempts)
        : this.baseDelay;

      await new Promise(resolve => setTimeout(resolve, delay));
      return this.executeWithRetry(operation, errorId, options);
    }
  }
}
```

### Graceful Degradation
```typescript
interface FeatureFlags {
  videoChat: boolean;
  audioChat: boolean;
  textChat: boolean;
  aiModeration: boolean;
  realTimeTranslation: boolean;
}

class GracefulDegradation {
  private features: FeatureFlags = {
    videoChat: true,
    audioChat: true,
    textChat: true,
    aiModeration: true,
    realTimeTranslation: true
  };

  handleWebRTCFailure() {
    this.features.videoChat = false;
    this.showFallbackMessage("Video sohbet kullanılamıyor, ses sohbetine geçiliyor");
  }

  handleAudioFailure() {
    this.features.audioChat = false;
    this.showFallbackMessage("Ses sohbet kullanılamıyor, metin sohbetine geçiliyor");
  }

  handleAIModerationFailure() {
    this.features.aiModeration = false;
    this.showWarning("Otomatik moderasyon geçici olarak devre dışı");
  }

  getAvailableFeatures(): FeatureFlags {
    return { ...this.features };
  }
}
```

## 📊 Error Tracking ve Analytics

### Error Reporting
```typescript
interface ErrorReport {
  errorId: string;
  type: string;
  message: string;
  stack?: string;
  userId?: string;
  sessionId?: string;
  userAgent: string;
  url: string;
  timestamp: Date;
  context?: Record<string, any>;
}

class ErrorReporter {
  async reportError(error: Error, context?: Record<string, any>) {
    const report: ErrorReport = {
      errorId: generateErrorId(),
      type: error.name,
      message: error.message,
      stack: error.stack,
      userId: getCurrentUserId(),
      sessionId: getSessionId(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      timestamp: new Date(),
      context
    };

    // Send to multiple services
    await Promise.allSettled([
      this.sendToSentry(report),
      this.sendToPostHog(report),
      this.sendToSupabase(report)
    ]);
  }

  private async sendToSentry(report: ErrorReport) {
    Sentry.captureException(new Error(report.message), {
      tags: {
        errorId: report.errorId,
        type: report.type
      },
      extra: report.context
    });
  }

  private async sendToPostHog(report: ErrorReport) {
    posthog.capture('error_occurred', {
      error_id: report.errorId,
      error_type: report.type,
      error_message: report.message,
      ...report.context
    });
  }
}
```

### Error Metrics Dashboard
```typescript
interface ErrorMetrics {
  totalErrors: number;
  errorRate: number; // errors per session
  topErrors: Array<{
    type: string;
    count: number;
    percentage: number;
  }>;
  errorsByFeature: Record<string, number>;
  recoveryRate: number; // percentage of errors that were recovered
}

const errorMetricsQuery = `
  SELECT 
    error_type,
    COUNT(*) as count,
    COUNT(*) * 100.0 / SUM(COUNT(*)) OVER() as percentage
  FROM error_logs 
  WHERE created_at >= NOW() - INTERVAL '24 hours'
  GROUP BY error_type
  ORDER BY count DESC
  LIMIT 10
`;
```

Bu hata yönetimi sistemi ile:

### ✅ Kullanıcı Deneyimi İyileştirmeleri:
- **Anlaşılır hata mesajları** (teknik jargon yok)
- **Actionable solutions** (kullanıcı ne yapabilir?)
- **Graceful degradation** (özellik kaybında alternatif)
- **Auto-recovery** (mümkün olduğunda otomatik düzeltme)

### 📈 Geliştirici Faydaları:
- **Comprehensive tracking** (tüm hatalar loglanır)
- **Context-rich reports** (hata anında durum bilgisi)
- **Performance metrics** (hata oranları, recovery rates)
- **Proactive monitoring** (kritik hatalar için alert)

Hangi hata kategorisini daha detaylandırmak istiyorsun?
