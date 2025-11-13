'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

type AuthMode = 'login' | 'register' | 'guest' | 'forgot-password'

export default function AuthPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [mode, setMode] = useState<AuthMode>(
    (searchParams.get('mode') as AuthMode) || 'login'
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Clear any existing user data on auth page load
  useEffect(() => {
    localStorage.removeItem('demo_user')
  }, [])

  const handleLogin = async (data: { email: string; password: string }) => {
    setLoading(true)
    setError(null)
    
    try {
      // TODO: Supabase auth entegrasyonu
      console.log('Login:', data)
      
      // Mock validation - gerçek auth'ta Supabase'den gelecek
      if (data.email === 'wrong@email.com') {
        setError('Bu email adresi kayıtlı değil. Lütfen doğru email adresini girin.')
        setLoading(false)
        return
      }
      
      if (data.password === 'wrongpassword') {
        setError('Şifre hatalı. Lütfen doğru şifrenizi girin.')
        setLoading(false)
        return
      }
      
      // Mock successful login - create demo user
      const demoUser = {
        id: '550e8400-e29b-41d4-a716-446655440001',
        nickname: 'DemoUser',
        karma: 1250,
        interests: ['music', 'gaming', 'travel', 'movies'],
        mood: 'happy',
        is_premium: true
      }
      
      localStorage.setItem('demo_user', JSON.stringify(demoUser))
      console.log('Login successful - Demo user created')
      
      setTimeout(() => {
        router.push('/dashboard')
      }, 1000)
    } catch (err) {
      setError('Giriş yapılırken bir hata oluştu')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (data: { 
    email: string
    password: string
    nickname: string
  }) => {
    setLoading(true)
    setError(null)
    
    try {
      // TODO: Supabase auth entegrasyonu
      console.log('Register:', data)
      
      // Mock validation - gerçek auth'ta Supabase'den gelecek
      if (data.email === 'existing@email.com') {
        setError('Bu email adresi zaten kayıtlı. Lütfen farklı bir email kullanın.')
        setLoading(false)
        return
      }
      
      if (data.nickname === 'existinguser') {
        setError('Bu kullanıcı adı zaten alınmış. Lütfen farklı bir kullanıcı adı seçin.')
        setLoading(false)
        return
      }
      
      if (data.password.length < 6) {
        setError('Şifre en az 6 karakter olmalıdır.')
        setLoading(false)
        return
      }
      
      // Mock successful registration - create demo user and redirect to dashboard
      const demoUser = {
        id: '550e8400-e29b-41d4-a716-446655440001',
        nickname: data.nickname,
        karma: 100,
        interests: ['music', 'gaming'],
        mood: 'happy',
        is_premium: false
      }
      
      localStorage.setItem('demo_user', JSON.stringify(demoUser))
      console.log('Registration successful - Demo user created')
      
      setTimeout(() => {
        router.push('/dashboard')
      }, 1000)
    } catch (err) {
      setError('Kayıt olurken bir hata oluştu')
    } finally {
      setLoading(false)
    }
  }

  const handleGuestLogin = async () => {
    setLoading(true)
    setError(null)
    
    try {
      // Create demo user and save to localStorage
      const demoUser = {
        id: '550e8400-e29b-41d4-a716-446655440001',
        nickname: 'DemoUser',
        karma: 1250,
        interests: ['music', 'gaming', 'travel', 'movies'],
        mood: 'happy',
        is_premium: true
      }
      
      localStorage.setItem('demo_user', JSON.stringify(demoUser))
      console.log('Guest login - Demo user created')
      
      // Redirect to dashboard
      setTimeout(() => {
        router.push('/dashboard')
      }, 1000)
    } catch (err) {
      setError('Misafir girişi yapılırken bir hata oluştu')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-zinc-900 to-neutral-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Neon Grid Background */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            linear-gradient(rgba(0, 255, 255, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 255, 255, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px'
        }}></div>
      </div>
      
      {/* Floating Neon Orbs */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-cyan-400/20 rounded-full blur-xl animate-pulse"></div>
      <div className="absolute top-40 right-20 w-24 h-24 bg-pink-400/20 rounded-full blur-xl animate-pulse" style={{animationDelay: '1s'}}></div>
      <div className="absolute bottom-40 left-1/4 w-20 h-20 bg-yellow-400/20 rounded-full blur-xl animate-pulse" style={{animationDelay: '2s'}}></div>
      <div className="max-w-md w-full">
        {/* Logo */}
        <div className="text-center mb-8 relative z-10">
          <div className="relative inline-block mb-4">
            <div className="w-20 h-20 bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto shadow-2xl shadow-cyan-400/50">
              <span className="text-white font-bold text-3xl">Y</span>
            </div>
            <div className="absolute -inset-2 bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 rounded-3xl blur opacity-30 animate-pulse"></div>
          </div>
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 mb-2">
            Yuno Chat
          </h1>
          <p className="text-gray-300">
            Dünya çapında yeni insanlarla tanış
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-black/40 backdrop-blur-md rounded-3xl shadow-2xl p-8 border border-cyan-400/30 relative z-10">
          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {/* Auth Tabs */}
          <div className="flex space-x-1 bg-gray-100 rounded-lg p-1 mb-6">
            <button
              onClick={() => setMode('login')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                mode === 'login'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Giriş Yap
            </button>
            <button
              onClick={() => setMode('register')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                mode === 'register'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Kayıt Ol
            </button>
          </div>

          {/* Login Form */}
          {mode === 'login' && (
            <LoginForm onSubmit={handleLogin} loading={loading} />
          )}

          {/* Register Form */}
          {mode === 'register' && (
            <RegisterForm onSubmit={handleRegister} loading={loading} />
          )}

          {/* Guest Login */}
          {mode === 'guest' && (
            <GuestForm onSubmit={handleGuestLogin} loading={loading} />
          )}

          {/* Forgot Password */}
          {mode === 'forgot-password' && (
            <ForgotPasswordForm loading={loading} />
          )}

          {/* Social Auth & Guest Option */}
          {(mode === 'login' || mode === 'register') && (
            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">veya</span>
                </div>
              </div>
              
              <div className="mt-6 space-y-3">
                {/* Google Auth */}
                <button className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  <span className="text-lg mr-2">🔍</span>
                  Google ile devam et
                </button>
                
                {/* Guest Login */}
                <button 
                  onClick={handleGuestLogin}
                  disabled={loading}
                  className="w-full flex items-center justify-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
                >
                  <span className="text-lg mr-2">👤</span>
                  Misafir olarak devam et
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Links */}
        <div className="mt-8 text-center text-sm text-gray-600">
          <button 
            onClick={() => setMode('forgot-password')}
            className="hover:text-blue-600 transition-colors"
          >
            Şifremi Unuttum
          </button>
          <span className="mx-2">•</span>
          <a href="/privacy" className="hover:text-blue-600 transition-colors">Gizlilik</a>
          <span className="mx-2">•</span>
          <a href="/terms" className="hover:text-blue-600 transition-colors">Şartlar</a>
        </div>
      </div>
    </div>
  )
}

// Login Form Component
function LoginForm({ onSubmit, loading }: { onSubmit: (data: any) => void; loading: boolean }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({ email, password })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Email
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="ornek@email.com"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Şifre
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="••••••••"
          required
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-500 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-600 transition-colors disabled:opacity-50"
      >
        {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
      </button>
    </form>
  )
}

// Register Form Component
function RegisterForm({ onSubmit, loading }: { onSubmit: (data: any) => void; loading: boolean }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nickname, setNickname] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({ email, password, nickname })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Kullanıcı Adı
        </label>
        <input
          type="text"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="CoolUser123"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Email
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="ornek@email.com"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Şifre
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="••••••••"
          required
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-purple-500 text-white py-3 px-4 rounded-lg font-medium hover:bg-purple-600 transition-colors disabled:opacity-50"
      >
        {loading ? 'Kayıt oluşturuluyor...' : 'Kayıt Ol'}
      </button>
    </form>
  )
}

// Guest Form Component
function GuestForm({ onSubmit, loading }: { onSubmit: () => void; loading: boolean }) {
  return (
    <div className="text-center space-y-4">
      <div className="text-6xl mb-4">👤</div>
      <h3 className="text-xl font-semibold text-gray-900">Misafir Girişi</h3>
      <p className="text-gray-600 mb-6">
        Kayıt olmadan hemen sohbete başla. Daha sonra hesap oluşturabilirsin.
      </p>
      <button
        onClick={onSubmit}
        disabled={loading}
        className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:from-blue-600 hover:to-purple-700 transition-all disabled:opacity-50"
      >
        {loading ? 'Başlatılıyor...' : 'Misafir Olarak Başla'}
      </button>
    </div>
  )
}

// Forgot Password Form Component
function ForgotPasswordForm({ loading }: { loading: boolean }) {
  const [email, setEmail] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // TODO: Password reset logic
    console.log('Password reset for:', email)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Şifremi Unuttum</h3>
        <p className="text-gray-600">
          Email adresinizi girin, şifre sıfırlama bağlantısı gönderelim.
        </p>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Email
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="ornek@email.com"
          required
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-500 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-600 transition-colors disabled:opacity-50"
      >
        {loading ? 'Gönderiliyor...' : 'Sıfırlama Bağlantısı Gönder'}
      </button>
    </form>
  )
}
