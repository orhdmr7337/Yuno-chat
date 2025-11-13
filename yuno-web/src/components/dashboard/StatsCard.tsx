interface StatsCardProps {
  user: {
    karma: number
    premium_until?: string
  }
}

export function StatsCard({ user }: StatsCardProps) {
  return (
    <div className="bg-black/40 backdrop-blur-md rounded-3xl shadow-2xl p-6 border border-cyan-400/30 relative overflow-hidden">
      {/* Neon Glow Effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-400/10 to-blue-500/10 rounded-3xl"></div>
      <h3 className="text-xl font-semibold text-white mb-4 relative z-10">📊 İstatistikler</h3>
      
      <div className="space-y-4 relative z-10">
        {/* Karma */}
        <div className="flex justify-between items-center">
          <span className="text-gray-300">Karma:</span>
          <div className="flex items-center space-x-2">
            <span className="font-medium text-cyan-400">{user.karma.toLocaleString()}</span>
            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
          </div>
        </div>
        
        {/* Premium Status */}
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Üyelik:</span>
          <div className="flex items-center space-x-2">
            {user.premium_until && new Date(user.premium_until) > new Date() ? (
              <>
                <span className="font-medium text-purple-600">Premium</span>
                <span className="text-lg">⭐</span>
              </>
            ) : (
              <span className="font-medium text-gray-500">Ücretsiz</span>
            )}
          </div>
        </div>
        
        {/* Mock Stats */}
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Toplam Sohbet:</span>
          <span className="font-medium">42</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Arkadaş:</span>
          <span className="font-medium">8</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Bu Hafta:</span>
          <span className="font-medium text-blue-600">12 sohbet</span>
        </div>
      </div>
      
      {/* Progress Bar */}
      <div className="mt-6">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Seviye İlerlemesi</span>
          <span>Seviye 5</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-500 h-2 rounded-full transition-all duration-300" 
            style={{ width: '65%' }}
          ></div>
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Seviye 6 için 350 karma daha gerekli
        </p>
      </div>
    </div>
  )
}
