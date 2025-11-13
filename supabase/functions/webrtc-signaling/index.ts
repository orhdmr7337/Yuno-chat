// Supabase Edge Function - WebRTC Signaling
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { type, sessionId, offer, answer, candidate, userId } = await req.json()

    switch (type) {
      case 'offer':
        // Store offer in database
        await supabase
          .from('webrtc_signals')
          .insert({
            session_id: sessionId,
            user_id: userId,
            signal_type: 'offer',
            signal_data: offer,
            created_at: new Date().toISOString()
          })
        
        // Notify other participant via Realtime
        await supabase
          .channel(`session_${sessionId}`)
          .send({
            type: 'broadcast',
            event: 'webrtc_offer',
            payload: { offer, userId }
          })
        break

      case 'answer':
        // Store answer
        await supabase
          .from('webrtc_signals')
          .insert({
            session_id: sessionId,
            user_id: userId,
            signal_type: 'answer',
            signal_data: answer
          })
        
        // Notify caller
        await supabase
          .channel(`session_${sessionId}`)
          .send({
            type: 'broadcast',
            event: 'webrtc_answer',
            payload: { answer, userId }
          })
        break

      case 'ice-candidate':
        // Store ICE candidate
        await supabase
          .from('webrtc_signals')
          .insert({
            session_id: sessionId,
            user_id: userId,
            signal_type: 'ice-candidate',
            signal_data: candidate
          })
        
        // Notify other participant
        await supabase
          .channel(`session_${sessionId}`)
          .send({
            type: 'broadcast',
            event: 'webrtc_ice_candidate',
            payload: { candidate, userId }
          })
        break

      default:
        throw new Error('Unknown signal type')
    }

    return new Response(
      JSON.stringify({ success: true }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )

  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})
