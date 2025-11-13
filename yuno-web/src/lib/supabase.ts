import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Types
export interface Profile {
  id: string
  nickname: string
  avatar_url?: string
  blur_preference?: boolean
  interests: string[]
  mood?: string
  karma: number
  gender?: string
  age_range?: string
  premium_until?: string
  is_banned: boolean
  created_at: string
  updated_at: string
}

// Auth functions
export async function signInWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })
  return { data, error }
}

export async function signUpWithEmail(email: string, password: string, nickname: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        nickname,
      },
    },
  })
  return { data, error }
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  return { error }
}

export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

export async function getCurrentProfile() {
  const user = await getCurrentUser()
  if (!user) return null

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (error) {
    console.error('Error fetching profile:', error)
    return null
  }

  return data as Profile
}

// Demo login function
export async function signInAsDemo() {
  // Demo kullanıcı bilgileri
  const demoUser = {
    id: '550e8400-e29b-41d4-a716-446655440001',
    email: 'demo@yuno.chat',
    nickname: 'DemoUser',
    karma: 1250,
    interests: ['music', 'gaming', 'travel', 'movies'],
    mood: 'happy',
    is_premium: true
  }
  
  // Local storage'a demo user bilgilerini kaydet
  localStorage.setItem('demo_user', JSON.stringify(demoUser))
  
  return { data: { user: demoUser }, error: null }
}

// Test function
export async function testSupabaseConnection() {
  try {
    console.log('🔍 Testing Supabase connection...')
    console.log('URL:', supabaseUrl)
    console.log('Key:', supabaseAnonKey?.substring(0, 20) + '...')
    
    // Test database connection
    const { data, error } = await supabase
      .from('profiles')
      .select('count')
      .limit(1)
    
    if (error) {
      console.error('❌ Supabase connection failed:', error)
      return { success: false, error: error.message }
    }
    
    console.log('✅ Supabase connection successful!')
    console.log('Database response:', data)
    
    return { success: true, data }
  } catch (error) {
    console.error('❌ Supabase test error:', error)
    return { success: false, error: String(error) }
  }
}

// Test auth
export async function testSupabaseAuth() {
  try {
    console.log('🔍 Testing Supabase Auth...')
    
    const { data: { session }, error } = await supabase.auth.getSession()
    
    if (error) {
      console.error('❌ Auth test failed:', error)
      return { success: false, error: error.message }
    }
    
    console.log('✅ Auth test successful!')
    console.log('Session:', session ? 'Active' : 'No session')
    
    return { success: true, session }
  } catch (error) {
    console.error('❌ Auth test error:', error)
    return { success: false, error: String(error) }
  }
}

// Test realtime
export async function testSupabaseRealtime() {
  try {
    console.log('🔍 Testing Supabase Realtime...')
    
    const channel = supabase
      .channel('test-channel')
      .on('presence', { event: 'sync' }, () => {
        console.log('✅ Realtime connection established!')
      })
      .subscribe()
    
    // Cleanup after 5 seconds
    setTimeout(() => {
      supabase.removeChannel(channel)
      console.log('🧹 Realtime test channel cleaned up')
    }, 5000)
    
    return { success: true, channel }
  } catch (error) {
    console.error('❌ Realtime test error:', error)
    return { success: false, error: String(error) }
  }
}
