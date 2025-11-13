# Yuno Chat - WebRTC Implementation Guide

## 🎥 WebRTC Mimarisi

### Genel Yapı
```mermaid
graph TB
    subgraph "Client A"
        A1[React App]
        A2[WebRTC Manager]
        A3[Media Stream]
    end
    
    subgraph "Signaling Server"
        S1[Supabase Realtime]
        S2[Edge Functions]
    end
    
    subgraph "Media Server"
        M1[LiveKit SFU]
        M2[TURN/STUN]
    end
    
    subgraph "Client B"
        B1[React App]
        B2[WebRTC Manager]
        B3[Media Stream]
    end
    
    A1 --> A2
    A2 --> A3
    A2 <--> S1
    S1 <--> S2
    S2 <--> M1
    M1 <--> M2
    M2 <--> B2
    B2 --> B1
    B2 --> B3
```

## 🔧 LiveKit Entegrasyonu

### 1. LiveKit Cloud Setup
```bash
# LiveKit Cloud hesabı oluştur: https://cloud.livekit.io
# API Key ve Secret al
# Project oluştur: yuno-chat

# Environment Variables
LIVEKIT_API_KEY=your-api-key
LIVEKIT_API_SECRET=your-api-secret
LIVEKIT_WS_URL=wss://yuno-chat-xxxxxxxx.livekit.cloud
```

### 2. LiveKit Server SDK (Backend)
```typescript
// lib/livekit-server.ts
import { AccessToken, RoomServiceClient } from 'livekit-server-sdk';

const apiKey = process.env.LIVEKIT_API_KEY!;
const apiSecret = process.env.LIVEKIT_API_SECRET!;
const wsUrl = process.env.LIVEKIT_WS_URL!;

export class LiveKitService {
  private roomService: RoomServiceClient;

  constructor() {
    this.roomService = new RoomServiceClient(wsUrl, apiKey, apiSecret);
  }

  // Create room and generate token
  async createRoom(roomName: string, userId: string, userName: string) {
    // Create room
    const room = await this.roomService.createRoom({
      name: roomName,
      emptyTimeout: 300, // 5 minutes
      maxParticipants: 2,
      metadata: JSON.stringify({
        type: 'video_chat',
        created_at: new Date().toISOString()
      })
    });

    // Generate access token
    const token = new AccessToken(apiKey, apiSecret, {
      identity: userId,
      name: userName,
    });

    token.addGrant({
      room: roomName,
      roomJoin: true,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
    });

    return {
      room,
      token: token.toJwt(),
      wsUrl
    };
  }

  // List active rooms
  async listRooms() {
    const rooms = await this.roomService.listRooms();
    return rooms;
  }

  // End room
  async endRoom(roomName: string) {
    await this.roomService.deleteRoom(roomName);
  }

  // Get room participants
  async getRoomParticipants(roomName: string) {
    const participants = await this.roomService.listParticipants(roomName);
    return participants;
  }
}
```

### 3. Supabase Edge Function (Room Management)
```typescript
// supabase/functions/create-room/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { LiveKitService } from '../_shared/livekit.ts'

serve(async (req) => {
  try {
    const { sessionId, userId, userName } = await req.json()
    
    // Initialize services
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )
    
    const livekit = new LiveKitService()
    
    // Create LiveKit room
    const roomName = `session_${sessionId}`
    const { room, token, wsUrl } = await livekit.createRoom(
      roomName, 
      userId, 
      userName
    )
    
    // Update session with room info
    await supabase
      .from('sessions')
      .update({
        room_id: roomName,
        status: 'active'
      })
      .eq('id', sessionId)
    
    return new Response(
      JSON.stringify({
        success: true,
        data: {
          roomName,
          token,
          wsUrl
        }
      }),
      {
        headers: { 'Content-Type': 'application/json' },
        status: 200,
      }
    )
    
  } catch (error) {
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
      {
        headers: { 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})
```

