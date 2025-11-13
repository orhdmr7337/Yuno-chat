'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function SettingsPage() {
  const router = useRouter()
  const videoRef = useRef<HTMLVideoElement>(null)
  const [activeTab, setActiveTab] = useState('video')
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([])
  const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([])
  const [selectedVideoDevice, setSelectedVideoDevice] = useState('')
  const [selectedAudioDevice, setSelectedAudioDevice] = useState('')
  const [videoEnabled, setVideoEnabled] = useState(true)
  const [audioEnabled, setAudioEnabled] = useState(true)
  const [volume, setVolume] = useState(50)
  const [videoQuality, setVideoQuality] = useState('720p')

  // Cihazları listele
  useEffect(() => {
    const getDevices = async () => {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices()
        setVideoDevices(devices.filter(device => device.kind === 'videoinput'))
        setAudioDevices(devices.filter(device => device.kind === 'audioinput'))
      } catch (error) {
        console.error('Cihazlar alınamadı:', error)
      }
    }

    getDevices()
  }, [])

  // Video önizleme başlat
  useEffect(() => {
    const startVideoPreview = async () => {
      if (videoRef.current && videoEnabled) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: selectedVideoDevice ? { deviceId: selectedVideoDevice } : true,
            audio: false
          })
          videoRef.current.srcObject = stream
        } catch (error) {
          console.error('Video başlatılamadı:', error)
        }
      }
    }

    startVideoPreview()

    return () => {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream
        stream.getTracks().forEach(track => track.stop())
      }
    }
  }, [selectedVideoDevice, videoEnabled])

  const tabs = [
    { id: 'video', name: 'Video & Ses', icon: '🎥' },
    { id: 'profile', name: 'Profil', icon: '👤' },
    { id: 'privacy', name: 'Gizlilik', icon: '🔒' },
    { id: 'notifications', name: 'Bildirimler', icon: '🔔' },
    { id: 'premium', name: 'Premium', icon: '💎' },
    { id: 'support', name: 'Destek', icon: '❓' }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-zinc-900 to-neutral-900 relative overflow-hidden">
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

      <div className="flex h-screen relative z-10">
        {/* Sol Sidebar - Ayar Kategorileri */}
        <div className="w-80 bg-black/30 backdrop-blur-md border-r border-white/10 flex flex-col">
          {/* Header */}
          <div className="p-6 border-b border-white/10">
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => router.back()}
                className="w-12 h-12 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <div>
                <h1 className="text-2xl font-bold text-white">Ayarlar</h1>
                <p className="text-gray-400 text-sm">Hesap ve uygulama ayarları</p>
              </div>
            </div>
          </div>

          {/* Ayar Kategorileri */}
          <div className="flex-1 p-4">
            <div className="space-y-2">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full p-4 rounded-xl transition-all text-left ${
                    activeTab === tab.id
                      ? 'bg-cyan-500/20 border border-cyan-400/30 text-cyan-300'
                      : 'bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{tab.icon}</span>
                    <span className="font-medium">{tab.name}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Ana İçerik Alanı */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === 'video' && (
            <div className="p-8">
              <h2 className="text-3xl font-bold text-white mb-8">Video & Ses Ayarları</h2>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Video Önizleme */}
                <div className="space-y-6">
                  <div className="bg-black/40 backdrop-blur-md rounded-3xl p-6 border border-cyan-400/30">
                    <h3 className="text-xl font-semibold text-white mb-4">📹 Kamera Önizleme</h3>
                    
                    <div className="aspect-video bg-black rounded-2xl overflow-hidden mb-4 relative">
                      {videoEnabled ? (
                        <video
                          ref={videoRef}
                          autoPlay
                          muted
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-800">
                          <div className="text-center">
                            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636" />
                            </svg>
                            <p className="text-gray-400">Kamera Kapalı</p>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-center space-x-4">
                      <button
                        onClick={() => setVideoEnabled(!videoEnabled)}
                        className={`p-3 rounded-xl transition-all ${
                          videoEnabled 
                            ? 'bg-green-500/20 text-green-300 border border-green-400/30' 
                            : 'bg-red-500/20 text-red-300 border border-red-400/30'
                        }`}
                      >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          {videoEnabled ? (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18 21l-3-3m-3-3L9 12m3-3l3-3m-3 3L9 12" />
                          )}
                        </svg>
                      </button>
                      
                      <button
                        onClick={() => setAudioEnabled(!audioEnabled)}
                        className={`p-3 rounded-xl transition-all ${
                          audioEnabled 
                            ? 'bg-green-500/20 text-green-300 border border-green-400/30' 
                            : 'bg-red-500/20 text-red-300 border border-red-400/30'
                        }`}
                      >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          {audioEnabled ? (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                          ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                          )}
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Cihaz Ayarları */}
                <div className="space-y-6">
                  {/* Kamera Seçimi */}
                  <div className="bg-black/40 backdrop-blur-md rounded-3xl p-6 border border-cyan-400/30">
                    <h3 className="text-xl font-semibold text-white mb-4">📷 Kamera</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-gray-300 mb-2">Kamera Seç</label>
                        <select
                          value={selectedVideoDevice}
                          onChange={(e) => setSelectedVideoDevice(e.target.value)}
                          className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-400/50"
                        >
                          <option value="">Varsayılan Kamera</option>
                          {videoDevices.map(device => (
                            <option key={device.deviceId} value={device.deviceId} className="bg-gray-800">
                              {device.label || `Kamera ${device.deviceId.slice(0, 8)}`}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-gray-300 mb-2">Video Kalitesi</label>
                        <select
                          value={videoQuality}
                          onChange={(e) => setVideoQuality(e.target.value)}
                          className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-400/50"
                        >
                          <option value="480p" className="bg-gray-800">480p (Düşük)</option>
                          <option value="720p" className="bg-gray-800">720p (Orta)</option>
                          <option value="1080p" className="bg-gray-800">1080p (Yüksek)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Mikrofon Ayarları */}
                  <div className="bg-black/40 backdrop-blur-md rounded-3xl p-6 border border-cyan-400/30">
                    <h3 className="text-xl font-semibold text-white mb-4">🎤 Mikrofon</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-gray-300 mb-2">Mikrofon Seç</label>
                        <select
                          value={selectedAudioDevice}
                          onChange={(e) => setSelectedAudioDevice(e.target.value)}
                          className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-400/50"
                        >
                          <option value="">Varsayılan Mikrofon</option>
                          {audioDevices.map(device => (
                            <option key={device.deviceId} value={device.deviceId} className="bg-gray-800">
                              {device.label || `Mikrofon ${device.deviceId.slice(0, 8)}`}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-gray-300 mb-2">Ses Seviyesi: {volume}%</label>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={volume}
                          onChange={(e) => setVolume(Number(e.target.value))}
                          className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer slider"
                        />
                      </div>

                      {/* Ses Seviyesi Göstergesi */}
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-300 text-sm">Ses Testi:</span>
                        <div className="flex space-x-1">
                          {[...Array(10)].map((_, i) => (
                            <div
                              key={i}
                              className={`w-2 h-6 rounded-full ${
                                i < volume / 10 ? 'bg-cyan-400' : 'bg-gray-600'
                              }`}
                            ></div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Kaydet Butonu */}
              <div className="mt-8 flex justify-end">
                <button className="btn-neon px-8 py-3">
                  💾 Ayarları Kaydet
                </button>
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="p-8">
              <h2 className="text-3xl font-bold text-white mb-8">Profil Ayarları</h2>
              <div className="bg-black/40 backdrop-blur-md rounded-3xl p-6 border border-cyan-400/30">
                <p className="text-gray-300">Profil ayarları burada olacak...</p>
              </div>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="p-8">
              <h2 className="text-3xl font-bold text-white mb-8">Gizlilik Ayarları</h2>
              <div className="bg-black/40 backdrop-blur-md rounded-3xl p-6 border border-cyan-400/30">
                <p className="text-gray-300">Gizlilik ayarları burada olacak...</p>
              </div>
            </div>
          )}

          {/* Diğer tab içerikleri... */}
        </div>
      </div>

      {/* Bottom TabBar */}
      <div className="glass bg-black/30 backdrop-blur-md border-t border-white/10 relative z-10">
        <div className="flex items-center justify-center py-4 px-6">
          <div className="flex items-center space-x-6">
            {/* Mesajlar */}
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

            {/* Ayarlar - Aktif */}
            <button className="flex flex-col items-center space-y-1 text-orange-300">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500/30 to-red-500/30 flex items-center justify-center border border-orange-400/30">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
                </svg>
              </div>
              <span className="text-xs">Ayarlar</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
