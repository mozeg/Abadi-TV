import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Volume2, VolumeX, X, PhoneOff, Settings } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { Avatar } from '@/components/ui/Avatar';
import { WebRTCManager } from '@/lib/webrtc';

interface VoiceChatProps {
  onClose: () => void;
}

export const VoiceChat = ({ onClose }: VoiceChatProps) => {
  const { currentUser, roomUsers, updateRoomUser, addNotification } = useAppStore();
  const [isMuted, setIsMuted] = useState(false);
  const [isDeafened, setIsDeafened] = useState(false);
  const [volume, setVolume] = useState(80);
  const [isConnecting, setIsConnecting] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [speakingUsers, setSpeakingUsers] = useState<Set<string>>(new Set());
  const webrtcRef = useRef<WebRTCManager | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    initVoiceChat();
    return () => cleanup();
  }, []);

  const initVoiceChat = async () => {
    setIsConnecting(true);
    try {
      webrtcRef.current = new WebRTCManager({
        onLocalStream: (stream) => {
          localStreamRef.current = stream;
          setupVoiceActivityDetection(stream);
        },
        onError: (err) => {
          addNotification({ type: 'error', title: 'Voice Chat Error', message: err.message });
          setIsConnecting(false);
        },
      });

      await webrtcRef.current.getUserMedia({ audio: true, video: false });
      setIsConnecting(false);
      setIsConnected(true);
      addNotification({ type: 'success', title: 'Voice Chat', message: 'Connected to voice chat!' });
    } catch {
      addNotification({ type: 'error', title: 'Voice Chat', message: 'Could not access microphone.' });
      setIsConnecting(false);
    }
  };

  const setupVoiceActivityDetection = (stream: MediaStream) => {
    try {
      audioContextRef.current = new AudioContext();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      source.connect(analyserRef.current);

      const checkVoiceActivity = () => {
        if (!analyserRef.current || !currentUser) return;
        const data = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;

        if (avg > 15) {
          setSpeakingUsers(prev => new Set([...prev, currentUser.id]));
        } else {
          setSpeakingUsers(prev => {
            const next = new Set(prev);
            next.delete(currentUser.id);
            return next;
          });
        }

        requestAnimationFrame(checkVoiceActivity);
      };

      checkVoiceActivity();
    } catch {
      // AudioContext not available
    }
  };

  const cleanup = () => {
    webrtcRef.current?.cleanup();
    audioContextRef.current?.close().catch(() => {});
    localStreamRef.current?.getTracks().forEach(t => t.stop());
  };

  const toggleMute = () => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    webrtcRef.current?.toggleMute(newMuted);
    if (currentUser) {
      updateRoomUser(currentUser.id, { isMuted: newMuted });
    }
  };

  const toggleDeafen = () => {
    const newDeafened = !isDeafened;
    setIsDeafened(newDeafened);
    if (newDeafened && !isMuted) {
      setIsMuted(true);
      webrtcRef.current?.toggleMute(true);
    }
  };

  const voiceUsers = [
    ...(currentUser ? [currentUser] : []),
    ...roomUsers.slice(0, 5),
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 20 }}
      className="absolute bottom-4 left-4 z-40 rounded-2xl border border-white/15 overflow-hidden shadow-2xl w-72"
      style={{ background: 'rgba(13, 13, 23, 0.97)', backdropFilter: 'blur(30px)' }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className={`w-2.5 h-2.5 rounded-full ${isConnected ? 'bg-green-400 animate-pulse' : isConnecting ? 'bg-yellow-400 animate-pulse' : 'bg-red-400'}`} />
          <span className="text-sm font-semibold text-white">Voice Chat</span>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <span className="text-xs text-gray-500">{voiceUsers.length} in channel</span>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10 text-gray-500">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Users in voice */}
      <div className="p-3 space-y-2 max-h-48 overflow-y-auto">
        {isConnecting ? (
          <div className="text-center py-4">
            <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-gray-400">Connecting...</p>
          </div>
        ) : (
          voiceUsers.map(user => {
            const isSpeaking = speakingUsers.has(user.id);
            return (
              <div key={user.id} className="flex items-center gap-3">
                <div className="relative">
                  <Avatar name={user.name} color={user.color} size="sm" isSpeaking={isSpeaking} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{user.name}</p>
                </div>
                <div className="flex items-center gap-1">
                  {isSpeaking && (
                    <div className="flex gap-0.5 items-end h-4">
                      <div className="wave-bar bg-green-400" style={{ animationDuration: '0.5s' }} />
                      <div className="wave-bar bg-green-400" style={{ animationDuration: '0.7s' }} />
                      <div className="wave-bar bg-green-400" style={{ animationDuration: '0.6s' }} />
                    </div>
                  )}
                  {user.isMuted && <MicOff className="w-3.5 h-3.5 text-red-400" />}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Volume slider */}
      <div className="px-4 py-2">
        <div className="flex items-center gap-2">
          <Volume2 className="w-4 h-4 text-gray-400" />
          <input
            type="range"
            min={0}
            max={100}
            value={volume}
            onChange={(e) => setVolume(parseInt(e.target.value))}
            className="flex-1"
          />
          <span className="text-xs text-gray-500 w-8">{volume}%</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2 p-3 border-t border-white/10">
        <button
          onClick={toggleMute}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all ${
            isMuted
              ? 'bg-red-500/20 text-red-400 border border-red-500/30'
              : 'bg-white/10 text-white hover:bg-white/15'
          }`}
        >
          {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          {isMuted ? 'Unmute' : 'Mute'}
        </button>

        <button
          onClick={toggleDeafen}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all ${
            isDeafened
              ? 'bg-red-500/20 text-red-400 border border-red-500/30'
              : 'bg-white/10 text-white hover:bg-white/15'
          }`}
        >
          {isDeafened ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          {isDeafened ? 'Undeafen' : 'Deafen'}
        </button>

        <button
          onClick={onClose}
          className="w-10 h-10 rounded-xl flex items-center justify-center bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
          title="Leave voice"
        >
          <PhoneOff className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
};