### 4. Frontend LiveKit Client
```typescript
// lib/livekit-client.ts
import {
  Room,
  RoomEvent,
  RemoteParticipant,
  RemoteTrackPublication,
  RemoteTrack,
  Track,
  createLocalVideoTrack,
  createLocalAudioTrack,
  LocalTrack,
  LocalVideoTrack,
  LocalAudioTrack,
  DataPacket_Kind,
  Participant
} from 'livekit-client';

export class LiveKitManager {
  private room: Room;
  private localVideoTrack: LocalVideoTrack | null = null;
  private localAudioTrack: LocalAudioTrack | null = null;
  
  constructor() {
    this.room = new Room({
      adaptiveStream: true,
      dynacast: true,
      videoCaptureDefaults: {
        resolution: {
          width: 640,
          height: 480,
          frameRate: 30,
        },
      },
    });
    
    this.setupEventListeners();
  }

  private setupEventListeners() {
    // Participant connected
    this.room.on(RoomEvent.ParticipantConnected, (participant: RemoteParticipant) => {
      console.log('Participant connected:', participant.identity);
      this.onParticipantConnected?.(participant);
    });

    // Participant disconnected
    this.room.on(RoomEvent.ParticipantDisconnected, (participant: RemoteParticipant) => {
      console.log('Participant disconnected:', participant.identity);
      this.onParticipantDisconnected?.(participant);
    });

    // Track subscribed
    this.room.on(RoomEvent.TrackSubscribed, (
      track: RemoteTrack,
      publication: RemoteTrackPublication,
      participant: RemoteParticipant
    ) => {
      console.log('Track subscribed:', track.kind);
      this.onTrackSubscribed?.(track, participant);
    });

    // Data received
    this.room.on(RoomEvent.DataReceived, (payload: Uint8Array, participant?: RemoteParticipant) => {
      const message = new TextDecoder().decode(payload);
      this.onDataReceived?.(message, participant);
    });

    // Connection quality changed
    this.room.on(RoomEvent.ConnectionQualityChanged, (quality, participant) => {
      console.log('Connection quality:', quality, participant?.identity);
      this.onConnectionQualityChanged?.(quality, participant);
    });
  }

  // Connect to room
  async connect(wsUrl: string, token: string): Promise<void> {
    try {
      await this.room.connect(wsUrl, token);
      console.log('Connected to room:', this.room.name);
    } catch (error) {
      console.error('Failed to connect:', error);
      throw error;
    }
  }

  // Enable camera
  async enableCamera(deviceId?: string): Promise<LocalVideoTrack> {
    try {
      this.localVideoTrack = await createLocalVideoTrack({
        deviceId,
        resolution: {
          width: 640,
          height: 480,
          frameRate: 30,
        },
      });

      await this.room.localParticipant.publishTrack(this.localVideoTrack);
      return this.localVideoTrack;
    } catch (error) {
      console.error('Failed to enable camera:', error);
      throw error;
    }
  }

  // Enable microphone
  async enableMicrophone(deviceId?: string): Promise<LocalAudioTrack> {
    try {
      this.localAudioTrack = await createLocalAudioTrack({
        deviceId,
        echoCancellation: true,
        noiseSuppression: true,
      });

      await this.room.localParticipant.publishTrack(this.localAudioTrack);
      return this.localAudioTrack;
    } catch (error) {
      console.error('Failed to enable microphone:', error);
      throw error;
    }
  }

  // Toggle camera
  async toggleCamera(): Promise<boolean> {
    if (this.localVideoTrack) {
      const enabled = !this.localVideoTrack.isMuted;
      await this.localVideoTrack.setMuted(enabled);
      return !enabled;
    }
    return false;
  }

  // Toggle microphone
  async toggleMicrophone(): Promise<boolean> {
    if (this.localAudioTrack) {
      const enabled = !this.localAudioTrack.isMuted;
      await this.localAudioTrack.setMuted(enabled);
      return !enabled;
    }
    return false;
  }

  // Send chat message
  sendMessage(message: string): void {
    const data = new TextEncoder().encode(message);
    this.room.localParticipant.publishData(data, DataPacket_Kind.RELIABLE);
  }

  // Disconnect
  async disconnect(): Promise<void> {
    await this.room.disconnect();
  }

  // Event handlers (to be set by components)
  onParticipantConnected?: (participant: RemoteParticipant) => void;
  onParticipantDisconnected?: (participant: RemoteParticipant) => void;
  onTrackSubscribed?: (track: RemoteTrack, participant: RemoteParticipant) => void;
  onDataReceived?: (message: string, participant?: RemoteParticipant) => void;
  onConnectionQualityChanged?: (quality: any, participant?: Participant) => void;

  // Getters
  get isConnected(): boolean {
    return this.room.state === 'connected';
  }

  get participants(): RemoteParticipant[] {
    return Array.from(this.room.participants.values());
  }

  get localParticipant() {
    return this.room.localParticipant;
  }
}
```

