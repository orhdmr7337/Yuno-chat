'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Group {
  id: string
  name: string
  category: string
  memberCount: number
  isActive: boolean
  avatar: string
  description: string
  language: string
  country: string
}

interface Category {
  id: string
  name: string
  icon: string
  groups: Group[]
}

export default function GroupsPage() {
  const router = useRouter()
  const [selectedCategory, setSelectedCategory] = useState('gaming')
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null)
  const [selectedUser, setSelectedUser] = useState<any>(null)

  // Mock kategoriler ve gruplar
  const categories: Category[] = [
    {
      id: 'gaming',
      name: 'Oyun',
      icon: '🎮',
      groups: [
        {
          id: '1',
          name: 'CS2 Türkiye',
          category: 'gaming',
          memberCount: 1247,
          isActive: true,
          avatar: 'CS',
          description: 'Counter-Strike 2 Türk oyuncuları',
          language: 'Türkçe',
          country: '🇹🇷'
        },
        {
          id: '2',
          name: 'Valorant Pro',
          category: 'gaming',
          memberCount: 892,
          isActive: true,
          avatar: 'VP',
          description: 'Valorant profesyonel oyuncuları',
          language: 'English',
          country: '🌍'
        },
        {
          id: '3',
          name: 'Mobile Legends',
          category: 'gaming',
          memberCount: 634,
          isActive: false,
          avatar: 'ML',
          description: 'Mobile Legends turnuvaları',
          language: 'Türkçe',
          country: '🇹🇷'
        }
      ]
    },
    {
      id: 'music',
      name: 'Müzik',
      icon: '🎵',
      groups: [
        {
          id: '4',
          name: 'Rock Severler',
          category: 'music',
          memberCount: 456,
          isActive: true,
          avatar: 'RS',
          description: 'Rock müzik tutkunları',
          language: 'Türkçe',
          country: '🇹🇷'
        },
        {
          id: '5',
          name: 'Electronic Beats',
          category: 'music',
          memberCount: 789,
          isActive: true,
          avatar: 'EB',
          description: 'Electronic music lovers',
          language: 'English',
          country: '🌍'
        }
      ]
    },
    {
      id: 'study',
      name: 'Eğitim',
      icon: '📚',
      groups: [
        {
          id: '6',
          name: 'Yazılım Geliştirme',
          category: 'study',
          memberCount: 1123,
          isActive: true,
          avatar: 'YG',
          description: 'Yazılım geliştirme öğreniyoruz',
          language: 'Türkçe',
          country: '🇹🇷'
        },
        {
          id: '7',
          name: 'English Practice',
          category: 'study',
          memberCount: 567,
          isActive: true,
          avatar: 'EP',
          description: 'Practice English together',
          language: 'English',
          country: '🌍'
        }
      ]
    },
    {
      id: 'lifestyle',
      name: 'Yaşam',
      icon: '🌟',
      groups: [
        {
          id: '8',
          name: 'Seyahat Tutkunları',
          category: 'lifestyle',
          memberCount: 334,
          isActive: true,
          avatar: 'ST',
          description: 'Dünyayı keşfedelim',
          language: 'Türkçe',
          country: '🇹🇷'
        },
        {
          id: '9',
          name: 'Fitness & Health',
          category: 'lifestyle',
          memberCount: 445,
          isActive: false,
          avatar: 'FH',
          description: 'Healthy lifestyle community',
          language: 'English',
          country: '🌍'
        }
      ]
    }
  ]

  const selectedCategoryData = categories.find(cat => cat.id === selectedCategory)

  const handleJoinGroup = (group: Group) => {
    setSelectedGroup(group)
    // Gruba katıl ve video chat'e yönlendir
    setTimeout(() => {
      router.push(`/chat?group=${group.id}`)
    }, 1000)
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

      {/* Sol Sidebar - Kategoriler */}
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
            <h1 className="text-xl font-bold text-white">Gruplar</h1>
            <button className="w-10 h-10 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 flex items-center justify-center transition-colors border border-cyan-400/30">
              <svg className="w-5 h-5 text-cyan-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </button>
          </div>
          
          {/* Arama */}
          <div className="relative">
            <input 
              type="text"
              placeholder="Grup ara..."
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-2 pl-10 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400/50"
            />
            <svg className="w-4 h-4 text-gray-400 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Kategoriler */}
        <div className="p-4 border-b border-white/10">
          <h3 className="text-white font-medium mb-3">Kategoriler</h3>
          <div className="space-y-2">
            {categories.map(category => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`w-full p-3 rounded-xl transition-all text-left ${
                  selectedCategory === category.id
                    ? 'bg-cyan-500/20 border border-cyan-400/30 text-cyan-300'
                    : 'bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{category.icon}</span>
                  <div>
                    <p className="font-medium">{category.name}</p>
                    <p className="text-xs opacity-70">{category.groups.length} grup</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Seçili Kategorinin Grupları */}
        <div className="flex-1 overflow-y-auto p-4">
          <h3 className="text-white font-medium mb-3">
            {selectedCategoryData?.icon} {selectedCategoryData?.name} Grupları
          </h3>
          <div className="space-y-3">
            {selectedCategoryData?.groups.map(group => (
              <div
                key={group.id}
                className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:border-cyan-400/30 transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-xl flex items-center justify-center">
                      <span className="text-white font-bold text-sm">{group.avatar}</span>
                    </div>
                    <div>
                      <h4 className="text-white font-medium">{group.name}</h4>
                      <p className="text-xs text-gray-400">{group.description}</p>
                    </div>
                  </div>
                  <div className={`w-3 h-3 rounded-full ${group.isActive ? 'bg-green-400' : 'bg-gray-400'}`}></div>
                </div>

                <div className="flex items-center justify-between text-xs text-gray-400 mb-3">
                  <span>{group.country} {group.language}</span>
                  <span>{group.memberCount.toLocaleString()} üye</span>
                </div>

                <button
                  onClick={() => handleJoinGroup(group)}
                  disabled={!group.isActive}
                  className={`w-full py-2 px-4 rounded-lg font-medium transition-all ${
                    group.isActive
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white transform hover:scale-105'
                      : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {group.isActive ? '🎥 Gruba Katıl' : '⏸️ Pasif'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Ana İçerik Alanı - Video Grid */}
      <div className="flex-1 flex flex-col relative z-10">
        {selectedGroup ? (
          /* Grup Video Grid */
          <div className="flex-1 flex flex-col p-6">
            {/* Grup Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold">{selectedGroup.avatar}</span>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">{selectedGroup.name}</h2>
                  <p className="text-gray-400 text-sm">{selectedGroup.memberCount.toLocaleString()} üye • {selectedGroup.language}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <button className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-xl border border-red-400/30 transition-all">
                  🚪 Gruptan Ayrıl
                </button>
                <button className="px-4 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 rounded-xl border border-cyan-400/30 transition-all">
                  ⚙️ Ayarlar
                </button>
              </div>
            </div>

            {/* Video Grid - 4x3 Layout */}
            <div className="flex-1 grid grid-cols-4 gap-4 mb-6">
              {/* Mock kullanıcı videoları */}
              {[
                { name: 'Sarah', avatar: 'S', speaking: true, muted: false },
                { name: 'Mike', avatar: 'M', speaking: false, muted: false },
                { name: 'Emma', avatar: 'E', speaking: false, muted: true },
                { name: 'Alex', avatar: 'A', speaking: false, muted: false },
                { name: 'Luna', avatar: 'L', speaking: false, muted: false },
                { name: 'David', avatar: 'D', speaking: false, muted: false },
                { name: 'Sophie', avatar: 'So', speaking: false, muted: false },
                { name: 'James', avatar: 'J', speaking: false, muted: true },
                { name: 'You', avatar: 'Y', speaking: false, muted: false },
                { name: '', avatar: '', speaking: false, muted: false }, // Boş slot
                { name: '', avatar: '', speaking: false, muted: false }, // Boş slot
                { name: '', avatar: '', speaking: false, muted: false }  // Boş slot
              ].map((user, index) => (
                <button
                  key={index}
                  onClick={() => user.name && setSelectedUser(user)}
                  className={`aspect-video bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 hover:border-cyan-400/50 transition-all relative overflow-hidden ${
                    user.name ? 'cursor-pointer hover:scale-105' : 'cursor-default'
                  } ${user.speaking ? 'ring-2 ring-green-400' : ''}`}
                >
                  {user.name ? (
                    <>
                      {/* Video Placeholder */}
                      <div className="w-full h-full bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center">
                        <div className="text-center">
                          <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full flex items-center justify-center mb-2 mx-auto">
                            <span className="text-white font-bold">{user.avatar}</span>
                          </div>
                          <p className="text-white text-sm font-medium">{user.name}</p>
                        </div>
                      </div>
                      
                      {/* Status Indicators */}
                      <div className="absolute top-2 left-2 flex space-x-1">
                        {user.speaking && (
                          <div className="bg-green-500/80 backdrop-blur-sm rounded-full px-2 py-1">
                            <span className="text-white text-xs">🎤</span>
                          </div>
                        )}
                        {user.muted && (
                          <div className="bg-red-500/80 backdrop-blur-sm rounded-full px-2 py-1">
                            <span className="text-white text-xs">🔇</span>
                          </div>
                        )}
                      </div>
                      
                      {/* Name Label */}
                      <div className="absolute bottom-2 left-2 right-2">
                        <div className="bg-black/50 backdrop-blur-sm rounded-lg px-2 py-1">
                          <p className="text-white text-xs truncate">{user.name}</p>
                        </div>
                      </div>
                    </>
                  ) : (
                    /* Boş Slot */
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="text-center text-gray-500">
                        <svg className="w-8 h-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        <p className="text-xs">Boş</p>
                      </div>
                    </div>
                  )}
                </button>
              ))}
            </div>

            {/* Alt Kontrol Çubuğu */}
            <div className="bg-black/40 backdrop-blur-md rounded-2xl p-4 border border-white/10">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <button className="w-12 h-12 bg-green-500/20 hover:bg-green-500/30 rounded-xl flex items-center justify-center transition-all border border-green-400/30">
                    <svg className="w-6 h-6 text-green-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                    </svg>
                  </button>
                  
                  <button className="w-12 h-12 bg-blue-500/20 hover:bg-blue-500/30 rounded-xl flex items-center justify-center transition-all border border-blue-400/30">
                    <svg className="w-6 h-6 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </button>
                  
                  <button className="w-12 h-12 bg-purple-500/20 hover:bg-purple-500/30 rounded-xl flex items-center justify-center transition-all border border-purple-400/30">
                    <svg className="w-6 h-6 text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2m-9 0h10m-10 0l1 16h8l1-16" />
                    </svg>
                  </button>
                </div>
                
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2 text-gray-400 text-sm">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span>9 aktif üye</span>
                  </div>
                  
                  <button className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-xl border border-red-400/30 transition-all">
                    📞 Ayrıl
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Grup Seçilmemiş */
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-cyan-400/20 to-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-cyan-400/30">
                <svg className="w-12 h-12 text-cyan-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Grup Seç</h2>
              <p className="text-gray-400">Sol panelden bir kategori seç ve gruba katıl</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
