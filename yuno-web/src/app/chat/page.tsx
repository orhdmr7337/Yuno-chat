'use client'

import { useState, useEffect, useRef } from 'react'
import { Avatar } from '@/components/ui/Avatar'

interface ChatUser {
  id: string
  nickname: string
  avatar?: string
  status: 'online' | 'offline' | 'away'
}

export default function ChatPage() {
  const [isConnected, setIsConnected] = useState(true)
  const [isMuted, setIsMuted] = useState(false)
  const [isVideoOff, setIsVideoOff] = useState(false)
  const [partner, setPartner] = useState<ChatUser | null>(null)
  const [localStream, setLocalStream] = useState<MediaStream | null>(null)
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null)
  const [chatMessage, setChatMessage] = useState('')
  const [chatMessages, setChatMessages] = useState<any[]>([])
  const [showChat, setShowChat] = useState(false)
  const [isMatching, setIsMatching] = useState(false)
  const [matchFound, setMatchFound] = useState(false)
  const [matchTimer, setMatchTimer] = useState(40)
  const [timedOut, setTimedOut] = useState(false)
  const [connectionLost, setConnectionLost] = useState(false)
  const [reconnecting, setReconnecting] = useState(false)
  
  const localVideoRef = useRef<HTMLVideoElement>(null)
  const remoteVideoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    // Clean up old sessions from matching pool on component mount
    const cleanupOldSessions = () => {
      const currentPool = JSON.parse(localStorage.getItem('matching_pool') || '[]')
      const now = Date.now()
      const cleanPool = currentPool.filter((session: any) => 
        (now - session.timestamp) < 60000 // Keep sessions less than 1 minute old
      )
      localStorage.setItem('matching_pool', JSON.stringify(cleanPool))
    }
    
    cleanupOldSessions()
    
    // Clean up every 30 seconds
    const cleanupInterval = setInterval(cleanupOldSessions, 30000)
    
    return () => clearInterval(cleanupInterval)
  }, [])

  // Connection monitoring for active chat
  useEffect(() => {
    if (!matchFound || !partner) return

    let connectionCheckInterval: NodeJS.Timeout
    let heartbeatMissed = 0
    
    // Simulate connection monitoring (in real app, this would be WebRTC connection state)
    const checkConnection = () => {
      // Simulate random connection loss (5% chance)
      const connectionActive = Math.random() > 0.05
      
      if (!connectionActive) {
        heartbeatMissed++
        console.log(`💔 Heartbeat missed: ${heartbeatMissed}/3`)
        
        if (heartbeatMissed >= 3) {
          console.log('🔌 Connection lost! Starting reconnection...')
          setConnectionLost(true)
          handleConnectionLoss()
        }
      } else {
        heartbeatMissed = 0
      }
    }
    
    // Check connection every 5 seconds
    connectionCheckInterval = setInterval(checkConnection, 5000)
    
    return () => {
      if (connectionCheckInterval) {
        clearInterval(connectionCheckInterval)
      }
    }
  }, [matchFound, partner])

  const handleConnectionLoss = () => {
    console.log('🔄 Partner connection lost, searching for new match...')
    setReconnecting(true)
    setPartner(null)
    setMatchFound(false)
    setChatMessages([])
    
    // Wait 2 seconds then start new search
    setTimeout(() => {
      handleStartMatch()
    }, 2000)
  }

  const handleSkip = () => {
    setIsMatching(true)
    setPartner(null)
  }

  const handleEndChat = () => {
    window.location.href = '/dashboard'
  }

  const handleToggleMute = () => {
    setIsMuted(!isMuted)
  }

  const handleToggleVideo = () => {
    setIsVideoOff(!isVideoOff)
  }

  const handleStartMatch = () => {
    console.log('🔍 Match başlatılıyor...')
    setIsMatching(true)
    setMatchFound(false)
    setPartner(null)
    setMatchTimer(40)
    setTimedOut(false)
    
    // Generate unique session ID for this user
    const mySessionId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    console.log('👤 Session ID:', mySessionId)
    
    // Add to waiting pool
    const waitingPool = JSON.parse(localStorage.getItem('matching_pool') || '[]')
    console.log('🏊‍♂️ Mevcut pool:', waitingPool)
    
    const mySession = {
      id: mySessionId,
      timestamp: Date.now(),
      status: 'searching'
    }
    
    // Check if there's someone already waiting
    const availablePartner = waitingPool.find((session: any) => 
      session.status === 'searching' && 
      session.id !== mySessionId &&
      (Date.now() - session.timestamp) < 45000 // Less than 45 seconds old
    )
    
    console.log('🤝 Uygun partner:', availablePartner)
    
    if (availablePartner) {
      console.log('✅ Partner bulundu! Anında match yapılıyor...')
      
      // Match found immediately!
      const matchedUsers = [
        { id: '1', nickname: 'Emma', avatar: 'E', status: 'online' as const },
        { id: '2', nickname: 'Alex', avatar: 'A', status: 'online' as const },
        { id: '3', nickname: 'Luna', avatar: 'L', status: 'online' as const },
        { id: '4', nickname: 'Mike', avatar: 'M', status: 'online' as const }
      ]
      
      const randomUser = matchedUsers[Math.floor(Math.random() * matchedUsers.length)]
      
      // IMMEDIATELY remove both from pool - don't add myself
      const updatedPool = waitingPool.filter((s: any) => s.id !== availablePartner.id)
      localStorage.setItem('matching_pool', JSON.stringify(updatedPool))
      console.log('🧹 Pool temizlendi:', updatedPool)
      
      // Set match immediately
      setTimeout(() => {
        setPartner(randomUser)
        setMatchFound(true)
        setIsMatching(false)
        setMatchTimer(0)
        
        setChatMessages([
          { id: 1, user: randomUser.nickname, message: 'Merhaba! 👋', timestamp: '21:15' },
          { id: 2, user: 'You', message: 'Selam! Nasılsın?', timestamp: '21:16' }
        ])
      }, 1000) // 1 second delay
      
      return
    }
    
    // No partner available, add to pool and wait
    waitingPool.push(mySession)
    localStorage.setItem('matching_pool', JSON.stringify(waitingPool))
    
    // Start 40-second countdown timer
    const timerInterval = setInterval(() => {
      setMatchTimer(prev => {
        if (prev <= 1) {
          clearInterval(timerInterval)
          setIsMatching(false)
          setTimedOut(true)
          
          // Remove from pool on timeout
          const currentPool = JSON.parse(localStorage.getItem('matching_pool') || '[]')
          const filteredPool = currentPool.filter(s => s.id !== mySessionId)
          localStorage.setItem('matching_pool', JSON.stringify(filteredPool))
          
          setTimeout(() => {
            window.location.href = '/dashboard'
          }, 3000)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    
    // Check for new partners every 2 seconds
    const partnerCheckInterval = setInterval(() => {
      const currentPool = JSON.parse(localStorage.getItem('matching_pool') || '[]')
      console.log('🔄 Pool kontrol ediliyor:', currentPool)
      
      const newPartner = currentPool.find((session: any) => 
        session.status === 'searching' && 
        session.id !== mySessionId &&
        session.timestamp !== mySession.timestamp // Don't match with yourself
      )
      
      console.log('🔍 Aranan partner:', {
        mySessionId,
        myTimestamp: mySession.timestamp,
        foundSessions: currentPool.map(s => ({id: s.id, timestamp: s.timestamp})),
        newPartner
      })
      
      if (newPartner) {
        console.log('🎉 Yeni partner bulundu!', newPartner)
        clearInterval(timerInterval)
        clearInterval(partnerCheckInterval)
        
        // Match found!
        const matchedUsers = [
          { id: '1', nickname: 'Emma', avatar: 'E', status: 'online' as const },
          { id: '2', nickname: 'Alex', avatar: 'A', status: 'online' as const },
          { id: '3', nickname: 'Luna', avatar: 'L', status: 'online' as const },
          { id: '4', nickname: 'Mike', avatar: 'M', status: 'online' as const }
        ]
        
        const randomUser = matchedUsers[Math.floor(Math.random() * matchedUsers.length)]
        
        // Remove both from pool
        const updatedPool = currentPool.filter((s: any) => s.id !== newPartner.id && s.id !== mySessionId)
        localStorage.setItem('matching_pool', JSON.stringify(updatedPool))
        console.log('🧹 Pool temizlendi (interval):', updatedPool)
        
        setPartner(randomUser)
        setMatchFound(true)
        setIsMatching(false)
        setMatchTimer(0)
        
        setChatMessages([
          { id: 1, user: randomUser.nickname, message: 'Merhaba! 👋', timestamp: '21:15' },
          { id: 2, user: 'You', message: 'Selam! Nasılsın?', timestamp: '21:16' }
        ])
      }
    }, 2000)
    
    // Cleanup function
    return () => {
      clearInterval(timerInterval)
      clearInterval(partnerCheckInterval)
      
      // Remove from pool on cleanup
      const currentPool = JSON.parse(localStorage.getItem('matching_pool') || '[]')
      const filteredPool = currentPool.filter((s: any) => s.id !== mySessionId)
      localStorage.setItem('matching_pool', JSON.stringify(filteredPool))
      console.log('🧹 Cleanup - pool temizlendi:', filteredPool)
    }
  }

  const handleSendMessage = () => {
    if (!chatMessage.trim()) return
    
    const newMessage = {
      id: Date.now(),
      user: 'You',
      message: chatMessage,
      timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
    }
    
    setChatMessages([...chatMessages, newMessage])
    setChatMessage('')
    
    // Simulate partner response
    setTimeout(() => {
      const responses = ['😊', 'Harika!', 'Anladım', 'Evet!', 'Katılıyorum']
      const randomResponse = responses[Math.floor(Math.random() * responses.length)]
      
      const partnerMessage = {
        id: Date.now() + 1,
        user: partner?.nickname || 'Partner',
        message: randomResponse,
        timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      }
      
      setChatMessages(prev => [...prev, partnerMessage])
    }, 1000 + Math.random() * 2000)
  }


  // Show reconnection screen
  if (reconnecting) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-zinc-900 to-neutral-900 flex items-center justify-center relative overflow-hidden">
        {/* Neon Grid Background */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0" style={{
            backgroundImage: `
              linear-gradient(rgba(255, 165, 0, 0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255, 165, 0, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px'
          }}></div>
        </div>
        
        <div className="text-center relative z-10">
          <div className="relative mb-6">
            <div className="w-32 h-32 border-4 border-orange-400 border-t-transparent rounded-full animate-spin mx-auto shadow-2xl shadow-orange-400/50"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-2xl">🔄</div>
                <div className="text-xs text-orange-300">Reconnecting</div>
              </div>
            </div>
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">🔌 Bağlantı Koptu</h2>
          <p className="text-orange-300 mb-4">Partner bağlantısı kesildi</p>
          <p className="text-gray-400 text-sm">Yeni partner aranıyor...</p>
        </div>
      </div>
    )
  }

  // Show different screens based on state
  if (isMatching) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-zinc-900 to-neutral-900 flex items-center justify-center relative overflow-hidden">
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
        
        <div className="text-center relative z-10">
          <div className="relative mb-6">
            <div className="w-32 h-32 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto shadow-2xl shadow-cyan-400/50"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-3xl font-bold text-white">{matchTimer}</div>
                <div className="text-xs text-cyan-300">saniye</div>
              </div>
            </div>
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">🔍 Eşleştiriliyor...</h2>
          <p className="text-cyan-300">Perfect match aranıyor</p>
          <div className="mt-2 text-xs text-gray-400">
            Pool: {JSON.parse(localStorage.getItem('matching_pool') || '[]').length} kişi bekliyor
          </div>
          <div className="mt-4 bg-white/10 rounded-full h-2 w-64 mx-auto overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-1000"
              style={{ width: `${((40 - matchTimer) / 40) * 100}%` }}
            ></div>
          </div>
          <div className="flex justify-center space-x-1 mt-4">
            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
            <div className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
          </div>
        </div>
      </div>
    )
  }

  if (timedOut) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-zinc-900 to-neutral-900 flex items-center justify-center relative overflow-hidden">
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
        
        <div className="text-center relative z-10">
          <div className="w-24 h-24 bg-gradient-to-br from-orange-500/20 to-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-orange-400/30">
            <svg className="w-12 h-12 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">⏰ Zaman Doldu</h2>
          <p className="text-orange-300 mb-2">40 saniye içinde match bulunamadı</p>
          <p className="text-gray-400 mb-6 text-sm">Tekrar deneyin veya daha sonra gelin</p>
          <button 
            onClick={() => window.location.href = '/dashboard'}
            className="btn-neon px-6 py-3"
          >
            🏠 Ana Sayfaya Dön
          </button>
        </div>
      </div>
    )
  }

  if (!matchFound && !partner && !isMatching && !timedOut) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-zinc-900 to-neutral-900 flex items-center justify-center relative overflow-hidden">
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
        
        <div className="text-center relative z-10">
          <div className="w-24 h-24 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-purple-400/30">
            <svg className="w-12 h-12 text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">🎥 Video Chat</h2>
          <p className="text-purple-300 mb-4">Alt menüden video butonuna basarak match arayın</p>
          <div className="space-y-3">
            <button 
              onClick={handleStartMatch}
              className="btn-neon px-6 py-3 block mx-auto"
            >
              🔍 Match Ara
            </button>
            <div className="text-xs text-gray-400 space-y-1">
              <div>Pool: {JSON.parse(localStorage.getItem('matching_pool') || '[]').length} kişi bekliyor</div>
              <button 
                onClick={() => {
                  const pool = JSON.parse(localStorage.getItem('matching_pool') || '[]')
                  console.log('🏊‍♂️ Pool detayları:', pool)
                  pool.forEach((session: any, index: number) => {
                    console.log(`Session ${index + 1}:`, {
                      id: session.id,
                      timestamp: session.timestamp,
                      status: session.status,
                      age: Math.round((Date.now() - session.timestamp) / 1000) + 's'
                    })
                  })
                }}
                className="text-cyan-400 hover:text-cyan-300 text-xs underline"
              >
                Pool Detaylarını Göster
              </button>
              <button 
                onClick={() => {
                  localStorage.removeItem('matching_pool')
                  console.log('🧹 Pool temizlendi!')
                  window.location.reload()
                }}
                className="text-red-400 hover:text-red-300 text-xs underline ml-2"
              >
                Pool'u Temizle
              </button>
            </div>
          </div>
        </div>
      </div>
    )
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
            <Avatar 
              fallback={partner?.nickname?.charAt(0) || 'S'}
              status={partner?.status}
              size="md"
            />
            <div>
              <h3 className="text-white font-medium">{partner?.nickname}</h3>
              <p className="text-cyan-400 text-sm">● Çevrimiçi</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="text-white/60 text-sm">02:34</span>
            <button 
              onClick={handleSkip}
              className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg font-medium hover:from-cyan-600 hover:to-blue-600 transition-all"
            >
              Next
            </button>
          </div>
        </div>
      </header>

      {/* Video Chat Interface */}
      <div className="flex-1 flex">
        {/* Sol Taraf - Chat Mesajları (Kapalı Başlar) */}
        {showChat && (
          <div className="w-80 bg-black/30 backdrop-blur-md border-r border-white/10 flex flex-col">
          {/* Chat Header */}
          <div className="p-4 border-b border-white/10">
            <h3 className="text-white font-medium">💬 Canlı Chat</h3>
            <p className="text-gray-400 text-sm">{partner?.nickname || 'Partner'} ile sohbet</p>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {chatMessages.map(msg => (
              <div key={msg.id} className={`flex ${msg.user === 'You' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs px-3 py-2 rounded-2xl ${
                  msg.user === 'You' 
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-br-md' 
                    : 'bg-white/10 text-white rounded-bl-md'
                }`}>
                  <p className="text-sm">{msg.message}</p>
                  <span className="text-xs opacity-70">{msg.timestamp}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Chat Input */}
          <div className="p-4 border-t border-white/10">
            <div className="flex space-x-2">
              <input
                type="text"
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Mesajını yaz..."
                className="flex-1 bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400/50 text-sm"
              />
              <button 
                onClick={handleSendMessage}
                className="w-10 h-10 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl flex items-center justify-center hover:scale-105 transition-transform"
              >
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>
        </div>
        )}

        {/* Sağ Taraf - Yan Yana Video Alanı */}
        <div className="flex-1 flex flex-col">
          {/* Üst Video - Partner */}
          <div className="flex-1 bg-gray-900 relative">
            <video 
              ref={remoteVideoRef}
              className="w-full h-full object-cover"
              autoPlay
              playsInline
            />
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-purple-600/20 flex items-center justify-center">
              <div className="text-center text-white">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-3 mx-auto">
                  <span className="text-2xl font-bold">{partner?.nickname?.charAt(0) || 'P'}</span>
                </div>
                <h3 className="text-lg font-semibold">{partner?.nickname || 'Partner'}</h3>
                <p className="text-blue-200 text-sm">Bağlı</p>
              </div>
            </div>
            
            {/* Partner Video Controls */}
            <div className="absolute top-4 right-4 flex space-x-2">
              <div className="bg-black/50 backdrop-blur-sm rounded-lg px-2 py-1">
                <span className="text-white text-xs">Partner</span>
              </div>
            </div>
          </div>

          {/* Alt Video - Sen */}
          <div className="flex-1 bg-gray-800 relative border-t border-white/10">
            <video 
              ref={localVideoRef}
              className="w-full h-full object-cover"
              autoPlay
              muted
              playsInline
            />
            {isVideoOff ? (
              <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
                <div className="text-center text-white">
                  <div className="w-20 h-20 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full flex items-center justify-center mb-3 mx-auto">
                    <span className="text-2xl font-bold">Y</span>
                  </div>
                  <h3 className="text-lg font-semibold">Sen</h3>
                  <p className="text-gray-400 text-sm">Kamera Kapalı</p>
                </div>
              </div>
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 to-blue-600/20 flex items-center justify-center">
                <div className="text-center text-white">
                  <div className="w-20 h-20 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full flex items-center justify-center mb-3 mx-auto">
                    <span className="text-2xl font-bold">Y</span>
                  </div>
                  <h3 className="text-lg font-semibold">Sen</h3>
                  <p className="text-cyan-200 text-sm">Aktif</p>
                </div>
              </div>
            )}
            
            {/* Your Video Controls */}
            <div className="absolute top-4 right-4 flex space-x-2">
              <div className="bg-black/50 backdrop-blur-sm rounded-lg px-2 py-1">
                <span className="text-white text-xs">Sen</span>
              </div>
              {isMuted && (
                <div className="bg-red-500/80 backdrop-blur-sm rounded-lg px-2 py-1">
                  <span className="text-white text-xs">🔇</span>
                </div>
              )}
              {isVideoOff && (
                <div className="bg-red-500/80 backdrop-blur-sm rounded-lg px-2 py-1">
                  <span className="text-white text-xs">📹</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Effects Panel */}
      <div className="absolute top-4 left-4">
        <div className="bg-black/50 backdrop-blur-md rounded-lg p-3">
          <h4 className="text-white text-sm font-medium mb-2">Efektler</h4>
          <div className="grid grid-cols-3 gap-2">
            <button className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center hover:bg-white/30 transition-colors">
              <span className="text-lg">🤖</span>
            </button>
            <button className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center hover:bg-white/30 transition-colors">
              <span className="text-lg">👻</span>
            </button>
            <button className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center hover:bg-white/30 transition-colors">
              <span className="text-lg">🐿️</span>
            </button>
            <button className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center hover:bg-white/30 transition-colors">
              <span className="text-lg">🐻</span>
            </button>
            <button className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center hover:bg-white/30 transition-colors">
              <span className="text-lg">🎭</span>
            </button>
            <button className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center hover:bg-white/30 transition-colors">
              <span className="text-lg">⭐</span>
            </button>
          </div>
        </div>
      </div>

      {/* Kompakt TabBar */}
      <div className="glass bg-black/30 backdrop-blur-md border-t border-white/10">
        <div className="flex items-center justify-center py-3 px-6">
          <div className="flex items-center space-x-4">
            {/* Messages Button - Chat Aç/Kapat */}
            <button
              onClick={() => setShowChat(!showChat)}
              className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all transform hover:scale-105 ${
                showChat 
                  ? 'bg-gradient-to-br from-cyan-500 to-blue-500 shadow-lg shadow-cyan-500/30' 
                  : 'bg-gradient-to-br from-white/20 to-white/10 hover:from-white/30 hover:to-white/20'
              }`}
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            </button>

            {/* Video Match Button - Yeni Match Yap */}
            <button
              onClick={handleStartMatch}
              className="w-12 h-12 rounded-xl flex items-center justify-center transition-all transform hover:scale-105 bg-gradient-to-br from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 shadow-lg shadow-purple-500/30"
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </button>

            {/* Mute Button */}
            <button
              onClick={handleToggleMute}
              className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all transform hover:scale-105 ${
                isMuted 
                  ? 'bg-gradient-to-br from-red-500 to-red-600 shadow-lg shadow-red-500/30' 
                  : 'bg-gradient-to-br from-white/20 to-white/10 hover:from-white/30 hover:to-white/20'
              }`}
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMuted ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                )}
              </svg>
            </button>

            {/* Video Toggle Button */}
            <button
              onClick={handleToggleVideo}
              className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all transform hover:scale-105 ${
                isVideoOff 
                  ? 'bg-gradient-to-br from-red-500 to-red-600 shadow-lg shadow-red-500/30' 
                  : 'bg-gradient-to-br from-white/20 to-white/10 hover:from-white/30 hover:to-white/20'
              }`}
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isVideoOff ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                )}
              </svg>
            </button>

            {/* Disconnect Test Button (for testing) */}
            <button
              onClick={() => {
                console.log('🧪 Manual disconnect test')
                handleConnectionLoss()
              }}
              className="w-12 h-12 rounded-xl flex items-center justify-center transition-all transform hover:scale-105 bg-gradient-to-br from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 shadow-lg shadow-yellow-500/30"
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </button>

            {/* End Call Button */}
            <button
              onClick={handleEndChat}
              className="w-16 h-16 bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 rounded-2xl flex items-center justify-center transition-all transform hover:scale-105 shadow-lg shadow-red-500/40"
            >
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 3l1.5 1.5M21 21l-1.5-1.5M9 9l1.5 1.5M15 15l-1.5-1.5" />
              </svg>
            </button>

            {/* Effects Button */}
            <button className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 hover:from-purple-500/30 hover:to-pink-500/30 flex items-center justify-center transition-all transform hover:scale-105 border border-purple-400/30">
              <svg className="w-6 h-6 text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2m-9 0h10m-10 0l1 16h8l1-16" />
              </svg>
            </button>

            {/* Add Friend */}
            <button className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 hover:from-cyan-500/30 hover:to-blue-500/30 flex items-center justify-center transition-all transform hover:scale-105 border border-cyan-400/30">
              <svg className="w-6 h-6 text-cyan-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