## 🎛️ React Hooks ve Components

### 1. useLiveKit Hook
```typescript
// hooks/useLiveKit.ts
import { useState, useEffect, useRef } from 'react';
import { LiveKitManager } from '../lib/livekit-client';
import { RemoteParticipant, RemoteTrack } from 'livekit-client';

export const useLiveKit = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [participants, setParticipants] = useState<RemoteParticipant[]>([]);
  const [isCameraEnabled, setIsCameraEnabled] = useState(false);
  const [isMicEnabled, setIsMicEnabled] = useState(false);
  const [connectionQuality, setConnectionQuality] = useState<string>('good');
  
  const livekitRef = useRef<LiveKitManager | null>(null);

  useEffect(() => {
    const livekit = new LiveKitManager();
    livekitRef.current = livekit;

    // Setup event handlers
    livekit.onParticipantConnected = (participant) => {
      setParticipants(prev => [...prev, participant]);
    };

    livekit.onParticipantDisconnected = (participant) => {
      setParticipants(prev => prev.filter(p => p.identity !== participant.identity));
    };

    livekit.onConnectionQualityChanged = (quality) => {
      setConnectionQuality(quality);
    };

    return () => {
      livekit.disconnect();
    };
  }, []);

  const connect = async (wsUrl: string, token: string) => {
    if (!livekitRef.current) return;
    
    try {
      await livekitRef.current.connect(wsUrl, token);
      setIsConnected(true);
    } catch (error) {
      console.error('Connection failed:', error);
      throw error;
    }
  };

  const enableCamera = async (deviceId?: string) => {
    if (!livekitRef.current) return;
    
    try {
      await livekitRef.current.enableCamera(deviceId);
      setIsCameraEnabled(true);
    } catch (error) {
      console.error('Camera enable failed:', error);
      throw error;
    }
  };

  const enableMicrophone = async (deviceId?: string) => {
    if (!livekitRef.current) return;
    
    try {
      await livekitRef.current.enableMicrophone(deviceId);
      setIsMicEnabled(true);
    } catch (error) {
      console.error('Microphone enable failed:', error);
      throw error;
    }
  };

  const toggleCamera = async () => {
    if (!livekitRef.current) return;
    
    const enabled = await livekitRef.current.toggleCamera();
    setIsCameraEnabled(enabled);
    return enabled;
  };

  const toggleMicrophone = async () => {
    if (!livekitRef.current) return;
    
    const enabled = await livekitRef.current.toggleMicrophone();
    setIsMicEnabled(enabled);
    return enabled;
  };

  const sendMessage = (message: string) => {
    if (!livekitRef.current) return;
    livekitRef.current.sendMessage(message);
  };

  const disconnect = async () => {
    if (!livekitRef.current) return;
    
    await livekitRef.current.disconnect();
    setIsConnected(false);
    setParticipants([]);
    setIsCameraEnabled(false);
    setIsMicEnabled(false);
  };

  return {
    isConnected,
    participants,
    isCameraEnabled,
    isMicEnabled,
    connectionQuality,
    connect,
    enableCamera,
    enableMicrophone,
    toggleCamera,
    toggleMicrophone,
    sendMessage,
    disconnect,
    livekit: livekitRef.current
  };
};
```

