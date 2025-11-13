'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface User {
  id: string
  nickname: string
  avatar: string
  status: 'online' | 'offline' | 'away'
  lastMessage?: string
  lastSeen: string
  unreadCount: number
  country: string
  isTyping?: boolean
}

export default function MessagesPage() {
  const router = useRouter()
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<any[]>([])
  const [activeCategory, setActiveCategory] = useState<'friends' | 'groups'>('friends')

  // Mock kullanıcı listesi
  const users: User[] = [
    {
      id: '1',
      nickname: 'Sarah',
      avatar: 'S',
      status: 'online',
      lastMessage: 'Merhaba! Nasılsın?',
      lastSeen: '2 dk önce',
      unreadCount: 3,
      country: '🇺🇸',
      isTyping: true
    },
    {
      id: '2', 
      nickname: 'Mike',
      avatar: 'M',
      status: 'online',
      lastMessage: 'Video call yapalım mı?',
      lastSeen: '5 dk önce',
      unreadCount: 1,
      country: '🇬🇧'
    },
    {
      id: '3',
      nickname: 'Emma',
      avatar: 'E', 
      status: 'away',
      lastMessage: 'Teşekkürler!',
      lastSeen: '1 saat önce',
      unreadCount: 0,
      country: '🇩🇪'
    },
    {
      id: '4',
      nickname: 'Alex',
      avatar: 'A',
      status: 'offline',
      lastMessage: 'Yarın görüşürüz',
      lastSeen: '3 saat önce', 
      unreadCount: 0,
      country: '🇫🇷'
    },
    {
      id: '5',
      nickname: 'Luna',
      avatar: 'L',
      status: 'online',
      lastMessage: 'Harika bir gün!',
      lastSeen: '10 dk önce',
      unreadCount: 2,
      country: '🇹🇷'
    }
  ]

  const handleSendMessage = () => {
    if (!message.trim() || !selectedUser) return
    
    const newMessage = {
      id: Date.now(),
      text: message,
      sender: 'me',
      timestamp: new Date().toLocaleTimeString()
    }
    
    setMessages([...messages, newMessage])
    setMessage('')
  }

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'online': return 'bg-green-400'
      case 'away': return 'bg-yellow-400' 
      case 'offline': return 'bg-gray-400'
      default: return 'bg-gray-400'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-zinc-900 to-neutral-900 flex relative overflow-hidden">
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
      <div className="absolute bottom-20 right-10 w-24 h-24 bg-pink-400/20 rounded-full blur-xl animate-pulse" style={{animationDelay: '1s'}}></div>

      {/* Kullanıcı Listesi - Sol Panel */}
      <div className="w-80 bg-black/30 backdrop-blur-md border-r border-white/10 flex flex-col relative z-10">
        {/* Header */}
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center justify-between mb-4">
            <button 
              onClick={() => router.back()}
              className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="text-xl font-bold text-white">Mesajlar</h1>
            <button className="w-10 h-10 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 flex items-center justify-center transition-colors border border-cyan-400/30">
              <svg className="w-5 h-5 text-cyan-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </button>
          </div>
          
          {/* Kategori Tabs */}
          <div className="flex bg-white/10 rounded-xl p-1 mb-4">
            <button
              onClick={() => setActiveCategory('friends')}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                activeCategory === 'friends'
                  ? 'bg-cyan-500/30 text-cyan-300 border border-cyan-400/30'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              👥 Arkadaşlar
            </button>
            <button
              onClick={() => setActiveCategory('groups')}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                activeCategory === 'groups'
                  ? 'bg-purple-500/30 text-purple-300 border border-purple-400/30'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              🎮 Gruplar
            </button>
          </div>

          {/* Arama */}
          <div className="relative">
            <input 
              type="text"
              placeholder={activeCategory === 'friends' ? 'Arkadaş ara...' : 'Grup ara...'}
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-2 pl-10 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400/50"
            />
            <svg className="w-4 h-4 text-gray-400 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Kullanıcı Listesi */}
        <div className="flex-1 overflow-y-auto">
          {users.map(user => (
            <button
              key={user.id}
              onClick={() => setSelectedUser(user)}
              className={`w-full p-4 border-b border-white/5 hover:bg-white/5 transition-colors text-left ${
                selectedUser?.id === user.id ? 'bg-cyan-500/20 border-r-2 border-r-cyan-400' : ''
              }`}
            >
              <div className="flex items-center space-x-3">
                {/* Avatar */}
                <div className="relative">
                  <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold">{user.avatar}</span>
                  </div>
                  <div className={`absolute -bottom-1 -right-1 w-4 h-4 ${getStatusColor(user.status)} rounded-full border-2 border-black`}></div>
                  {user.unreadCount > 0 && (
                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">{user.unreadCount}</span>
                    </div>
                  )}
                </div>

                {/* Kullanıcı Bilgisi */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <h3 className="text-white font-medium truncate">{user.nickname}</h3>
                      <span className="text-lg">{user.country}</span>
                    </div>
                    <span className="text-xs text-gray-400">{user.lastSeen}</span>
                  </div>
                  
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-sm text-gray-300 truncate">
                      {user.isTyping ? (
                        <span className="text-cyan-400 italic">yazıyor...</span>
                      ) : (
                        user.lastMessage
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Sohbet Alanı - Sağ Panel */}
      <div className="flex-1 flex flex-col relative z-10">
        {selectedUser ? (
          <>
            {/* Sohbet Header */}
            <div className="p-4 bg-black/30 backdrop-blur-md border-b border-white/10">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold">{selectedUser.avatar}</span>
                    </div>
                    <div className={`absolute -bottom-1 -right-1 w-3 h-3 ${getStatusColor(selectedUser.status)} rounded-full border border-black`}></div>
                  </div>
                  <div>
                    <h2 className="text-white font-medium">{selectedUser.nickname} {selectedUser.country}</h2>
                    <p className="text-xs text-gray-400">
                      {selectedUser.status === 'online' ? 'Çevrimiçi' : selectedUser.lastSeen}
                    </p>
                  </div>
                </div>

                {/* Sohbet Aksiyonları */}
                <div className="flex items-center space-x-2">
                  <button className="w-10 h-10 rounded-xl bg-green-500/20 hover:bg-green-500/30 flex items-center justify-center transition-colors border border-green-400/30">
                    <svg className="w-5 h-5 text-green-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </button>
                  <button 
                    onClick={() => router.push('/chat')}
                    className="w-10 h-10 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 flex items-center justify-center transition-colors border border-purple-400/30"
                  >
                    <svg className="w-5 h-5 text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Mesajlar */}
            <div className="flex-1 p-4 overflow-y-auto">
              <div className="space-y-4">
                {/* Örnek mesajlar */}
                <div className="flex justify-start">
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl rounded-bl-md px-4 py-2 max-w-xs">
                    <p className="text-white text-sm">Merhaba! Nasılsın?</p>
                    <span className="text-xs text-gray-400">14:30</span>
                  </div>
                </div>
                
                <div className="flex justify-end">
                  <div className="bg-gradient-to-r from-cyan-500 to-blue-500 rounded-2xl rounded-br-md px-4 py-2 max-w-xs">
                    <p className="text-white text-sm">İyiyim, teşekkürler! Sen nasılsın?</p>
                    <span className="text-xs text-cyan-100">14:32</span>
                  </div>
                </div>

                {messages.map(msg => (
                  <div key={msg.id} className="flex justify-end">
                    <div className="bg-gradient-to-r from-cyan-500 to-blue-500 rounded-2xl rounded-br-md px-4 py-2 max-w-xs">
                      <p className="text-white text-sm">{msg.text}</p>
                      <span className="text-xs text-cyan-100">{msg.timestamp}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Mesaj Gönderme */}
            <div className="p-4 bg-black/30 backdrop-blur-md border-t border-white/10">
              <div className="flex items-center space-x-3">
                <button className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                  </svg>
                </button>
                
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Mesajını yaz..."
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400/50"
                  />
                </div>
                
                <button 
                  onClick={handleSendMessage}
                  className="w-10 h-10 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 flex items-center justify-center transition-all transform hover:scale-105 shadow-lg shadow-cyan-400/30"
                >
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </button>
              </div>
            </div>
          </>
        ) : (
          /* Kullanıcı Seçilmemiş */
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-cyan-400/20 to-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-cyan-400/30">
                <svg className="w-12 h-12 text-cyan-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a8.955 8.955 0 01-2.944-.492l-3.515 3.515A1 1 0 015 21V8a8 8 0 018-8 8 8 0 018 8z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Sohbet Başlat</h2>
              <p className="text-gray-400">Sol panelden bir kullanıcı seç ve sohbete başla</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
