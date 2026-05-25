import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Monitor, Camera, Mic, MicOff, X, Minimize2, Maximize2,
  Square, Play, AlertCircle, MonitorOff, Smartphone
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { getMockSocket, SOCKET_EVENTS } from '@/lib/mockSocket';
import { WebRTCManager, getBrowserCapabilities, isMobile } from '@/lib/webrtc';

interface ScreenShareProps {
  onClose: () => void;
}

export const ScreenSharePanel = ({ onClose }: ScreenShareProps) => {
  const {
    currentUser, currentRoom, setLocalStream, setScreenStream,
    screenStream, localStream, addNotification, updateRoomUser
  } = useAppStore();

  const [isSharing, setIsSharing] = useState(false);
  const [shareMode, setShareMode] = useState<'screen' | 'camera' | 'audio'>('screen');
  const [isMicOn, setIsMicOn] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [capabilities, setCapabilities] = useState(getBrowserCapabilities());
  const videoRef = useRef<HTMLVideoElement>(null);
  const webrtcRef = useRef<WebRTCManager | null>(null);

  useEffect(() => {
    setCapabilities(getBrowserCapabilities());
    
    webrtcRef.current = new WebRTCManager({
      onLocalStream: (stream) => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      },
      onError: (err) => {
        addNotification({
          type: 'error',
          title: 'Stream Error',
          message: err.message,
        });
        setIsSharing(false);
      },
      onSignal: (event, data) => {
        const socket = getMockSocket();
        socket.emit(event, { roomId: currentRoom?.id, ...data as object });
      },
    });

    return () => {
      webrtcRef.current?.cleanup();
    };
  }, []);

  const startScreenShare = async () => {
    if (!webrtcRef.current) return;

    try {
      addNotification({
        type: 'info',
        title: 'Starting Screen Share',
        message: 'Please select what to share in the browser prompt.',
      });

      const stream = await webrtcRef.current.getScreenShare({ audio: true });
      setScreenStream(stream);
      setIsSharing(true);

      if (currentUser) {
        updateRoomUser(currentUser.id, { isScreenSharing: true });
        const socket = getMockSocket();
        socket.emit(SOCKET_EVENTS.USER_SCREEN, {
          roomId: currentRoom?.id,
          userId: currentUser.id,
          isSharing: true,
        });
      }

      addNotification({
        type: 'success',
        title: 'Screen Sharing Active',
        message: 'Everyone in the room can see your screen.',
      });

      // Handle stream end
      stream.getVideoTracks()[0].addEventListener('ended', () => {
        stopShare();
      });
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to start screen share');
      if (error.name === 'NotAllowedError') {
        addNotification({
          type: 'warning',
          title: 'Permission Denied',
          message: 'Screen sharing permission was denied. Please allow it and try again.',
        });
      } else {
        addNotification({
          type: 'error',
          title: 'Screen Share Failed',
          message: error.message,
        });
      }
    }
  };

  const startCameraShare = async () => {
    if (!webrtcRef.current) return;

    try {
      const stream = await webrtcRef.current.getUserMedia({ video: true, audio: isMicOn });
      setLocalStream(stream);
      setIsSharing(true);

      if (currentUser) {
        updateRoomUser(currentUser.id, { isCameraOn: true });
        const socket = getMockSocket();
        socket.emit(SOCKET_EVENTS.USER_CAMERA, {
          roomId: currentRoom?.id,
          userId: currentUser.id,
          isOn: true,
        });
      }

      addNotification({
        type: 'success',
        title: 'Camera Active',
        message: 'Your camera is now visible to everyone.',
      });
    } catch {
      addNotification({
        type: 'error',
        title: 'Camera Failed',
        message: 'Could not access camera. Check permissions.',
      });
    }
  };

  const stopShare = () => {
    webrtcRef.current?.stopScreenShare();
    
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setScreenStream(null);
    setLocalStream(null);
    setIsSharing(false);

    if (currentUser) {
      updateRoomUser(currentUser.id, { isScreenSharing: false, isCameraOn: false });
      const socket = getMockSocket();
      socket.emit(SOCKET_EVENTS.USER_SCREEN, {
        roomId: currentRoom?.id,
        userId: currentUser.id,
        isSharing: false,
      });
    }

    addNotification({
      type: 'info',
      title: 'Screen Share Stopped',
      message: 'You have stopped sharing.',
    });
  };

  const toggleMic = async () => {
    if (!isMicOn) {
      try {
        await webrtcRef.current?.getUserMedia({ audio: true, video: false });
        setIsMicOn(true);
        if (currentUser) {
          updateRoomUser(currentUser.id, { isMuted: false });
        }
        addNotification({ type: 'success', title: 'Mic On', message: 'Microphone is now active.' });
      } catch {
        addNotification({ type: 'error', title: 'Mic Error', message: 'Could not access microphone.' });
      }
    } else {
      webrtcRef.current?.toggleMute(true);
      setIsMicOn(false);
      if (currentUser) {
        updateRoomUser(currentUser.id, { isMuted: true });
      }
    }
  };

  const mobile = isMobile();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed bottom-24 left-4 z-40 rounded-2xl border border-white/15 overflow-hidden shadow-2xl"
      style={{
        background: 'rgba(13, 13, 23, 0.97)',
        backdropFilter: 'blur(30px)',
        width: isMinimized ? '200px' : '320px',
      }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10">
        <Monitor className="w-4 h-4 text-purple-400" />
        <span className="text-sm font-semibold text-white flex-1">Screen Share</span>
        <button onClick={() => setIsMinimized(!isMinimized)} className="p-1 rounded-lg hover:bg-white/10 text-gray-500">
          {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
        </button>
        <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10 text-gray-500 hover:text-white">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {!isMinimized && (
        <div className="p-4">
          {/* Preview */}
          <div className="relative w-full rounded-xl overflow-hidden bg-black mb-4" style={{ aspectRatio: '16/9' }}>
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-contain"
            />
            {!isSharing && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <Monitor className="w-10 h-10 text-gray-700 mx-auto mb-2" />
                  <p className="text-xs text-gray-600">No stream active</p>
                </div>
              </div>
            )}
            {isSharing && (
              <div className="absolute top-2 left-2 flex items-center gap-1.5 px-2 py-1 rounded-full bg-red-600/90">
                <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                <span className="text-xs font-bold text-white">LIVE</span>
              </div>
            )}
          </div>

          {/* Mobile notice */}
          {mobile && !capabilities.hasGetDisplayMedia && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20 mb-3">
              <AlertCircle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-yellow-300">Mobile Screen Share</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Camera sharing is available. Screen sharing requires a compatible browser (Chrome on Android).
                </p>
              </div>
            </div>
          )}

          {/* Share mode selector */}
          {!isSharing && (
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setShareMode('screen')}
                className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-xl border text-xs font-medium transition-all ${
                  shareMode === 'screen'
                    ? 'border-purple-500 bg-purple-600/20 text-purple-300'
                    : 'border-white/10 text-gray-400 hover:border-white/20'
                }`}
              >
                {mobile ? <Smartphone className="w-5 h-5" /> : <Monitor className="w-5 h-5" />}
                {mobile ? 'Camera' : 'Screen'}
              </button>
              <button
                onClick={() => setShareMode('camera')}
                className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-xl border text-xs font-medium transition-all ${
                  shareMode === 'camera'
                    ? 'border-cyan-500 bg-cyan-600/20 text-cyan-300'
                    : 'border-white/10 text-gray-400 hover:border-white/20'
                }`}
              >
                <Camera className="w-5 h-5" />
                Camera
              </button>
            </div>
          )}

          {/* Controls */}
          <div className="flex gap-2">
            {!isSharing ? (
              <button
                onClick={shareMode === 'screen' ? startScreenShare : startCameraShare}
                className="flex-1 btn-primary flex items-center justify-center gap-2 py-2.5"
              >
                <Play className="w-4 h-4" />
                {shareMode === 'screen' ? 'Start Sharing' : 'Start Camera'}
              </button>
            ) : (
              <button
                onClick={stopShare}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-sm text-white"
                style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}
              >
                <Square className="w-4 h-4 fill-current" />
                Stop Sharing
              </button>
            )}

            <button
              onClick={toggleMic}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                isMicOn ? 'bg-green-600 text-white' : 'bg-white/10 text-gray-400 hover:text-white'
              }`}
            >
              {isMicOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            </button>
          </div>

          {/* Info */}
          <p className="text-xs text-gray-600 text-center mt-3">
            {mobile
              ? '📱 Full mobile screen share via Chrome/Edge'
              : '🖥️ Share screen, tab, window, or camera'}
          </p>
        </div>
      )}
    </motion.div>
  );
};