### 2. VideoChat Component
```tsx
// components/VideoChat.tsx
import React, { useEffect, useRef, useState } from 'react';
import { useLiveKit } from '../hooks/useLiveKit';
import { RemoteTrack, Track } from 'livekit-client';

interface VideoChatProps {
  sessionId: string;
  userId: string;
  userName: string;
  onMessage?: (message: string) => void;
  onParticipantJoin?: (participantId: string) => void;
  onParticipantLeave?: (participantId: string) => void;
}

export const VideoChat: React.FC<VideoChatProps> = ({
  sessionId,
  userId,
  userName,
  onMessage,
  onParticipantJoin,
  onParticipantLeave
}) => {
  const {
    isConnected,
    participants,
    isCameraEnabled,
    isMicEnabled,
    connectionQuality,
    connect,
    enableCamera,
    enableMicrophone,
    toggleCamera,
    toggleMicrophone,
    sendMessage,
    disconnect,
    livekit
  } = useLiveKit();

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize connection
  useEffect(() => {
    const initializeConnection = async () => {
      try {
        // Get room token from backend
        const response = await fetch('/api/create-room', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId, userId, userName })
        });

        const { data } = await response.json();
        
        // Connect to LiveKit
        await connect(data.wsUrl, data.token);
        
        // Enable media
        const videoTrack = await enableCamera();
        const audioTrack = await enableMicrophone();
        
        // Attach local video
        if (localVideoRef.current && videoTrack) {
          videoTrack.attach(localVideoRef.current);
        }
        
        setIsInitialized(true);
      } catch (error) {
        console.error('Failed to initialize connection:', error);
      }
    };

    if (!isInitialized) {
      initializeConnection();
    }

    return () => {
      disconnect();
    };
  }, [sessionId, userId, userName]);

  // Handle remote tracks
  useEffect(() => {
    if (!livekit) return;

    livekit.onTrackSubscribed = (track: RemoteTrack, participant) => {
      if (track.kind === Track.Kind.Video && remoteVideoRef.current) {
        track.attach(remoteVideoRef.current);
      }
    };

    livekit.onDataReceived = (message: string, participant) => {
      onMessage?.(message);
    };

    livekit.onParticipantConnected = (participant) => {
      onParticipantJoin?.(participant.identity);
    };

    livekit.onParticipantDisconnected = (participant) => {
      onParticipantLeave?.(participant.identity);
    };
  }, [livekit, onMessage, onParticipantJoin, onParticipantLeave]);

  const handleSendMessage = (message: string) => {
    sendMessage(message);
  };

  return (
    <div className="video-chat">
      {/* Connection Status */}
      <div className="connection-status">
        <div className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`}>
          {isConnected ? '🟢 Connected' : '🔴 Disconnected'}
        </div>
        <div className="quality-indicator">
          Quality: {connectionQuality}
        </div>
      </div>

      {/* Video Container */}
      <div className="video-container">
        {/* Remote Video */}
        <div className="remote-video">
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            muted={false}
            className="video-element remote"
          />
          {participants.length === 0 && (
            <div className="waiting-message">
              Waiting for partner...
            </div>
          )}
        </div>

        {/* Local Video */}
        <div className="local-video">
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted={true}
            className="video-element local"
          />
        </div>
      </div>

      {/* Controls */}
      <div className="video-controls">
        <button
          onClick={toggleCamera}
          className={`control-btn ${isCameraEnabled ? 'active' : 'inactive'}`}
        >
          {isCameraEnabled ? '📹' : '📹❌'}
        </button>
        
        <button
          onClick={toggleMicrophone}
          className={`control-btn ${isMicEnabled ? 'active' : 'inactive'}`}
        >
          {isMicEnabled ? '🎤' : '🎤❌'}
        </button>
        
        <button
          onClick={disconnect}
          className="control-btn danger"
        >
          📞❌
        </button>
      </div>

      {/* Chat Interface */}
      <div className="chat-interface">
        <input
          type="text"
          placeholder="Type a message..."
          onKeyPress={(e) => {
            if (e.key === 'Enter') {
              handleSendMessage(e.currentTarget.value);
              e.currentTarget.value = '';
            }
          }}
        />
      </div>
    </div>
  );
};
```

## 🔧 Ses Efektleri Entegrasyonu

### Audio Effects with LiveKit
```typescript
// lib/audio-effects-livekit.ts
import { LocalAudioTrack } from 'livekit-client';

