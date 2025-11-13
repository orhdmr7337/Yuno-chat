// WebRTC Client for Supabase + Vercel
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export class WebRTCManager {
  private peerConnection: RTCPeerConnection | null = null
  private localStream: MediaStream | null = null
  private remoteStream: MediaStream | null = null
  private sessionId: string
  private userId: string
  private channel: any

  // Free STUN servers (Google's public STUN)
  private iceServers = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' }
  ]

  constructor(sessionId: string, userId: string) {
    this.sessionId = sessionId
    this.userId = userId
    this.setupRealtimeChannel()
  }

  private setupRealtimeChannel() {
    this.channel = supabase
      .channel(`session_${this.sessionId}`)
      .on('broadcast', { event: 'webrtc_offer' }, (payload) => {
        if (payload.payload.userId !== this.userId) {
          this.handleOffer(payload.payload.offer)
        }
      })
      .on('broadcast', { event: 'webrtc_answer' }, (payload) => {
        if (payload.payload.userId !== this.userId) {
          this.handleAnswer(payload.payload.answer)
        }
      })
      .on('broadcast', { event: 'webrtc_ice_candidate' }, (payload) => {
        if (payload.payload.userId !== this.userId) {
          this.handleIceCandidate(payload.payload.candidate)
        }
      })
      .subscribe()
  }

  async initializePeerConnection() {
    this.peerConnection = new RTCPeerConnection({
      iceServers: this.iceServers
    })

    // Handle ICE candidates
    this.peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        this.sendSignal('ice-candidate', { candidate: event.candidate })
      }
    }

    // Handle remote stream
    this.peerConnection.ontrack = (event) => {
      this.remoteStream = event.streams[0]
      this.onRemoteStream?.(this.remoteStream)
    }

    // Handle connection state
    this.peerConnection.onconnectionstatechange = () => {
      console.log('Connection state:', this.peerConnection?.connectionState)
      this.onConnectionStateChange?.(this.peerConnection?.connectionState)
    }
  }

  async getUserMedia(constraints = { video: true, audio: true }) {
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia(constraints)
      
      if (this.peerConnection) {
        // Add tracks to peer connection
        this.localStream.getTracks().forEach(track => {
          this.peerConnection!.addTrack(track, this.localStream!)
        })
      }

      this.onLocalStream?.(this.localStream)
      return this.localStream
    } catch (error) {
      console.error('Error accessing media devices:', error)
      throw error
    }
  }

  async createOffer() {
    if (!this.peerConnection) {
      await this.initializePeerConnection()
    }

    const offer = await this.peerConnection!.createOffer()
    await this.peerConnection!.setLocalDescription(offer)
    
    await this.sendSignal('offer', { offer })
  }

  async handleOffer(offer: RTCSessionDescriptionInit) {
    if (!this.peerConnection) {
      await this.initializePeerConnection()
    }

    await this.peerConnection!.setRemoteDescription(offer)
    const answer = await this.peerConnection!.createAnswer()
    await this.peerConnection!.setLocalDescription(answer)
    
    await this.sendSignal('answer', { answer })
  }

  async handleAnswer(answer: RTCSessionDescriptionInit) {
    if (this.peerConnection) {
      await this.peerConnection.setRemoteDescription(answer)
    }
  }

  async handleIceCandidate(candidate: RTCIceCandidateInit) {
    if (this.peerConnection) {
      await this.peerConnection.addIceCandidate(candidate)
    }
  }

  private async sendSignal(type: string, data: any) {
    try {
      const response = await fetch('/api/webrtc-signaling', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
        },
        body: JSON.stringify({
          type,
          sessionId: this.sessionId,
          userId: this.userId,
          ...data
        })
      })

      if (!response.ok) {
        throw new Error('Failed to send signal')
      }
    } catch (error) {
      console.error('Error sending signal:', error)
    }
  }

  toggleVideo() {
    if (this.localStream) {
      const videoTrack = this.localStream.getVideoTracks()[0]
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled
        return videoTrack.enabled
      }
    }
    return false
  }

  toggleAudio() {
    if (this.localStream) {
      const audioTrack = this.localStream.getAudioTracks()[0]
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled
        return audioTrack.enabled
      }
    }
    return false
  }

  async disconnect() {
    // Stop local stream
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop())
    }

    // Close peer connection
    if (this.peerConnection) {
      this.peerConnection.close()
    }

    // Unsubscribe from channel
    if (this.channel) {
      await supabase.removeChannel(this.channel)
    }
  }

  // Event handlers (set by components)
  onLocalStream?: (stream: MediaStream) => void
  onRemoteStream?: (stream: MediaStream) => void
  onConnectionStateChange?: (state: string) => void
}

// Vercel API Route Helper
export async function createWebRTCSignalingAPI(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    // Forward to Supabase Edge Function
    const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/webrtc-signaling`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': req.headers.authorization
      },
      body: JSON.stringify(req.body)
    })

    const data = await response.json()
    res.status(response.status).json(data)
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
}
