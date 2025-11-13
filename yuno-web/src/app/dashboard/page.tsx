'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { StatsCard } from '@/components/dashboard/StatsCard'
import { Avatar } from '@/components/ui/Avatar'
import { getCurrentProfile, signOut, Profile } from '@/lib/supabase'

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [showSettings, setShowSettings] = useState(false)
  const [showMatching, setShowMatching] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [isVideoOff, setIsVideoOff] = useState(false)
  const [selectedCountry, setSelectedCountry] = useState('any')
  const [selectedLanguage, setSelectedLanguage] = useState('any')
  const [matchFound, setMatchFound] = useState(false)
  const [matchedUser, setMatchedUser] = useState<any>(null)
  const [isMatching, setIsMatching] = useState(false)

  useEffect(() => {
    loadUserProfile()
  }, [])

  const loadUserProfile = async () => {
    try {
      // Check for demo user first
      const demoUser = localStorage.getItem('demo_user')
      if (demoUser) {
        const demo = JSON.parse(demoUser)
        setUser({
          id: demo.id,
          nickname: demo.nickname,
          karma: demo.karma,
          interests: demo.interests,
          mood: demo.mood,
          is_banned: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          premium_until: demo.is_premium ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() : undefined
        })
        setLoading(false)
        return
      }

      // Try to get real user profile
      const profile = await getCurrentProfile()
      if (profile) {
        setUser(profile)
      } else {
        router.push('/auth')
      }
    } catch (error) {
      console.error('Error loading profile:', error)
      router.push('/auth')
    } finally {
      setLoading(false)
    }
  }

  const handleStartChat = () => {
    window.location.href = '/chat'
  }

  const handleThemeChat = () => {
    window.location.href = '/themes'
  }

  const handleSearchNewPartner = () => {
    // Prevent multiple simultaneous searches
    if (isMatching || isSearching || matchFound) return
    setShowMatching(true)
  }

  const handleStartMatching = () => {
    // Prevent multiple matches
    if (isMatching || isSearching || matchFound) return
    
    setShowMatching(false)
    setIsSearching(true)
    setIsMatching(true)
    
    // Simulate matching process with unique session ID
    const sessionId = Date.now() + Math.random()
    localStorage.setItem('matching_session', sessionId.toString())
    
    setTimeout(() => {
      // Check if this is still the active session
      const currentSession = localStorage.getItem('matching_session')
      if (currentSession !== sessionId.toString()) {
        // Another match process started, cancel this one
        return
      }
      
      setIsSearching(false)
      
      // Show match found
      const mockUsers = [
        { nickname: 'Emma', avatar: 'E', country: 'de', language: 'en' },
        { nickname: 'Alex', avatar: 'A', country: 'fr', language: 'fr' },
        { nickname: 'Luna', avatar: 'L', country: 'tr', language: 'tr' },
        { nickname: 'Mike', avatar: 'M', country: 'us', language: 'en' }
      ]
      
      const randomUser = mockUsers[Math.floor(Math.random() * mockUsers.length)]
      const mockUser = {
        ...randomUser,
        country: selectedCountry !== 'any' ? selectedCountry : randomUser.country,
        language: selectedLanguage !== 'any' ? selectedLanguage : randomUser.language
      }
      
      setMatchedUser(mockUser)
      setMatchFound(true)
      
      // Store match in localStorage to prevent conflicts
      localStorage.setItem('current_match', JSON.stringify(mockUser))
      
      // Auto redirect after 3 seconds
      setTimeout(() => {
        setIsMatching(false)
        router.push('/chat')
      }, 3000)
    }, 3000 + Math.random() * 2000) // Random delay 3-5 seconds
  }

  const handleCancelSearch = () => {
    setIsSearching(false)
    setIsMatching(false)
    setMatchFound(false)
    setMatchedUser(null)
    localStorage.removeItem('matching_session')
    localStorage.removeItem('current_match')
  }

  const handleToggleMute = () => {
    setIsMuted(!isMuted)
  }

  const handleToggleVideo = () => {
    setIsVideoOff(!isVideoOff)
  }

  const handleLeaveGroup = () => {
    // Leave current group and return to search
    setIsSearching(true)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  if (!user) {
    window.location.href = '/auth'
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-zinc-900 to-neutral-900 flex flex-col relative overflow-hidden">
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
      {/* Header */}
      <header className="glass bg-black/30 backdrop-blur-md border-b border-white/10 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 rounded-2xl flex items-center justify-center animate-glow">
              <span className="text-white font-bold text-xl">Y</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Yuno Chat</h1>
              <p className="text-sm text-cyan-300">Dashboard</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm font-medium text-white">{user.nickname}</p>
              <p className="text-xs text-cyan-300">Karma: {user.karma}</p>
            </div>
            <div className="w-10 h-10 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold">{user.nickname.charAt(0)}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content - Kompakt Grup Video Layout */}
      <div className="flex-1 flex flex-col p-3">
        {/* Grup Video Grid - Kompakt */}
        <div className="flex-1 mb-3">
          <div className="grid grid-cols-2 gap-2 h-full">
            {/* Ana Konuşmacı (Büyük) */}
            <div className="col-span-2 glass-card bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden relative h-48">
              {matchFound ? (
                <div className="h-full bg-gradient-to-br from-green-500/20 to-emerald-600/20 flex items-center justify-center relative">
                  <div className="text-center">
                    <div className="relative mb-4">
                      <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-2xl shadow-green-400/50">
                        <span className="text-white font-bold text-2xl">{matchedUser?.avatar}</span>
                      </div>
                      <div className="absolute -inset-2 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full blur opacity-30 animate-pulse"></div>
                    </div>
                    <div className="mb-4">
                      <h3 className="text-2xl font-bold text-white mb-1">🎉 Match Found!</h3>
                      <p className="text-green-300 font-medium">{matchedUser?.nickname}</p>
                      <p className="text-gray-300 text-sm">
                        {matchedUser?.country === 'de' ? '🇩🇪' : matchedUser?.country === 'tr' ? '🇹🇷' : '🇺🇸'} {matchedUser?.language}
                      </p>
                    </div>
                    <div className="flex justify-center space-x-1 mb-2">
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                    </div>
                    <p className="text-gray-400 text-xs">Video chat'e yönlendiriliyor...</p>
                  </div>
                </div>
              ) : isSearching ? (
                <div className="h-full bg-gradient-to-br from-cyan-500/20 to-blue-600/20 flex items-center justify-center relative">
                  <div className="text-center">
                    <div className="relative">
                      <div className="w-16 h-16 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mb-3 mx-auto shadow-lg shadow-cyan-400/50"></div>
                      <div className="absolute inset-0 w-16 h-16 border-4 border-pink-400/30 rounded-full animate-ping mx-auto"></div>
                    </div>
                    <p className="text-white font-medium text-sm">
                      {selectedCountry !== 'any' ? `${selectedCountry.toUpperCase()} ülkesinde aranıyor...` : 'Dünya çapında aranıyor...'}
                    </p>
                    <p className="text-cyan-300 text-xs">
                      🌍 {selectedLanguage !== 'any' ? `${selectedLanguage.toUpperCase()} dili tercihi` : 'Tüm diller'}
                    </p>
                    <div className="mt-2 flex justify-center space-x-1">
                      <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                      <div className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full bg-gradient-to-br from-cyan-500/20 to-blue-600/20 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full flex items-center justify-center mb-2 mx-auto">
                      <span className="text-white font-bold text-xl">S</span>
                    </div>
                    <p className="text-white font-medium text-sm">Sarah (Ana Konuşmacı)</p>
                    <p className="text-cyan-300 text-xs">🎤 Konuşuyor</p>
                  </div>
                </div>
              )}
              
              {/* Video Kontrolleri */}
              <div className="absolute top-2 left-2 flex space-x-1">
                <button 
                  onClick={handleSearchNewPartner}
                  className="bg-blue-500/80 backdrop-blur-sm rounded-full p-1 hover:bg-blue-600/80 transition-colors"
                  disabled={isSearching}
                >
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </button>
                <button 
                  onClick={handleLeaveGroup}
                  className="bg-red-500/80 backdrop-blur-sm rounded-full p-1 hover:bg-red-600/80 transition-colors"
                >
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </button>
              </div>

              <div className="absolute top-2 right-2">
                <div className="bg-green-500/80 backdrop-blur-sm rounded-full px-2 py-1">
                  <span className="text-white text-xs">● Live</span>
                </div>
              </div>
            </div>

            {/* Küçük Katılımcılar - Sen */}
            <div className="glass-card bg-white/5 backdrop-blur-md border border-white/10 rounded-xl overflow-hidden relative h-24">
              <div className={`h-full ${isVideoOff ? 'bg-gray-800' : 'bg-gradient-to-br from-pink-500/20 to-purple-600/20'} flex items-center justify-center`}>
                <div className="text-center">
                  <div className="w-8 h-8 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center mb-1 mx-auto">
                    <span className="text-white font-bold text-sm">{user.nickname.charAt(0)}</span>
                  </div>
                  <p className="text-white text-xs">{user.nickname}</p>
                </div>
              </div>
              
              {/* Kendi Video Kontrolleri */}
              <div className="absolute bottom-1 left-1 flex space-x-1">
                <button 
                  onClick={handleToggleMute}
                  className={`${isMuted ? 'bg-red-500/80' : 'bg-green-500/80'} backdrop-blur-sm rounded-full p-1 hover:opacity-80 transition-opacity`}
                >
                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {isMuted ? (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                    ) : (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                    )}
                  </svg>
                </button>
                <button 
                  onClick={handleToggleVideo}
                  className={`${isVideoOff ? 'bg-red-500/80' : 'bg-blue-500/80'} backdrop-blur-sm rounded-full p-1 hover:opacity-80 transition-opacity`}
                >
                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {isVideoOff ? (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18 21l-3-3m-3-3L9 12m3-3l3-3m-3 3L9 12" />
                    ) : (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    )}
                  </svg>
                </button>
              </div>

              {/* Video Durumu */}
              {isVideoOff && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636" />
                  </svg>
                </div>
              )}
            </div>

            <div className="glass-card bg-white/5 backdrop-blur-md border border-white/10 rounded-xl overflow-hidden relative h-24">
              <div className="h-full bg-gradient-to-br from-green-500/20 to-emerald-600/20 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mb-1 mx-auto">
                    <span className="text-white font-bold text-sm">M</span>
                  </div>
                  <p className="text-white text-xs">Mike</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Kompakt Mesaj Alanı + Hızlı Eylemler */}
        <div className="h-24 glass-card bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-3 mb-3">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-white font-medium text-sm">Grup Sohbeti</h3>
            <div className="flex items-center space-x-2">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-xs text-gray-300">3 kişi</span>
              </div>
              
              {/* Hızlı Eylem Butonları */}
              <div className="flex space-x-1">
                <button 
                  onClick={() => router.push('/chat')}
                  className="bg-purple-500/20 hover:bg-purple-500/30 rounded-lg p-1 transition-colors"
                  title="Tam Ekran Chat"
                >
                  <svg className="w-3 h-3 text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                  </svg>
                </button>
                <button 
                  className="bg-orange-500/20 hover:bg-orange-500/30 rounded-lg p-1 transition-colors"
                  title="Efektler"
                >
                  <svg className="w-3 h-3 text-orange-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2m-9 0h10m-10 0l1 16h8l1-16" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
          <div className="space-y-1 text-xs">
            <div className="text-gray-300">Sarah: Merhaba grup! 👋</div>
            <div className="text-cyan-300">You: Selam herkese!</div>
          </div>
        </div>
      </div>

      {/* Bottom TabBar - Kompakt */}
      <div className="glass bg-black/30 backdrop-blur-md border-t border-white/10">
        <div className="flex items-center justify-center py-4 px-6">
          <div className="flex items-center space-x-6">
            {/* Mesajlaşmalar ve Sohbetler */}
            <button 
              onClick={() => router.push('/messages')}
              className="flex flex-col items-center space-y-1 text-white/60 hover:text-cyan-300 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center relative">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-bold">3</span>
                </div>
              </div>
              <span className="text-xs">Mesajlar</span>
            </button>

            {/* Gruplar */}
            <button 
              onClick={() => router.push('/groups')}
              className="flex flex-col items-center space-y-1 text-white/60 hover:text-cyan-300 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-white/10 to-white/5 hover:from-cyan-500/30 hover:to-blue-500/30 flex items-center justify-center border border-white/20 hover:border-cyan-400/30 transition-all">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <span className="text-xs">Gruplar</span>
            </button>

            {/* Video Call */}
            <button 
              onClick={() => router.push('/chat')}
              className="flex flex-col items-center space-y-1 text-white/60 hover:text-purple-300 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 hover:from-purple-500/30 hover:to-pink-500/30 flex items-center justify-center border border-purple-400/30">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <span className="text-xs">Video</span>
            </button>

            {/* Detaylı Ayarlar */}
            <button 
              onClick={() => router.push('/settings')}
              className="flex flex-col items-center space-y-1 text-white/60 hover:text-orange-300 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500/20 to-red-500/20 hover:from-orange-500/30 hover:to-red-500/30 flex items-center justify-center border border-orange-400/30">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
                </svg>
              </div>
              <span className="text-xs">Ayarlar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Detaylı Ayarlar Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-card bg-black/80 backdrop-blur-md border border-white/20 rounded-3xl max-w-md w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">Detaylı Ayarlar</h2>
                <button 
                  onClick={() => setShowSettings(false)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                >
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Ayar Kategorileri */}
              <div className="space-y-4">
                {/* Profil Ayarları */}
                <div className="glass bg-white/5 rounded-2xl p-4">
                  <h3 className="text-white font-semibold mb-3 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    Profil Ayarları
                  </h3>
                  <div className="space-y-2 text-sm">
                    <button className="w-full text-left text-gray-300 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors">
                      📝 Profil Düzenle
                    </button>
                    <button className="w-full text-left text-gray-300 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors">
                      🎭 Avatar Değiştir
                    </button>
                    <button className="w-full text-left text-gray-300 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors">
                      🏷️ İlgi Alanları
                    </button>
                  </div>
                </div>

                {/* Gizlilik ve Güvenlik */}
                <div className="glass bg-white/5 rounded-2xl p-4">
                  <h3 className="text-white font-semibold mb-3 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    Gizlilik ve Güvenlik
                  </h3>
                  <div className="space-y-2 text-sm">
                    <button className="w-full text-left text-gray-300 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors">
                      🔒 Hesap Güvenliği
                    </button>
                    <button className="w-full text-left text-gray-300 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors">
                      👁️ Gizlilik Ayarları
                    </button>
                    <button className="w-full text-left text-gray-300 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors">
                      🚫 Engellenen Kullanıcılar
                    </button>
                  </div>
                </div>

                {/* Video ve Ses */}
                <div className="glass bg-white/5 rounded-2xl p-4">
                  <h3 className="text-white font-semibold mb-3 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    Video ve Ses
                  </h3>
                  <div className="space-y-2 text-sm">
                    <button className="w-full text-left text-gray-300 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors">
                      🎥 Kamera Ayarları
                    </button>
                    <button className="w-full text-left text-gray-300 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors">
                      🎤 Mikrofon Ayarları
                    </button>
                    <button className="w-full text-left text-gray-300 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors">
                      🎭 Efektler ve Filtreler
                    </button>
                  </div>
                </div>

                {/* Bildirimler */}
                <div className="glass bg-white/5 rounded-2xl p-4">
                  <h3 className="text-white font-semibold mb-3 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM11 17H7l4 4v-4zM13 3h5l-5-5v5zM11 3H7l4-4v4z" />
                    </svg>
                    Bildirimler
                  </h3>
                  <div className="space-y-2 text-sm">
                    <button className="w-full text-left text-gray-300 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors">
                      🔔 Push Bildirimleri
                    </button>
                    <button className="w-full text-left text-gray-300 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors">
                      📧 Email Bildirimleri
                    </button>
                    <button className="w-full text-left text-gray-300 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors">
                      🔊 Ses Bildirimleri
                    </button>
                  </div>
                </div>

                {/* Premium ve Ödeme */}
                <div className="glass bg-white/5 rounded-2xl p-4">
                  <h3 className="text-white font-semibold mb-3 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                    </svg>
                    Premium ve Ödeme
                  </h3>
                  <div className="space-y-2 text-sm">
                    <button className="w-full text-left text-gray-300 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors">
                      💎 Premium Üyelik
                    </button>
                    <button className="w-full text-left text-gray-300 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors">
                      💳 Ödeme Yöntemleri
                    </button>
                    <button className="w-full text-left text-gray-300 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors">
                      📊 Kullanım İstatistikleri
                    </button>
                  </div>
                </div>

                {/* Destek ve Yardım */}
                <div className="glass bg-white/5 rounded-2xl p-4">
                  <h3 className="text-white font-semibold mb-3 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Destek ve Yardım
                  </h3>
                  <div className="space-y-2 text-sm">
                    <button className="w-full text-left text-gray-300 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors">
                      ❓ Sık Sorulan Sorular
                    </button>
                    <button className="w-full text-left text-gray-300 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors">
                      📞 Canlı Destek
                    </button>
                    <button className="w-full text-left text-gray-300 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors">
                      📝 Geri Bildirim Gönder
                    </button>
                  </div>
                </div>

                {/* Çıkış */}
                <div className="glass bg-red-500/10 rounded-2xl p-4 border border-red-500/20">
                  <button className="w-full text-left text-red-400 hover:text-red-300 p-2 rounded-lg hover:bg-red-500/10 transition-colors flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Çıkış Yap
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Eşleştirme Modal */}
      {showMatching && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gradient-to-br from-slate-800/90 to-zinc-800/90 backdrop-blur-md border border-cyan-400/30 rounded-3xl max-w-lg w-full p-6 shadow-2xl shadow-cyan-400/20">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-cyan-400/50">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Eşleştirme Tercihleri</h2>
              <p className="text-gray-300">Hangi ülke ve dilden biriyle eşleşmek istiyorsun?</p>
            </div>

            {/* Ülke Seçimi */}
            <div className="mb-6">
              <label className="block text-white font-medium mb-3">🌍 Ülke Tercihi</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { code: 'any', name: 'Herhangi Bir Ülke', flag: '🌍' },
                  { code: 'tr', name: 'Türkiye', flag: '🇹🇷' },
                  { code: 'us', name: 'Amerika', flag: '🇺🇸' },
                  { code: 'gb', name: 'İngiltere', flag: '🇬🇧' },
                  { code: 'de', name: 'Almanya', flag: '🇩🇪' },
                  { code: 'fr', name: 'Fransa', flag: '🇫🇷' }
                ].map(country => (
                  <button
                    key={country.code}
                    onClick={() => setSelectedCountry(country.code)}
                    className={`p-3 rounded-xl border-2 transition-all ${
                      selectedCountry === country.code
                        ? 'border-cyan-400 bg-cyan-400/20 shadow-lg shadow-cyan-400/30'
                        : 'border-gray-600 bg-gray-800/50 hover:border-gray-500'
                    }`}
                  >
                    <div className="text-2xl mb-1">{country.flag}</div>
                    <div className="text-xs text-white">{country.name}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Dil Seçimi */}
            <div className="mb-8">
              <label className="block text-white font-medium mb-3">🗣️ Dil Tercihi</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { code: 'any', name: 'Herhangi Bir Dil', icon: '🌐' },
                  { code: 'tr', name: 'Türkçe', icon: '🇹🇷' },
                  { code: 'en', name: 'English', icon: '🇺🇸' },
                  { code: 'de', name: 'Deutsch', icon: '🇩🇪' },
                  { code: 'fr', name: 'Français', icon: '🇫🇷' },
                  { code: 'es', name: 'Español', icon: '🇪🇸' }
                ].map(language => (
                  <button
                    key={language.code}
                    onClick={() => setSelectedLanguage(language.code)}
                    className={`p-3 rounded-xl border-2 transition-all ${
                      selectedLanguage === language.code
                        ? 'border-pink-400 bg-pink-400/20 shadow-lg shadow-pink-400/30'
                        : 'border-gray-600 bg-gray-800/50 hover:border-gray-500'
                    }`}
                  >
                    <div className="text-2xl mb-1">{language.icon}</div>
                    <div className="text-xs text-white">{language.name}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Butonlar */}
            <div className="flex space-x-3">
              <button 
                onClick={() => setShowMatching(false)}
                className="flex-1 py-3 px-4 bg-gray-700 hover:bg-gray-600 text-white rounded-xl transition-colors"
              >
                İptal
              </button>
              <button 
                onClick={handleStartMatching}
                className="flex-1 py-3 px-4 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white rounded-xl transition-all transform hover:scale-105 shadow-lg shadow-cyan-400/30"
              >
                🔍 Eşleştir
              </button>
            </div>

            {/* Bilgi Notu */}
            <div className="mt-4 p-3 bg-yellow-400/10 border border-yellow-400/30 rounded-xl">
              <p className="text-xs text-yellow-300 text-center">
                💡 Seçtiğin ülkede kimse yoksa otomatik olarak başka ülkelerden eşleştirme yapılır
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