export class LiveKitAudioEffects {
  private audioContext: AudioContext;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private effectNodes: AudioNode[] = [];
  private destinationNode: MediaStreamAudioDestinationNode;
  private originalTrack: LocalAudioTrack | null = null;

  constructor() {
    this.audioContext = new AudioContext();
    this.destinationNode = this.audioContext.createMediaStreamDestination();
  }

  async applyEffectToTrack(track: LocalAudioTrack, effectType: string) {
    // Get the original media stream
    const mediaStream = track.mediaStream;
    
    // Create source node
    this.sourceNode = this.audioContext.createMediaStreamSource(mediaStream);
    
    // Clear existing effects
    this.clearEffects();
    
    let currentNode: AudioNode = this.sourceNode;
    
    // Apply effect based on type
    switch (effectType) {
      case 'robot':
        currentNode = this.applyRobotEffect(currentNode);
        break;
      case 'chipmunk':
        currentNode = this.applyChipmunkEffect(currentNode);
        break;
      case 'deep':
        currentNode = this.applyDeepEffect(currentNode);
        break;
      default:
        break;
    }
    
    // Connect to destination
    currentNode.connect(this.destinationNode);
    
    // Replace the track's media stream
    const newStream = this.destinationNode.stream;
    await track.replaceTrack(newStream.getAudioTracks()[0]);
  }

  private applyRobotEffect(inputNode: AudioNode): AudioNode {
    // Create distortion
    const waveshaper = this.audioContext.createWaveShaper();
    const samples = 44100;
    const curve = new Float32Array(samples);
    
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + 20) * x * 20 * Math.PI / 180) / (Math.PI + 20 * Math.abs(x));
    }
    
    waveshaper.curve = curve;
    waveshaper.oversample = '4x';
    
    // Create filter
    const filter = this.audioContext.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1000;
    
    // Connect nodes
    inputNode.connect(waveshaper);
    waveshaper.connect(filter);
    
    this.effectNodes.push(waveshaper, filter);
    return filter;
  }

  private applyChipmunkEffect(inputNode: AudioNode): AudioNode {
    // Pitch shift implementation (simplified)
    const scriptNode = this.audioContext.createScriptProcessor(4096, 1, 1);
    
    scriptNode.onaudioprocess = (event) => {
      const inputBuffer = event.inputBuffer.getChannelData(0);
      const outputBuffer = event.outputBuffer.getChannelData(0);
      
      // Simple pitch shift (chipmunk effect)
      for (let i = 0; i < inputBuffer.length; i++) {
        const sampleIndex = Math.floor(i / 1.5); // Speed up
        outputBuffer[i] = inputBuffer[sampleIndex] || 0;
      }
    };
    
    inputNode.connect(scriptNode);
    this.effectNodes.push(scriptNode);
    return scriptNode;
  }

  private applyDeepEffect(inputNode: AudioNode): AudioNode {
    // Create low-pass filter for deep voice
    const filter = this.audioContext.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 500;
    filter.Q.value = 5;
    
    inputNode.connect(filter);
    this.effectNodes.push(filter);
    return filter;
  }

  private clearEffects() {
    this.effectNodes.forEach(node => {
      node.disconnect();
    });
    this.effectNodes = [];
  }

  removeEffects(track: LocalAudioTrack) {
    this.clearEffects();
    // Reset to original track if needed
  }
}
```

## 📊 Performans Optimizasyonu

### 1. Adaptive Streaming
```typescript
// lib/adaptive-streaming.ts
export class AdaptiveStreamingManager {
  private room: Room;
  private targetBitrate = 1000000; // 1 Mbps default

