# Yuno Chat - AI Moderasyon Sistemi

## 🤖 AI Moderasyon Mimarisi

### Genel Yapı
```mermaid
graph TB
    A[User Input] --> B{Content Type}
    B -->|Text| C[Text Analysis]
    B -->|Image| D[Image Analysis] 
    B -->|Video| E[Video Analysis]
    B -->|Audio| F[Audio Analysis]
    
    C --> G[OpenAI Moderation]
    C --> H[Perspective API]
    D --> I[Sightengine]
    E --> J[Frame Extraction]
    F --> K[Speech-to-Text]
    
    G --> L[Risk Score]
    H --> L
    I --> L
    J --> I
    K --> C
    
    L --> M{Score > Threshold}
    M -->|Yes| N[Auto Block/Flag]
    M -->|No| O[Allow Content]
    N --> P[Human Review Queue]
```

## 🔧 Supabase Edge Functions

### 1. Text Moderation Function
```typescript
// supabase/functions/moderate-text/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

serve(async (req) => {
  const { text, userId, sessionId } = await req.json()
  
  // OpenAI Moderation
  const openaiResponse = await fetch('https://api.openai.com/v1/moderations', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ input: text })
  })
  
  const openaiResult = await openaiResponse.json()
  const flagged = openaiResult.results[0].flagged
  const categories = openaiResult.results[0].categories
  
  // Calculate risk score
  let riskScore = 0
  if (categories.hate) riskScore += 30
  if (categories.harassment) riskScore += 25
  if (categories.sexual) riskScore += 40
  if (categories.violence) riskScore += 35
  
  const action = riskScore > 50 ? 'block' : riskScore > 25 ? 'flag' : 'allow'
  
  return new Response(JSON.stringify({
    flagged,
    riskScore,
    action,
    categories
  }))
})
```

### 2. Image/Video Moderation
```typescript
// supabase/functions/moderate-media/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

serve(async (req) => {
  const { mediaUrl, type } = await req.json()
  
  // Sightengine API
  const formData = new FormData()
  formData.append('media', mediaUrl)
  formData.append('models', 'nudity,violence,face-attributes')
  formData.append('api_user', Deno.env.get('SIGHTENGINE_USER')!)
  formData.append('api_secret', Deno.env.get('SIGHTENGINE_SECRET')!)
  
  const response = await fetch('https://api.sightengine.com/1.0/check.json', {
    method: 'POST',
    body: formData
  })
  
  const result = await response.json()
  
  // Calculate risk score
  let riskScore = 0
  if (result.nudity?.raw > 0.5) riskScore += 50
  if (result.violence > 0.3) riskScore += 40
  
  const action = riskScore > 60 ? 'block' : riskScore > 30 ? 'flag' : 'allow'
  
  return new Response(JSON.stringify({
    riskScore,
    action,
    details: result
  }))
})
```

## 📊 Moderasyon Dashboard

### Admin Panel Component
```tsx
// components/admin/ModerationDashboard.tsx
export const ModerationDashboard = () => {
  const [flags, setFlags] = useState([])
  const [stats, setStats] = useState({})
  
  return (
    <div className="moderation-dashboard">
      <div className="stats-grid">
        <StatCard title="Pending Reviews" value={stats.pending} />
        <StatCard title="Auto Blocked" value={stats.blocked} />
        <StatCard title="False Positives" value={stats.falsePositives} />
      </div>
      
      <div className="flags-list">
        {flags.map(flag => (
          <FlagCard 
            key={flag.id}
            flag={flag}
            onResolve={handleResolve}
            onDismiss={handleDismiss}
          />
        ))}
      </div>
    </div>
  )
}
```

Bu AI moderasyon sistemi ile güvenli sohbet ortamı sağlanır!
