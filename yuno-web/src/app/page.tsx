'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function LandingPage() {
  const [isLoading, setIsLoading] = useState(false)

  const handleQuickStart = () => {
    setIsLoading(true)
    // Redirect to auth with guest mode
    window.location.href = '/auth?mode=guest'
  }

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
      <div className="absolute top-40 right-20 w-24 h-24 bg-pink-400/20 rounded-full blur-xl animate-pulse" style={{animationDelay: '1s'}}></div>
      <div className="absolute bottom-40 left-1/4 w-20 h-20 bg-yellow-400/20 rounded-full blur-xl animate-pulse" style={{animationDelay: '2s'}}></div>
      {/* Navigation */}
      <nav className="glass fixed w-full top-0 z-50 border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 rounded-2xl flex items-center justify-center animate-glow">
                  <span className="text-white font-bold text-xl">Y</span>
                </div>
                <div className="absolute -inset-1 bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 rounded-2xl blur opacity-40 animate-pulse"></div>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">
                  Yuno Chat
                </h1>
                <p className="text-xs text-cyan-300 font-medium">Connect Globally</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Link 
                href="/auth?mode=login"
                className="text-white/80 hover:text-cyan-300 font-medium transition-all duration-300 px-6 py-3 rounded-xl hover:bg-white/10"
              >
                Sign In
              </Link>
              <Link 
                href="/auth?mode=register"
                className="btn-primary"
              >
                Get Started Free
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="pt-32 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left Content */}
            <div className="relative">
              {/* Background Elements */}
              <div className="absolute -top-20 -left-20 w-72 h-72 bg-gradient-to-br from-cyan-400/30 to-blue-600/30 rounded-full blur-3xl animate-float"></div>
              <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-gradient-to-br from-purple-400/30 to-pink-600/30 rounded-full blur-3xl animate-float" style={{animationDelay: '1s'}}></div>
              
              <div className="relative z-10">
                <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-full border border-cyan-400/30 mb-8">
                  <span className="w-2 h-2 bg-green-400 rounded-full mr-3 animate-pulse"></span>
                  <span className="text-sm font-medium text-cyan-200">1M+ users online now</span>
                </div>
                
                <h1 className="text-6xl lg:text-7xl font-black mb-8 leading-none">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 block">Connect</span>
                  <span className="text-white">with strangers</span>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 block">worldwide</span>
                </h1>
                
                <p className="text-xl text-gray-300 mb-10 leading-relaxed max-w-lg">
                  Experience the next generation of anonymous video chat. AI-powered matching, 
                  premium effects, and crystal-clear connections.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4 mb-12">
                  <button 
                    onClick={handleQuickStart}
                    disabled={isLoading}
                    className="btn-primary text-lg px-10 py-4 relative overflow-hidden group"
                  >
                    <span className="relative z-10">
                      {isLoading ? 'Connecting...' : 'Start Chatting Now'}
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-violet-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </button>
                  <button className="btn-secondary text-lg px-10 py-4">
                    Watch Demo
                  </button>
                </div>
                
                {/* Trust Indicators */}
                <div className="flex items-center space-x-8 text-sm text-gray-400">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="font-medium">1M+ active users</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
                    <span className="font-medium">100% anonymous</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                    <span className="font-medium">AI protected</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Content - Premium Demo */}
            <div className="relative lg:pl-8">
              <div className="relative">
                {/* Main Demo Container */}
                <div className="glass-card relative overflow-hidden">
                  <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-black rounded-xl overflow-hidden">
                    {/* Browser Bar */}
                    <div className="bg-gray-800/50 px-6 py-4 flex items-center space-x-3 border-b border-gray-700/50">
                      <div className="flex space-x-2">
                        <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                        <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      </div>
                      <div className="flex-1 text-center">
                        <span className="text-gray-400 text-sm font-mono">yuno.chat</span>
                      </div>
                    </div>
                    
                    {/* Video Demo Area */}
                    <div className="aspect-video bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center relative overflow-hidden">
                      {/* Animated Background */}
                      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-pink-500/20 animate-pulse"></div>
                      
                      {/* Demo Content */}
                      <div className="relative z-10 text-center text-white">
                        <div className="w-24 h-24 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-6 animate-glow">
                          <svg className="w-10 h-10" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M8 5v10l7-5-7-5z"/>
                          </svg>
                        </div>
                        <h3 className="text-2xl font-bold mb-2">Live Demo</h3>
                        <p className="text-indigo-200 mb-4">See Yuno Chat in action</p>
                        <button className="px-6 py-2 bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition-colors font-medium">
                          Play Demo
                        </button>
                      </div>
                      
                      {/* Floating UI Elements */}
                      <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm rounded-lg p-3 animate-float">
                        <div className="flex items-center space-x-2">
                          <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-blue-500 rounded-full"></div>
                          <div>
                            <p className="text-white text-sm font-medium">Sarah</p>
                            <p className="text-green-400 text-xs">Connected</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="absolute bottom-4 right-4 bg-black/50 backdrop-blur-sm rounded-lg p-2 animate-float" style={{animationDelay: '1s'}}>
                        <div className="flex space-x-2">
                          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                            <span className="text-white text-sm">🎤</span>
                          </div>
                          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                            <span className="text-white text-sm">📹</span>
                          </div>
                          <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center">
                            <span className="text-white text-sm">📞</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Floating Stats */}
                <div className="absolute -top-6 -right-6 glass-card animate-float">
                  <div className="text-center">
                    <div className="text-2xl font-bold gradient-text">4.9★</div>
                    <div className="text-xs text-gray-600">User Rating</div>
                  </div>
                </div>
                
                <div className="absolute -bottom-6 -left-6 glass-card animate-float" style={{animationDelay: '0.5s'}}>
                  <div className="text-center">
                    <div className="text-2xl font-bold gradient-text-secondary">50+</div>
                    <div className="text-xs text-gray-600">Countries</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Features Section */}
      <section className="py-20 bg-black/20 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              Why choose Yuno Chat?
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              The safest and most feature-rich platform for anonymous video chatting
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="glass-card bg-white/5 backdrop-blur-md border border-white/10">
              <div className="w-12 h-12 bg-gradient-to-br from-cyan-400/20 to-blue-600/20 rounded-lg flex items-center justify-center mb-6 border border-cyan-400/30">
                <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">100% Anonymous</h3>
              <p className="text-gray-300">
                No personal information required. Chat safely without revealing your identity.
              </p>
            </div>

            <div className="glass-card bg-white/5 backdrop-blur-md border border-white/10">
              <div className="w-12 h-12 bg-gradient-to-br from-green-400/20 to-emerald-600/20 rounded-lg flex items-center justify-center mb-6 border border-green-400/30">
                <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">AI Moderation</h3>
              <p className="text-gray-300">
                Advanced AI keeps conversations safe and filters inappropriate content automatically.
              </p>
            </div>

            <div className="glass-card bg-white/5 backdrop-blur-md border border-white/10">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-400/20 to-pink-600/20 rounded-lg flex items-center justify-center mb-6 border border-purple-400/30">
                <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Instant Connection</h3>
              <p className="text-gray-300">
                Connect with someone new in seconds. No waiting, no complicated setup.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black/30 backdrop-blur-md border-t border-white/10 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-gray-400 mb-4 md:mb-0">
              2024 Yuno Chat. Tüm hakları saklıdır.
            </div>
            <div className="flex space-x-6">
              <Link href="/privacy" className="text-gray-400 hover:text-cyan-300 transition-colors">
                Gizlilik
              </Link>
              <Link href="/terms" className="text-gray-400 hover:text-cyan-300 transition-colors">
                Şartlar
              </Link>
              <Link href="/support" className="text-gray-400 hover:text-cyan-300 transition-colors">
                Destek
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