  constructor(room: Room) {
    this.room = room;
    this.setupQualityMonitoring();
  }

  private setupQualityMonitoring() {
    this.room.on(RoomEvent.ConnectionQualityChanged, (quality, participant) => {
      if (participant === this.room.localParticipant) {
        this.adjustQuality(quality);
      }
    });
  }

  private adjustQuality(quality: ConnectionQuality) {
    switch (quality) {
      case ConnectionQuality.Excellent:
        this.targetBitrate = 2000000; // 2 Mbps
        break;
      case ConnectionQuality.Good:
        this.targetBitrate = 1000000; // 1 Mbps
        break;
      case ConnectionQuality.Poor:
        this.targetBitrate = 500000; // 500 Kbps
        break;
      default:
        this.targetBitrate = 250000; // 250 Kbps
        break;
    }

    this.updateVideoQuality();
  }

  private async updateVideoQuality() {
    const videoTrack = this.room.localParticipant.videoTracks.values().next().value?.track;
    
    if (videoTrack instanceof LocalVideoTrack) {
      await videoTrack.setProcessor({
        maxBitrate: this.targetBitrate,
        maxFramerate: this.targetBitrate > 1000000 ? 30 : 15,
      });
    }
  }
}
```

### 2. Connection Recovery
```typescript
// lib/connection-recovery.ts
export class ConnectionRecoveryManager {
  private room: Room;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  constructor(room: Room) {
    this.room = room;
    this.setupRecovery();
  }

  private setupRecovery() {
    this.room.on(RoomEvent.Disconnected, (reason) => {
      console.log('Disconnected:', reason);
      if (reason !== 'user_initiated') {
        this.attemptReconnect();
      }
    });

    this.room.on(RoomEvent.Reconnecting, () => {
      console.log('Attempting to reconnect...');
    });

    this.room.on(RoomEvent.Reconnected, () => {
      console.log('Successfully reconnected');
      this.reconnectAttempts = 0;
    });
  }

  private async attemptReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Max reconnect attempts reached');
      return;
    }

    this.reconnectAttempts++;
    
    setTimeout(async () => {
      try {
        await this.room.connect(this.room.url, this.room.token);
      } catch (error) {
        console.error('Reconnect failed:', error);
        this.attemptReconnect();
      }
    }, this.reconnectDelay * this.reconnectAttempts);
  }
}
```

## 🔒 Güvenlik Önlemleri

### 1. Token Validation
```typescript
// lib/token-validation.ts
import jwt from 'jsonwebtoken';

export const validateLiveKitToken = (token: string, apiSecret: string) => {
  try {
    const decoded = jwt.verify(token, apiSecret) as any;
    
    // Check expiration
    if (decoded.exp && decoded.exp < Date.now() / 1000) {
      throw new Error('Token expired');
    }
    
    // Check required claims
    if (!decoded.sub || !decoded.video) {
      throw new Error('Invalid token claims');
    }
    
    return decoded;
  } catch (error) {
    throw new Error('Invalid token');
  }
};
```

### 2. Room Access Control
```typescript
// middleware/room-access.ts
export const validateRoomAccess = async (userId: string, sessionId: string) => {
  const { data: session } = await supabase
    .from('sessions')
    .select('participant_1, participant_2, status')
    .eq('id', sessionId)
    .single();

  if (!session) {
    throw new Error('Session not found');
  }

  if (session.status !== 'active') {
    throw new Error('Session not active');
  }

  if (session.participant_1 !== userId && session.participant_2 !== userId) {
    throw new Error('Access denied');
  }

  return true;
};
```

Bu WebRTC implementasyonu ile Yuno Chat'te yüksek kaliteli, güvenli ve ölçeklenebilir video sohbet deneyimi sağlanır!
