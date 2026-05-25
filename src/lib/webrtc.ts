// WebRTC Manager for screen sharing, camera, and voice chat

export interface WebRTCConfig {
  onLocalStream?: (stream: MediaStream) => void;
  onRemoteStream?: (peerId: string, stream: MediaStream) => void;
  onPeerLeft?: (peerId: string) => void;
  onError?: (error: Error) => void;
  onSignal?: (event: string, data: unknown) => void;
}

// STUN/TURN server configuration
const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' },
  { urls: 'stun:stun3.l.google.com:19302' },
  { urls: 'stun:stun4.l.google.com:19302' },
];

export class WebRTCManager {
  private peerConnections: Map<string, RTCPeerConnection> = new Map();
  private localStream: MediaStream | null = null;
  private screenStream: MediaStream | null = null;
  private config: WebRTCConfig;

  constructor(config: WebRTCConfig) {
    this.config = config;
  }

  // Get user media (camera + mic)
  async getUserMedia(options: { video?: boolean; audio?: boolean } = { audio: true, video: false }): Promise<MediaStream> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: options.audio ? {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        } : false,
        video: options.video ? {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 },
        } : false,
      });
      this.localStream = stream;
      this.config.onLocalStream?.(stream);
      return stream;
    } catch (error) {
      const err = error instanceof Error ? error : new Error('Failed to get user media');
      this.config.onError?.(err);
      throw err;
    }
  }

  // Get screen share stream
  async getScreenShare(options: {
    audio?: boolean;
    video?: boolean;
    preferCurrentTab?: boolean;
  } = { audio: true, video: true }): Promise<MediaStream> {
    try {
      // Check if screen capture is supported
      if (!navigator.mediaDevices.getDisplayMedia) {
        throw new Error('Screen sharing is not supported in this browser');
      }

      const displayMediaOptions: DisplayMediaStreamOptions = {
        video: {
          displaySurface: options.preferCurrentTab ? 'browser' : 'monitor',
          // @ts-ignore - not in all TS libs yet
          cursor: 'always',
        } as MediaTrackConstraints,
        audio: options.audio ? {
          echoCancellation: false,
          noiseSuppression: false,
          sampleRate: 44100,
        } : false,
      };

      const stream = await navigator.mediaDevices.getDisplayMedia(displayMediaOptions);
      this.screenStream = stream;

      // Handle stream ending (user stops sharing)
      stream.getVideoTracks()[0].addEventListener('ended', () => {
        this.stopScreenShare();
      });

      this.config.onLocalStream?.(stream);
      return stream;
    } catch (error) {
      const err = error instanceof Error ? error : new Error('Failed to get screen share');
      this.config.onError?.(err);
      throw err;
    }
  }

  // Stop screen sharing
  stopScreenShare() {
    if (this.screenStream) {
      this.screenStream.getTracks().forEach(track => track.stop());
      this.screenStream = null;
    }
  }

  // Create peer connection
  createPeerConnection(peerId: string): RTCPeerConnection {
    const pc = new RTCPeerConnection({
      iceServers: ICE_SERVERS,
    });

    // Add local tracks
    const stream = this.screenStream || this.localStream;
    if (stream) {
      stream.getTracks().forEach(track => {
        pc.addTrack(track, stream);
      });
    }

    // ICE candidate handling
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        this.config.onSignal?.('webrtc_ice', {
          targetId: peerId,
          candidate: event.candidate,
        });
      }
    };

    // Remote stream handling
    pc.ontrack = (event) => {
      const [remoteStream] = event.streams;
      if (remoteStream) {
        this.config.onRemoteStream?.(peerId, remoteStream);
      }
    };

    // Connection state
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
        this.config.onPeerLeft?.(peerId);
        this.removePeer(peerId);
      }
    };

    this.peerConnections.set(peerId, pc);
    return pc;
  }

  // Create offer
  async createOffer(peerId: string): Promise<RTCSessionDescriptionInit> {
    const pc = this.peerConnections.get(peerId) || this.createPeerConnection(peerId);
    
    const offer = await pc.createOffer({
      offerToReceiveAudio: true,
      offerToReceiveVideo: true,
    });
    
    await pc.setLocalDescription(offer);
    
    this.config.onSignal?.('webrtc_offer', {
      targetId: peerId,
      offer,
    });

    return offer;
  }

  // Handle incoming offer
  async handleOffer(peerId: string, offer: RTCSessionDescriptionInit): Promise<RTCSessionDescriptionInit> {
    const pc = this.peerConnections.get(peerId) || this.createPeerConnection(peerId);
    
    await pc.setRemoteDescription(new RTCSessionDescription(offer));
    
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    
    this.config.onSignal?.('webrtc_answer', {
      targetId: peerId,
      answer,
    });

    return answer;
  }

  // Handle incoming answer
  async handleAnswer(peerId: string, answer: RTCSessionDescriptionInit) {
    const pc = this.peerConnections.get(peerId);
    if (pc) {
      await pc.setRemoteDescription(new RTCSessionDescription(answer));
    }
  }

  // Handle ICE candidate
  async handleIceCandidate(peerId: string, candidate: RTCIceCandidateInit) {
    const pc = this.peerConnections.get(peerId);
    if (pc && pc.remoteDescription) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (e) {
        console.warn('Failed to add ICE candidate:', e);
      }
    }
  }

  // Remove peer
  removePeer(peerId: string) {
    const pc = this.peerConnections.get(peerId);
    if (pc) {
      pc.close();
      this.peerConnections.delete(peerId);
    }
  }

  // Stop all
  cleanup() {
    this.peerConnections.forEach((pc) => pc.close());
    this.peerConnections.clear();
    
    this.localStream?.getTracks().forEach(t => t.stop());
    this.screenStream?.getTracks().forEach(t => t.stop());
    this.localStream = null;
    this.screenStream = null;
  }

  // Toggle mute
  toggleMute(muted: boolean) {
    this.localStream?.getAudioTracks().forEach(track => {
      track.enabled = !muted;
    });
  }

  // Toggle camera
  toggleCamera(enabled: boolean) {
    this.localStream?.getVideoTracks().forEach(track => {
      track.enabled = enabled;
    });
  }

  // Check support
  static isSupported(): boolean {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  }

  static isScreenShareSupported(): boolean {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia);
  }
}

// Utility to detect mobile
export const isMobile = (): boolean => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
};

// Check browser capabilities
export const getBrowserCapabilities = () => ({
  hasGetUserMedia: !!(navigator.mediaDevices?.getUserMedia),
  hasGetDisplayMedia: !!(navigator.mediaDevices?.getDisplayMedia),
  hasWebRTC: !!(window.RTCPeerConnection),
  isMobile: isMobile(),
  isSecureContext: window.isSecureContext,
});
