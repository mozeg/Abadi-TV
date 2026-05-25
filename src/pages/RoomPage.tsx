import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare, Users, ListVideo, Share2, LogOut,
  Monitor, Mic, MicOff, Camera, CameraOff, Plus,
  Globe, Lock, Copy, Check, X, Tv,
  Wifi, WifiOff, ChevronLeft, ChevronRight,
  Mic2, Volume2
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { getMockSocket, SOCKET_EVENTS } from '@/lib/mockSocket';
import { VideoPlayer } from '@/components/room/VideoPlayer';
import { ChatPanel } from '@/components/room/ChatPanel';
import { ParticipantsPanel } from '@/components/room/ParticipantsPanel';
import { QueuePanel } from '@/components/room/QueuePanel';
import { ScreenSharePanel } from '@/components/room/ScreenShare';
import { VoiceChat } from '@/components/room/VoiceChat';
import { AddVideoModal } from '@/components/room/AddVideoModal';
import { FloatingReactions } from '@/components/ui/FloatingReactions';
import { Avatar } from '@/components/ui/Avatar';
import { copyToClipboard, getRoomUrl, generateId, EMOJI_REACTIONS } from '@/lib/utils';
import type { User } from '@/store/useAppStore';

type SidebarTab = 'chat' | 'participants' | 'queue';

