# Yuno Chat - Design System

## 🎨 Renk Paleti

### Primary Colors
```css
:root {
  /* Brand Colors */
  --primary-50: #f0f9ff;
  --primary-100: #e0f2fe;
  --primary-500: #0ea5e9;
  --primary-600: #0284c7;
  --primary-900: #0c4a6e;
  
  /* Accent Colors */
  --accent-purple: #8b5cf6;
  --accent-pink: #ec4899;
  --accent-green: #10b981;
  --accent-orange: #f59e0b;
}
```

### Semantic Colors
```css
:root {
  /* Status Colors */
  --success: #10b981;
  --warning: #f59e0b;
  --error: #ef4444;
  --info: #3b82f6;
  
  /* Neutral Colors */
  --gray-50: #f9fafb;
  --gray-100: #f3f4f6;
  --gray-500: #6b7280;
  --gray-900: #111827;
}
```

### Dark Mode
```css
[data-theme="dark"] {
  --bg-primary: #0f172a;
  --bg-secondary: #1e293b;
  --text-primary: #f1f5f9;
  --text-secondary: #94a3b8;
}
```

## 📝 Typography

### Font Stack
```css
:root {
  --font-display: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-body: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', monospace;
}
```

### Type Scale
```css
:root {
  /* Headings */
  --text-xs: 0.75rem;    /* 12px */
  --text-sm: 0.875rem;   /* 14px */
  --text-base: 1rem;     /* 16px */
  --text-lg: 1.125rem;   /* 18px */
  --text-xl: 1.25rem;    /* 20px */
  --text-2xl: 1.5rem;    /* 24px */
  --text-3xl: 1.875rem;  /* 30px */
  --text-4xl: 2.25rem;   /* 36px */
}
```

## 🎯 Component Tokens

### Spacing
```css
:root {
  --space-1: 0.25rem;   /* 4px */
  --space-2: 0.5rem;    /* 8px */
  --space-3: 0.75rem;   /* 12px */
  --space-4: 1rem;      /* 16px */
  --space-6: 1.5rem;    /* 24px */
  --space-8: 2rem;      /* 32px */
  --space-12: 3rem;     /* 48px */
  --space-16: 4rem;     /* 64px */
}
```

### Border Radius
```css
:root {
  --radius-sm: 0.25rem;   /* 4px */
  --radius-md: 0.5rem;    /* 8px */
  --radius-lg: 0.75rem;   /* 12px */
  --radius-xl: 1rem;      /* 16px */
  --radius-full: 9999px;
}
```

### Shadows
```css
:root {
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1);
  --shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.1);
}
```

## 🧩 Component Library

### Button Variants
```tsx
// Primary Button
<Button variant="primary" size="md">
  Sohbete Başla
</Button>

// Secondary Button  
<Button variant="secondary" size="sm">
  İptal
</Button>

// Ghost Button
<Button variant="ghost" size="lg">
  Geç
</Button>
```

### Avatar Component
```tsx
<Avatar 
  src="/avatar.jpg"
  fallback="YC"
  size="lg"
  status="online"
  blur={false}
/>
```

### Chat Bubble
```tsx
<ChatBubble
  message="Merhaba!"
  timestamp="14:30"
  isOwn={true}
  status="sent"
/>
```

## 📱 Responsive Breakpoints

```css
:root {
  --breakpoint-sm: 640px;   /* Mobile */
  --breakpoint-md: 768px;   /* Tablet */
  --breakpoint-lg: 1024px;  /* Desktop */
  --breakpoint-xl: 1280px;  /* Large Desktop */
}
```

## 🎭 Theme Modes

### Light Mode (Default)
- Clean, minimal interface
- High contrast for accessibility
- Soft shadows and borders

### Dark Mode
- OLED-friendly deep blacks
- Reduced eye strain
- Neon accent colors

### Custom Themes (Premium)
- **Neon**: Cyberpunk-inspired colors
- **Pastel**: Soft, calming palette  
- **Ocean**: Blue-green gradient theme
- **Sunset**: Warm orange-pink theme

## 🔧 Implementation

### CSS Custom Properties
```css
/* Global tokens */
@import './tokens/colors.css';
@import './tokens/typography.css';
@import './tokens/spacing.css';

/* Component styles */
@import './components/button.css';
@import './components/avatar.css';
@import './components/chat.css';
```

### React Native (NativeWind)
```tsx
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          500: '#0ea5e9',
          900: '#0c4a6e',
        }
      }
    }
  }
}
```

---

**Sonraki:** [Component Specs](./components.md)
