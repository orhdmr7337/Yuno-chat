# Yuno Chat - Deployment Environments

## 🌍 Environment Overview

### Development
- **Purpose**: Local development ve testing
- **URL**: `http://localhost:3000` (web), `exp://localhost:19000` (mobile)
- **Database**: Local Supabase instance
- **Features**: Hot reload, debug mode, mock data

### Staging
- **Purpose**: Pre-production testing ve QA
- **URL**: `https://staging.yuno-chat.com`
- **Database**: Supabase staging project
- **Features**: Production-like environment, test data

### Production
- **Purpose**: Live kullanıcı trafiği
- **URL**: `https://yuno-chat.com`
- **Database**: Supabase production project
- **Features**: Full monitoring, backup, scaling

## 🔧 Environment Variables

### Shared Variables
```bash
# App Configuration
NEXT_PUBLIC_APP_NAME=Yuno Chat
NEXT_PUBLIC_APP_VERSION=1.0.0
NEXT_PUBLIC_ENVIRONMENT=development|staging|production

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# LiveKit
NEXT_PUBLIC_LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=your-api-key
LIVEKIT_API_SECRET=your-api-secret
```

### Development Only
```bash
# Debug & Development
DEBUG=true
NEXT_PUBLIC_DEBUG_MODE=true
DISABLE_AUTH=false
MOCK_DATA=true

# Local Services
REDIS_URL=redis://localhost:6379
POSTGRES_URL=postgresql://localhost:5432/yuno_chat_dev
```

### Staging Specific
```bash
# Staging Configuration
NEXT_PUBLIC_ENVIRONMENT=staging
NEXT_PUBLIC_API_URL=https://staging-api.yuno-chat.com

# External Services (Test)
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
OPENAI_API_KEY=sk-test-...

# Analytics (Test)
POSTHOG_KEY=phc_test_...
SENTRY_DSN=https://test@sentry.io/...
```

### Production Specific
```bash
# Production Configuration
NEXT_PUBLIC_ENVIRONMENT=production
NEXT_PUBLIC_API_URL=https://api.yuno-chat.com

# External Services (Live)
STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...
OPENAI_API_KEY=sk-live-...

# Analytics (Live)
POSTHOG_KEY=phc_live_...
SENTRY_DSN=https://live@sentry.io/...

# Security
NEXTAUTH_SECRET=your-nextauth-secret
ENCRYPTION_KEY=your-encryption-key
```

## 🚀 Deployment Pipeline

### GitHub Actions Workflow
```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main, staging, develop]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run tests
        run: npm run test
      
      - name: Build application
        run: npm run build
        env:
          NEXT_PUBLIC_SUPABASE_URL: ${{ secrets.SUPABASE_URL }}
          NEXT_PUBLIC_SUPABASE_ANON_KEY: ${{ secrets.SUPABASE_ANON_KEY }}
      
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

### Supabase Migrations
```bash
# Development
supabase db reset
supabase db push

# Staging
supabase link --project-ref staging-project-id
supabase db push

# Production
supabase link --project-ref production-project-id
supabase db push --dry-run  # Preview changes
supabase db push
```

## 📊 Monitoring & Logging

### Application Monitoring
```typescript
// Sentry Configuration
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NEXT_PUBLIC_ENVIRONMENT,
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
});
```

### Database Monitoring
```sql
-- Supabase Dashboard Queries
SELECT 
  schemaname,
  tablename,
  n_tup_ins as inserts,
  n_tup_upd as updates,
  n_tup_del as deletes
FROM pg_stat_user_tables
ORDER BY n_tup_ins DESC;
```

### Performance Metrics
```typescript
// PostHog Analytics
import { PostHog } from 'posthog-js';

const posthog = new PostHog(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
  api_host: 'https://app.posthog.com',
  loaded: (posthog) => {
    if (process.env.NODE_ENV === 'development') posthog.debug();
  }
});
```

## 🔒 Security Configuration

### CORS Settings
```typescript
// next.config.js
module.exports = {
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: 'https://yuno-chat.com' },
          { key: 'Access-Control-Allow-Methods', value: 'GET,POST,PUT,DELETE' },
          { key: 'Access-Control-Allow-Headers', value: 'Content-Type,Authorization' },
        ],
      },
    ];
  },
};
```

### Rate Limiting
```typescript
// middleware.ts
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '10 s'),
});

export async function middleware(request: NextRequest) {
  const ip = request.ip ?? '127.0.0.1';
  const { success } = await ratelimit.limit(ip);
  
  if (!success) {
    return new Response('Too Many Requests', { status: 429 });
  }
}
```

## 📱 Mobile Deployment

### Expo EAS Build
```json
// eas.json
{
  "cli": {
    "version": ">= 3.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "channel": "preview"
    },
    "production": {
      "channel": "production"
    }
  },
  "submit": {
    "production": {
      "ios": {
        "appleId": "your-apple-id",
        "ascAppId": "your-app-store-connect-id"
      },
      "android": {
        "serviceAccountKeyPath": "./google-service-account.json",
        "track": "production"
      }
    }
  }
}
```

### Build Commands
```bash
# Development build
eas build --platform all --profile development

# Preview build (TestFlight/Internal Testing)
eas build --platform all --profile preview

# Production build
eas build --platform all --profile production

# Submit to stores
eas submit --platform all --profile production
```

## 🔄 Backup & Recovery

### Database Backups
```bash
# Automated daily backups (Supabase)
# Configured in Supabase Dashboard -> Settings -> Database

# Manual backup
supabase db dump --file backup-$(date +%Y%m%d).sql

# Restore from backup
supabase db reset
psql -h db.your-project.supabase.co -U postgres -d postgres -f backup.sql
```

### File Storage Backups
```typescript
// Supabase Storage backup script
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(url, key);

async function backupStorage() {
  const { data: files } = await supabase.storage
    .from('avatars')
    .list();
    
  // Download and backup files to external storage
}
```

---

**Sonraki:** [CI/CD Pipeline](./cicd.md)