const ShareModal = ({ onClose }: { onClose: () => void }) => {
  const { currentRoom } = useAppStore();
  const [copied, setCopied] = useState(false);
  const roomUrl = currentRoom ? getRoomUrl(currentRoom.id) : '';

  const handleCopy = async () => {
    await copyToClipboard(roomUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(20px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="rounded-2xl p-6 w-full max-w-md border border-white/15"
        style={{ background: 'rgba(13, 13, 23, 0.99)', backdropFilter: 'blur(40px)' }}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-white">Invite Friends</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 text-gray-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        {currentRoom && (
          <div className="p-3 rounded-xl bg-white/5 border border-white/10 mb-5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center flex-shrink-0">
              <Tv className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white">{currentRoom.name}</p>
              <div className="flex items-center gap-2 mt-0.5">
                {currentRoom.isPublic ? (
                  <span className="text-xs text-green-400 flex items-center gap-1">
                    <Globe className="w-3 h-3" /> Public Room
                  </span>
                ) : (
                  <span className="text-xs text-yellow-400 flex items-center gap-1">
                    <Lock className="w-3 h-3" /> Private Room
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-300 block mb-2">Room Link</label>
            <div className="flex gap-2">
              <input readOnly value={roomUrl} className="input-glass text-xs flex-1 truncate" />
              <button
                onClick={handleCopy}
                className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-all whitespace-nowrap ${
                  copied ? 'bg-green-600 text-white' : 'btn-primary'
                }`}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-300 block mb-2">Room Code</label>
            <button
              onClick={handleCopy}
              className="w-full p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-purple-500/30 transition-all text-center"
            >
              <span className="text-3xl font-mono font-black tracking-widest gradient-text uppercase">
                {currentRoom?.id}
              </span>
              <p className="text-xs text-gray-500 mt-1">Click to copy</p>
            </button>
          </div>
        </div>

        <p className="text-xs text-gray-600 text-center mt-4">
          Anyone with this link can join instantly — no account needed
        </p>
      </motion.div>
    </motion.div>
  );
};

const ReactionBar = () => {
  const { currentUser, currentRoom, addFloatingReaction } = useAppStore();
  const [expanded, setExpanded] = useState(false);

  const sendReaction = (emoji: string) => {
    if (!currentUser) return;
    const socket = getMockSocket();

    addFloatingReaction({
      emoji,
      x: 0.2 + Math.random() * 0.6,
      userId: currentUser.id,
      userName: currentUser.name,
    });

    socket.emit(SOCKET_EVENTS.SEND_REACTION, {
      roomId: currentRoom?.id,
      userId: currentUser.id,
      userName: currentUser.name,
      emoji,
      x: 0.2 + Math.random() * 0.6,
    });
  };

  const visibleReactions = expanded ? EMOJI_REACTIONS : EMOJI_REACTIONS.slice(0, 5);

  return (
    <div className="flex items-center gap-1">
      {visibleReactions.map(emoji => (
        <motion.button
          key={emoji}
          onClick={() => sendReaction(emoji)}
          whileTap={{ scale: 1.5 }}
          className="text-xl hover:scale-125 transition-transform p-1 rounded-lg hover:bg-white/10 active:bg-white/20"
        >
          {emoji}
        </motion.button>
      ))}
      <button
        onClick={() => setExpanded(!expanded)}
        className="p-1 rounded-lg hover:bg-white/10 text-gray-500 text-sm"
      >
        {expanded ? '−' : '+'}
      </button>
    </div>
  );
};

// Mobile bottom navigation
const MobileNav = ({
  activeTab,
  setActiveTab,
  messageCount,
  onlineCount,
}: {
  activeTab: SidebarTab;
  setActiveTab: (t: SidebarTab) => void;
  messageCount: number;
  onlineCount: number;
}) => (
  <div
    className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex border-t border-white/10"
    style={{ background: 'rgba(10, 10, 15, 0.97)', backdropFilter: 'blur(20px)' }}
  >
    {([
      { id: 'chat' as SidebarTab, icon: <MessageSquare className="w-5 h-5" />, label: 'Chat', badge: messageCount > 0 ? messageCount : 0 },
      { id: 'participants' as SidebarTab, icon: <Users className="w-5 h-5" />, label: 'People', badge: onlineCount },
      { id: 'queue' as SidebarTab, icon: <ListVideo className="w-5 h-5" />, label: 'Queue' },
    ]).map(tab => (
      <button
        key={tab.id}
        onClick={() => setActiveTab(tab.id)}
        className={`flex-1 flex flex-col items-center gap-1 py-3 relative transition-colors ${
          activeTab === tab.id ? 'text-purple-400' : 'text-gray-500'
        }`}
      >
        <div className="relative">
          {tab.icon}
          {tab.badge ? (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-purple-600 text-white text-xs flex items-center justify-center leading-none">
              {tab.badge > 9 ? '9+' : tab.badge}
            </span>
          ) : null}
        </div>
        <span className="text-xs">{tab.label}</span>
        {activeTab === tab.id && (
          <motion.div
            layoutId="mobile-tab"
            className="absolute top-0 left-0 right-0 h-0.5 rounded-full"
            style={{ background: 'linear-gradient(90deg, #7c3aed, #3b82f6)' }}
          />
        )}
      </button>
    ))}
  </div>
);

export const RoomPage = () => {
  const {
    currentRoom, currentUser, roomUsers, addRoomUser, removeRoomUser,
    setRoomUsers, setCurrentView, setCurrentRoom, setCurrentUser,
    addMessage, isShareModalOpen, toggleShareModal,
    isConnected, setIsConnected, addNotification,
    addFloatingReaction, messages
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<SidebarTab>('chat');
  const [showScreenShare, setShowScreenShare] = useState(false);
  const [showVoiceChat, setShowVoiceChat] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobilePanelOpen, setMobilePanelOpen] = useState(true);

  const isHost = currentUser?.role === 'host';
  const onlineCount = roomUsers.filter(u => u.isOnline).length + 1;

  useEffect(() => {
    if (!currentRoom || !currentUser) return;

    const socket = getMockSocket();
    if (!socket.connected) socket.connect();

    const onConnect = () => {
      setIsConnected(true);
      socket.emit(SOCKET_EVENTS.JOIN_ROOM, {
        roomId: currentRoom.id,
        userId: currentUser.id,
        userName: currentUser.name,
        userColor: currentUser.color,
        userRole: currentUser.role,
      });
    };

    const onRoomUsers = (users: unknown) => {
      setRoomUsers(users as User[]);
    };

    const onUserJoined = (user: unknown) => {
      const u = user as User;
      if (u.id !== currentUser.id) {
        addRoomUser(u);
        addNotification({ type: 'info', title: 'User Joined', message: `${u.name} joined the room` });
        addMessage({
          id: generateId(),
          userId: 'system',
          userName: 'System',
          userAvatar: '',
          userColor: '#666',
          content: `${u.name} joined the room 👋`,
          type: 'system',
          timestamp: Date.now(),
        });
      }
    };

    const onUserLeft = (data: unknown) => {
      const { userId, userName } = data as { userId: string; userName: string };
      if (userId !== currentUser.id) {
        removeRoomUser(userId);
        addMessage({
          id: generateId(),
          userId: 'system',
          userName: 'System',
          userAvatar: '',
          userColor: '#666',
          content: `${userName} left the room`,
          type: 'system',
          timestamp: Date.now(),
        });
      }
    };

    const onReaction = (data: unknown) => {
      const { userId, userName, emoji, x } = data as { userId: string; userName: string; emoji: string; x: number };
      if (userId !== currentUser.id) {
        addFloatingReaction({ emoji, x, userId, userName });
      }
    };

    const onKicked = (data: unknown) => {
      const { userId } = data as { userId: string };
      if (userId === currentUser.id) {
        addNotification({ type: 'error', title: 'Removed', message: 'You have been removed from the room.' });
        handleLeave();
      }
    };

    const onDisconnect = () => setIsConnected(false);

    socket.on(SOCKET_EVENTS.CONNECT, onConnect);
    socket.on(SOCKET_EVENTS.ROOM_USERS, onRoomUsers);
    socket.on(SOCKET_EVENTS.USER_JOINED, onUserJoined);
    socket.on(SOCKET_EVENTS.USER_LEFT, onUserLeft);
    socket.on(SOCKET_EVENTS.REACTION_RECEIVED, onReaction);
    socket.on(SOCKET_EVENTS.USER_KICKED, onKicked);
    socket.on(SOCKET_EVENTS.DISCONNECT, onDisconnect);

    // If already connected, join immediately
    if (socket.connected) {
      setIsConnected(true);
      socket.emit(SOCKET_EVENTS.JOIN_ROOM, {
        roomId: currentRoom.id,
        userId: currentUser.id,
        userName: currentUser.name,
        userColor: currentUser.color,
        userRole: currentUser.role,
      });
    }

    // Welcome message
    setTimeout(() => {
      addMessage({
        id: generateId(),
        userId: 'system',
        userName: 'System',
        userAvatar: '',
        userColor: '#7c3aed',
        content: `🎉 Welcome to ${currentRoom.name}! ${isHost ? 'You are the host — add a video to start!' : 'Waiting for the host to start...'}`,
        type: 'system',
        timestamp: Date.now(),
      });
    }, 300);

    return () => {
      socket.off(SOCKET_EVENTS.CONNECT, onConnect);
      socket.off(SOCKET_EVENTS.ROOM_USERS, onRoomUsers);
      socket.off(SOCKET_EVENTS.USER_JOINED, onUserJoined);
      socket.off(SOCKET_EVENTS.USER_LEFT, onUserLeft);
      socket.off(SOCKET_EVENTS.REACTION_RECEIVED, onReaction);
      socket.off(SOCKET_EVENTS.USER_KICKED, onKicked);
      socket.off(SOCKET_EVENTS.DISCONNECT, onDisconnect);
    };
  }, [currentRoom?.id, currentUser?.id]);

  const handleLeave = () => {
    const socket = getMockSocket();
    if (currentRoom && currentUser) {
      socket.emit(SOCKET_EVENTS.LEAVE_ROOM, {
        roomId: currentRoom.id,
        userId: currentUser.id,
        userName: currentUser.name,
      });
    }
    setCurrentRoom(null);
    setCurrentUser(null);
    setCurrentView('landing');
  };

  const toggleMute = () => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    if (currentUser) {
      useAppStore.getState().updateRoomUser(currentUser.id, { isMuted: newMuted });
    }
    addNotification({
      type: 'info',
      title: newMuted ? 'Muted' : 'Unmuted',
      message: newMuted ? 'Your microphone is now muted' : 'Your microphone is now active',
    });
  };

  const toggleCamera = () => {
    const newCameraOn = !isCameraOn;
    setIsCameraOn(newCameraOn);
    if (currentUser) {
      useAppStore.getState().updateRoomUser(currentUser.id, { isCameraOn: newCameraOn });
    }
  };

  const tabs: { id: SidebarTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'chat', label: 'Chat', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'participants', label: 'People', icon: <Users className="w-4 h-4" />, badge: onlineCount },
    { id: 'queue', label: 'Queue', icon: <ListVideo className="w-4 h-4" /> },
  ];

  return (
    <div className="flex flex-col h-screen overflow-hidden" style={{ background: '#0a0a0f' }}>
      {/* Floating reactions overlay */}
      <div className="fixed inset-0 pointer-events-none z-30 overflow-hidden">
        <FloatingReactions />
      </div>

      {/* Header */}
      <div
        className="flex items-center gap-3 px-3 md:px-4 py-3 border-b border-white/10 flex-shrink-0 z-20"
        style={{ background: 'rgba(10, 10, 15, 0.98)', backdropFilter: 'blur(20px)' }}
      >
        {/* Logo */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="w-8 h-8 rounded-xl gradient-primary flex items-center justify-center shadow-lg">
            <Tv className="w-4 h-4 text-white" />
          </div>
          <div className="hidden sm:block">
            <div className="font-black text-sm leading-none gradient-text">Abadi TV</div>
            <div className="text-xs text-gray-600 leading-none arabic">عبادي TV</div>
          </div>
        </div>

        <div className="w-px h-5 bg-white/10 hidden sm:block" />

        {/* Room name & status */}
        <div className="flex-1 min-w-0 hidden sm:block">
          <div className="flex items-center gap-1.5">
            <h1 className="text-sm font-bold text-white truncate max-w-48">{currentRoom?.name}</h1>
            {currentRoom?.isPublic
              ? <Globe className="w-3 h-3 text-green-400 flex-shrink-0" />
              : <Lock className="w-3 h-3 text-yellow-400 flex-shrink-0" />}
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              {isConnected
                ? <Wifi className="w-3 h-3 text-green-400" />
                : <WifiOff className="w-3 h-3 text-red-400 animate-pulse" />}
              <span className="text-xs text-gray-500">{isConnected ? 'Live' : 'Reconnecting...'}</span>
            </div>
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block animate-pulse" />
              {onlineCount} watching
            </div>
          </div>
        </div>

        {/* Avatar strip (desktop) */}
        <div className="hidden lg:flex items-center -space-x-2 flex-shrink-0">
          {[...(currentUser ? [currentUser] : []), ...roomUsers].slice(0, 5).map((user, i) => (
            <div key={user.id} style={{ zIndex: 5 - i }} title={user.name}>
              <Avatar name={user.name} color={user.color} size="xs" isOnline />
            </div>
          ))}
          {onlineCount > 5 && (
            <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs text-gray-400 border border-white/20 z-0">
              +{onlineCount - 5}
            </div>
          )}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2 ml-auto flex-shrink-0">
          <button
            onClick={toggleShareModal}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Share</span>
          </button>

          <button
            onClick={handleLeave}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-red-400 hover:bg-red-500/10 border border-red-500/20 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Leave</span>
          </button>
        </div>
      </div>

      {/* Main content area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Video + Controls */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Video player area */}
          <div className="flex-1 relative p-2 md:p-3 lg:p-4 overflow-hidden">
            {/* Background gradient */}
            <div
              className="absolute inset-0 opacity-30 pointer-events-none"
              style={{
                background: 'radial-gradient(ellipse at 50% 0%, rgba(124,58,237,0.15) 0%, transparent 60%)',
              }}
            />
            <div className="relative h-full">
              <VideoPlayer isHost={isHost} />
            </div>
          </div>

          {/* Bottom control bar */}
          <div
            className="flex items-center gap-2 md:gap-3 px-3 md:px-4 py-2.5 md:py-3 border-t border-white/10 flex-shrink-0"
            style={{ background: 'rgba(10, 10, 15, 0.95)', backdropFilter: 'blur(20px)' }}
          >
            {/* Media controls */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={toggleMute}
                className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium transition-all ${
                  isMuted
                    ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                    : 'bg-white/8 text-gray-300 hover:bg-white/12 border border-white/10'
                }`}
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span className="hidden md:inline">{isMuted ? 'Unmuted' : 'Mute'}</span>
              </button>

              <button
                onClick={toggleCamera}
                className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium transition-all ${
                  isCameraOn
                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                    : 'bg-white/8 text-gray-300 hover:bg-white/12 border border-white/10'
                }`}
                title="Toggle Camera"
              >
                {isCameraOn ? <Camera className="w-4 h-4" /> : <CameraOff className="w-4 h-4" />}
                <span className="hidden md:inline">Camera</span>
              </button>

              <button
                onClick={() => setShowScreenShare(!showScreenShare)}
                className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium transition-all ${
                  showScreenShare
                    ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                    : 'bg-white/8 text-gray-300 hover:bg-white/12 border border-white/10'
                }`}
                title="Screen Share"
              >
                <Monitor className="w-4 h-4" />
                <span className="hidden md:inline">Share</span>
              </button>

              <button
                onClick={() => setShowVoiceChat(!showVoiceChat)}
                className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium transition-all ${
                  showVoiceChat
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                    : 'bg-white/8 text-gray-300 hover:bg-white/12 border border-white/10'
                }`}
                title="Voice Chat"
              >
                <Mic2 className="w-4 h-4" />
                <span className="hidden lg:inline">Voice</span>
              </button>
            </div>

            {/* Center: Reactions */}
            <div className="flex-1 flex items-center justify-center overflow-hidden">
              <ReactionBar />
            </div>

            {/* Right: Add video & sidebar toggle */}
            <div className="flex items-center gap-1.5 flex-shrink-0">
              {isHost && (
                <button
                  onClick={() => {
                    setActiveTab('queue');
                    if (sidebarCollapsed) setSidebarCollapsed(false);
                    useAppStore.getState().toggleAddVideoModal();
                  }}
                  className="btn-primary flex items-center gap-1.5 text-xs px-3 py-2"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Video</span>
                </button>
              )}

              {/* Desktop sidebar toggle */}
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="hidden md:flex items-center justify-center w-9 h-9 rounded-xl bg-white/8 hover:bg-white/12 text-gray-400 hover:text-white border border-white/10 transition-all"
                title={sidebarCollapsed ? 'Show sidebar' : 'Hide sidebar'}
              >
                {sidebarCollapsed ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Right Sidebar (Desktop) */}
        <AnimatePresence>
          {!sidebarCollapsed && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="hidden md:flex flex-col border-l border-white/10 flex-shrink-0 overflow-hidden"
              style={{ background: 'rgba(8, 8, 16, 0.9)', backdropFilter: 'blur(20px)' }}
            >
              {/* Tabs */}
              <div className="flex border-b border-white/10 flex-shrink-0">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-medium transition-colors relative ${
                      activeTab === tab.id ? 'text-white' : 'text-gray-500 hover:text-gray-300'
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                    {tab.badge !== undefined && tab.badge > 0 && (
                      <span className="text-xs bg-purple-600 text-white px-1.5 py-0.5 rounded-full leading-none min-w-[1.25rem] text-center">
                        {tab.badge > 99 ? '99+' : tab.badge}
                      </span>
                    )}
                    {activeTab === tab.id && (
                      <motion.div
                        layoutId="sidebar-tab-indicator"
                        className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full"
                        style={{ background: 'linear-gradient(90deg, #7c3aed, #3b82f6)' }}
                      />
                    )}
                  </button>
                ))}
              </div>

              {/* Content */}
              <div className="flex-1 overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="h-full"
                  >
                    {activeTab === 'chat' && <ChatPanel />}
                    {activeTab === 'participants' && <ParticipantsPanel />}
                    {activeTab === 'queue' && <QueuePanel />}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Panel */}
      <div className="md:hidden">
        {/* Mobile sidebar as bottom sheet */}
        <AnimatePresence>
          {mobilePanelOpen && (
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed bottom-14 left-0 right-0 h-72 z-40 border-t border-white/10 rounded-t-2xl overflow-hidden"
              style={{ background: 'rgba(10, 10, 15, 0.98)', backdropFilter: 'blur(20px)' }}
            >
              {/* Mobile tabs */}
              <div className="flex border-b border-white/10">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 flex items-center justify-center gap-1 py-2.5 text-xs font-medium transition-colors relative ${
                      activeTab === tab.id ? 'text-white' : 'text-gray-500'
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                    {activeTab === tab.id && (
                      <motion.div
                        layoutId="mobile-sidebar-tab"
                        className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-purple-500"
                      />
                    )}
                  </button>
                ))}
                <button
                  onClick={() => setMobilePanelOpen(false)}
                  className="px-3 text-gray-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 h-full overflow-hidden">
                {activeTab === 'chat' && <ChatPanel />}
                {activeTab === 'participants' && <ParticipantsPanel />}
                {activeTab === 'queue' && <QueuePanel />}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile nav */}
        <MobileNav
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            setMobilePanelOpen(true);
          }}
          messageCount={messages.length}
          onlineCount={onlineCount}
        />
      </div>

      {/* Floating panels */}
      <AnimatePresence>
        {showScreenShare && <ScreenSharePanel onClose={() => setShowScreenShare(false)} />}
        {showVoiceChat && <VoiceChat onClose={() => setShowVoiceChat(false)} />}
      </AnimatePresence>

      {/* Share Modal */}
      <AnimatePresence>
        {isShareModalOpen && <ShareModal onClose={toggleShareModal} />}
      </AnimatePresence>

      {/* Peer stream overlay */}
      <PeerStreamsOverlay />
    </div>
  );
};

const PeerStreamsOverlay = () => {
  const { peerStreams, roomUsers } = useAppStore();
  const entries = Object.entries(peerStreams);
  if (entries.length === 0) return null;

  return (
    <div className="fixed bottom-20 right-4 flex flex-col gap-2 z-30">
      {entries.slice(0, 3).map(([peerId, stream]) => {
        const user = roomUsers.find(u => u.id === peerId);
        return <PeerStreamTile key={peerId} stream={stream} userName={user?.name || 'User'} />;
      })}
    </div>
  );
};

const PeerStreamTile = ({ stream, userName }: { stream: MediaStream; userName: string }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, x: 50 }}
      animate={{ opacity: 1, scale: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.8, x: 50 }}
      onClick={() => setPinned(!pinned)}
      className={`relative rounded-xl overflow-hidden bg-black border border-white/20 shadow-2xl cursor-pointer transition-all ${
        pinned ? 'w-64 h-48' : 'w-36 h-24'
      }`}
      style={{ boxShadow: '0 0 20px rgba(124,58,237,0.3)' }}
    >
      <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
      <div className="absolute bottom-1 left-1 right-1">
        <span className="text-xs text-white bg-black/70 rounded-lg px-2 py-0.5 block text-center truncate">
          {userName}
        </span>
      </div>
    </motion.div>
  );
};
