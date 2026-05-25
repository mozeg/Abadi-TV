import { useRef, useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play, Pause, Volume2, VolumeX, Maximize, Minimize,
  SkipBack, SkipForward, Settings, RefreshCw, AlertCircle
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { getMockSocket, SOCKET_EVENTS } from '@/lib/mockSocket';
import { formatTime } from '@/lib/utils';

// Use dynamic import for ReactPlayer to avoid type issues
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let ReactPlayerComponent: any = null;

interface VideoPlayerProps {
  isHost: boolean;
}

export const VideoPlayer = ({ isHost }: VideoPlayerProps) => {
  const {
    videoQueue, currentVideoIndex, playerState, updatePlayerState,
    currentRoom, addNotification
  } = useAppStore();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const playerRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [showControls, setShowControls] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [localTime, setLocalTime] = useState(0);
  const [volume, setVolume] = useState(playerState.volume);
  const [PlayerReady, setPlayerReady] = useState(false);
  const controlsTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const syncLock = useRef(false);

  const currentVideo = videoQueue[currentVideoIndex];

  // Dynamically load ReactPlayer
  useEffect(() => {
    import('react-player').then(mod => {
      ReactPlayerComponent = mod.default;
      setPlayerReady(true);
    });
  }, []);

  useEffect(() => {
    const socket = getMockSocket();

    const handlePlay = (data: unknown) => {
      const { currentTime } = data as { currentTime: number };
      if (syncLock.current) return;
      if (!isHost) {
        syncLock.current = true;
        updatePlayerState({ isPlaying: true, currentTime });
        playerRef.current?.seekTo(currentTime, 'seconds');
        setTimeout(() => { syncLock.current = false; }, 500);
      }
    };

    const handlePause = (data: unknown) => {
      const { currentTime } = data as { currentTime: number };
      if (syncLock.current) return;
      if (!isHost) {
        syncLock.current = true;
        updatePlayerState({ isPlaying: false, currentTime });
        playerRef.current?.seekTo(currentTime, 'seconds');
        setTimeout(() => { syncLock.current = false; }, 500);
      }
    };

    const handleSeek = (data: unknown) => {
      const { currentTime } = data as { currentTime: number };
      if (syncLock.current) return;
      if (!isHost) {
        syncLock.current = true;
        playerRef.current?.seekTo(currentTime, 'seconds');
        updatePlayerState({ currentTime });
        setTimeout(() => { syncLock.current = false; }, 500);
      }
    };

    const handleSpeed = (data: unknown) => {
      const { playbackRate } = data as { playbackRate: number };
      if (!isHost) {
        updatePlayerState({ playbackRate });
      }
    };

    const handleSync = (data: unknown) => {
      const { isPlaying, currentTime, playbackRate } = data as { isPlaying: boolean; currentTime: number; playbackRate: number };
      syncLock.current = true;
      updatePlayerState({ isPlaying, currentTime, playbackRate });
      playerRef.current?.seekTo(currentTime, 'seconds');
      setTimeout(() => { syncLock.current = false; }, 500);
    };

    socket.on(SOCKET_EVENTS.PLAYER_PLAY, handlePlay);
    socket.on(SOCKET_EVENTS.PLAYER_PAUSE, handlePause);
    socket.on(SOCKET_EVENTS.PLAYER_SEEK, handleSeek);
    socket.on(SOCKET_EVENTS.PLAYER_SPEED, handleSpeed);
    socket.on(SOCKET_EVENTS.PLAYER_SYNC, handleSync);

    socket.emit(SOCKET_EVENTS.REQUEST_SYNC, { roomId: currentRoom?.id });

    return () => {
      socket.off(SOCKET_EVENTS.PLAYER_PLAY, handlePlay);
      socket.off(SOCKET_EVENTS.PLAYER_PAUSE, handlePause);
      socket.off(SOCKET_EVENTS.PLAYER_SEEK, handleSeek);
      socket.off(SOCKET_EVENTS.PLAYER_SPEED, handleSpeed);
      socket.off(SOCKET_EVENTS.PLAYER_SYNC, handleSync);
    };
  }, [isHost, currentRoom?.id]);

  const handlePlayPause = useCallback(() => {
    if (!isHost) {
      addNotification({ type: 'info', title: 'Viewer Mode', message: 'Only the host can control playback.' });
      return;
    }
    const socket = getMockSocket();
    const newPlaying = !playerState.isPlaying;
    const ct = playerRef.current?.getCurrentTime() || localTime;

    updatePlayerState({ isPlaying: newPlaying, currentTime: ct });

    if (newPlaying) {
      socket.emit(SOCKET_EVENTS.PLAYER_PLAY, { roomId: currentRoom?.id, currentTime: ct });
    } else {
      socket.emit(SOCKET_EVENTS.PLAYER_PAUSE, { roomId: currentRoom?.id, currentTime: ct });
    }
  }, [isHost, playerState.isPlaying, localTime, currentRoom?.id]);

  const handleSeekTo = useCallback((time: number) => {
    if (!isHost) return;
    const socket = getMockSocket();
    playerRef.current?.seekTo(time, 'seconds');
    updatePlayerState({ currentTime: time });
    socket.emit(SOCKET_EVENTS.PLAYER_SEEK, { roomId: currentRoom?.id, currentTime: time });
  }, [isHost, currentRoom?.id]);

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isHost) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const ratio = x / rect.width;
    const newTime = ratio * playerState.duration;
    handleSeekTo(newTime);
  };

  const handleSpeedChange = (speed: number) => {
    if (!isHost) return;
    const socket = getMockSocket();
    updatePlayerState({ playbackRate: speed });
    socket.emit(SOCKET_EVENTS.PLAYER_SPEED, { roomId: currentRoom?.id, playbackRate: speed });
    setShowSettings(false);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value);
    setVolume(v);
    updatePlayerState({ volume: v, isMuted: v === 0 });
  };

  const toggleMute = () => {
    const newMuted = !playerState.isMuted;
    updatePlayerState({ isMuted: newMuted });
    setVolume(newMuted ? 0 : (playerState.volume || 0.8));
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(() => {});
      updatePlayerState({ isFullscreen: true });
    } else {
      document.exitFullscreen().catch(() => {});
      updatePlayerState({ isFullscreen: false });
    }
  };

  const handleProgress = (state: { playedSeconds: number }) => {
    if (!isDragging) {
      setLocalTime(state.playedSeconds);
      updatePlayerState({ currentTime: state.playedSeconds });
    }
  };

  const handleDuration = (duration: number) => {
    updatePlayerState({ duration });
  };

  const showControlsTemporarily = () => {
    setShowControls(true);
    clearTimeout(controlsTimer.current);
    controlsTimer.current = setTimeout(() => {
      if (playerState.isPlaying) setShowControls(false);
    }, 3000);
  };

  const progressPercent = playerState.duration > 0
    ? (playerState.currentTime / playerState.duration) * 100
    : 0;

  const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];

  if (!currentVideo) {
    return (
      <div
        className="w-full h-full min-h-64 flex items-center justify-center rounded-xl border border-white/10"
        style={{ background: 'rgba(0,0,0,0.8)' }}
      >
        <div className="text-center px-6">
          <div className="text-5xl mb-4">🎬</div>
          <h3 className="text-lg font-bold text-white mb-2">No video selected</h3>
          <p className="text-sm text-gray-400 leading-relaxed">
            {isHost
              ? 'Click "Add Video" to add a YouTube URL, MP4 link, or any video source'
              : 'Waiting for the host to add a video to the queue...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full rounded-xl overflow-hidden"
      style={{ background: '#000', minHeight: '240px' }}
      onMouseMove={showControlsTemporarily}
      onMouseLeave={() => playerState.isPlaying && setShowControls(false)}
    >
      {/* Video Player */}
      {PlayerReady && ReactPlayerComponent && (
        <ReactPlayerComponent
          ref={playerRef}
          url={currentVideo.url}
          playing={playerState.isPlaying}
          volume={playerState.isMuted ? 0 : volume}
          playbackRate={playerState.playbackRate}
          onProgress={handleProgress}
          onDuration={handleDuration}
          onBuffer={() => updatePlayerState({ isBuffering: true })}
          onBufferEnd={() => updatePlayerState({ isBuffering: false })}
          onError={() => {
            addNotification({ type: 'error', title: 'Playback Error', message: 'Could not load video. Check the URL.' });
          }}
          width="100%"
          height="100%"
          style={{ position: 'absolute', top: 0, left: 0 }}
          config={{
            youtube: {
              playerVars: { modestbranding: 1, rel: 0 },
            },
          }}
        />
      )}

      {/* Loading state */}
      {!PlayerReady && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-10 h-10 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Buffering spinner */}
      <AnimatePresence>
        {playerState.isBuffering && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center"
            style={{ background: 'rgba(0,0,0,0.3)' }}
          >
            <div className="w-14 h-14 rounded-full border-4 border-purple-500 border-t-transparent animate-spin" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Click to play/pause */}
      <div
        className="absolute inset-0 cursor-pointer"
        onDoubleClick={toggleFullscreen}
        onClick={handlePlayPause}
        style={{ zIndex: 1 }}
      />

      {/* Controls overlay */}
      <AnimatePresence>
        {showControls && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col justify-end pointer-events-none"
            style={{ zIndex: 2 }}
          >
            {/* Title bar */}
            <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/70 to-transparent">
              <p className="text-sm font-medium text-white truncate">{currentVideo.title}</p>
            </div>

            {/* Bottom gradient */}
            <div
              className="absolute inset-0"
              style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, transparent 40%)' }}
            />

            {/* Controls */}
            <div className="relative pointer-events-auto px-4 pb-4 space-y-2">
              {/* Progress bar */}
              <div
                className="relative h-2 bg-white/20 rounded-full cursor-pointer group/prog"
                onClick={handleProgressClick}
                onMouseDown={() => setIsDragging(true)}
                onMouseUp={() => setIsDragging(false)}
              >
                <div
                  className="absolute inset-y-0 left-0 bg-white/25 rounded-full"
                  style={{ width: `${Math.min(progressPercent + 8, 100)}%` }}
                />
                <div
                  className="absolute inset-y-0 left-0 rounded-full transition-all"
                  style={{
                    width: `${progressPercent}%`,
                    background: 'linear-gradient(90deg, #7c3aed, #3b82f6)',
                  }}
                />
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white shadow-lg opacity-0 group-hover/prog:opacity-100 transition-opacity"
                  style={{ left: `calc(${progressPercent}% - 8px)` }}
                />
              </div>

              {/* Button row */}
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => { e.stopPropagation(); handlePlayPause(); }}
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-white hover:bg-white/15 transition-colors"
                >
                  {playerState.isPlaying
                    ? <Pause className="w-5 h-5" />
                    : <Play className="w-5 h-5 ml-0.5" />}
                </button>

                <button
                  onClick={(e) => { e.stopPropagation(); handleSeekTo(Math.max(0, playerState.currentTime - 10)); }}
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-white hover:bg-white/15 transition-colors"
                >
                  <SkipBack className="w-4 h-4" />
                </button>

                <button
                  onClick={(e) => { e.stopPropagation(); handleSeekTo(Math.min(playerState.duration, playerState.currentTime + 10)); }}
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-white hover:bg-white/15 transition-colors"
                >
                  <SkipForward className="w-4 h-4" />
                </button>

                {/* Volume */}
                <div className="flex items-center gap-2 group/vol">
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleMute(); }}
                    className="w-8 h-8 rounded-xl flex items-center justify-center text-white hover:bg-white/15 transition-colors"
                  >
                    {playerState.isMuted || volume === 0
                      ? <VolumeX className="w-4 h-4" />
                      : <Volume2 className="w-4 h-4" />}
                  </button>
                  <div className="w-0 overflow-hidden group-hover/vol:w-20 transition-all duration-300">
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={playerState.isMuted ? 0 : volume}
                      onChange={handleVolumeChange}
                      onClick={(e) => e.stopPropagation()}
                      className="w-20"
                    />
                  </div>
                </div>

                <span className="text-xs text-gray-300 hidden sm:block">
                  {formatTime(playerState.currentTime)} / {formatTime(playerState.duration)}
                </span>

                <div className="flex-1" />

                {!isHost && (
                  <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-lg bg-yellow-600/20 border border-yellow-500/30">
                    <AlertCircle className="w-3 h-3 text-yellow-400" />
                    <span className="text-xs text-yellow-300">Viewer</span>
                  </div>
                )}

                {/* Settings */}
                <div className="relative">
                  <button
                    onClick={(e) => { e.stopPropagation(); setShowSettings(!showSettings); }}
                    className="w-8 h-8 rounded-xl flex items-center justify-center text-white hover:bg-white/15 transition-colors"
                  >
                    <Settings className="w-4 h-4" />
                  </button>

                  <AnimatePresence>
                    {showSettings && (
                      <motion.div
                        initial={{ opacity: 0, y: 5, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 5, scale: 0.95 }}
                        className="absolute bottom-10 right-0 rounded-xl border border-white/10 overflow-hidden z-50 w-44"
                        style={{ background: 'rgba(13, 13, 23, 0.97)', backdropFilter: 'blur(20px)' }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="p-3">
                          <p className="text-xs font-medium text-gray-400 mb-2 flex items-center gap-1">
                            <RefreshCw className="w-3 h-3" /> Speed
                          </p>
                          {speeds.map(speed => (
                            <button
                              key={speed}
                              onClick={() => handleSpeedChange(speed)}
                              className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition-colors mb-0.5 ${
                                playerState.playbackRate === speed
                                  ? 'bg-purple-600 text-white'
                                  : 'text-gray-300 hover:bg-white/10'
                              }`}
                            >
                              {speed === 1 ? 'Normal' : `${speed}x`}
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <button
                  onClick={(e) => { e.stopPropagation(); toggleFullscreen(); }}
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-white hover:bg-white/15 transition-colors"
                >
                  {playerState.isFullscreen
                    ? <Minimize className="w-4 h-4" />
                    : <Maximize className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
