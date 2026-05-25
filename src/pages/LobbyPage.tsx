import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Tv, Plus, Search, Users, Play, Globe, Lock,
  ArrowLeft, RefreshCw, TrendingUp,
  Clock, Star, Zap
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { getMockSocket, SOCKET_EVENTS } from '@/lib/mockSocket';
import { generateId, generateRoomId, generateUserColor, formatTimeAgo } from '@/lib/utils';
import type { Room } from '@/store/useAppStore';

const ROOM_THEME_COLORS: Record<string, string> = {
  purple: '#7c3aed',
  cyan: '#06b6d4',
  pink: '#ec4899',
  blue: '#3b82f6',
  green: '#10b981',
  gold: '#f59e0b',
};

const RoomCard = ({ room, onJoin }: { room: Room; onJoin: (room: Room) => void }) => {
  const themeColor = ROOM_THEME_COLORS[room.theme] || '#7c3aed';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4, scale: 1.01 }}
      onClick={() => onJoin(room)}
      className="glass rounded-2xl overflow-hidden border border-white/10 cursor-pointer group transition-all duration-300 hover:border-white/20"
      style={{
        boxShadow: 'none',
      }}
    >
      {/* Banner/Preview */}
      <div className="h-32 relative overflow-hidden" style={{
        background: `linear-gradient(135deg, ${themeColor}22 0%, ${themeColor}44 100%)`,
      }}>
        {/* Animated background */}
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(circle at 30% 50%, ${themeColor}33 0%, transparent 60%)`,
          }}
        />

        {room.currentVideo?.thumbnail && (
          <img
            src={room.currentVideo.thumbnail}
            alt={room.currentVideo.title}
            className="w-full h-full object-cover opacity-30 group-hover:opacity-50 transition-opacity"
          />
        )}

        {/* Play indicator */}
        {room.isPlaying && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center"
              style={{ background: `${themeColor}80`, backdropFilter: 'blur(8px)' }}
            >
              <Play className="w-6 h-6 text-white ml-0.5" />
            </div>
          </div>
        )}

        {/* Live badge */}
        {room.isPlaying && (
          <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2 py-1 rounded-full bg-red-600/90 backdrop-blur-sm">
            <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            <span className="text-xs font-bold text-white">LIVE</span>
          </div>
        )}

        {/* Privacy badge */}
        <div className="absolute top-3 right-3">
          {room.isPublic ? (
            <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-black/50 backdrop-blur-sm">
              <Globe className="w-3 h-3 text-green-400" />
              <span className="text-xs text-gray-300">Public</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-black/50 backdrop-blur-sm">
              <Lock className="w-3 h-3 text-yellow-400" />
              <span className="text-xs text-gray-300">Private</span>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-white text-base truncate group-hover:text-purple-300 transition-colors">
              {room.name}
            </h3>
            {room.description && (
              <p className="text-xs text-gray-500 mt-0.5 truncate">{room.description}</p>
            )}
          </div>
        </div>

        {/* Current video */}
        {room.currentVideo && (
          <div className="flex items-center gap-2 mb-3 p-2 rounded-lg bg-white/5">
            <div className="w-8 h-8 rounded bg-black/50 flex items-center justify-center flex-shrink-0">
              <Play className="w-4 h-4 text-gray-400" />
            </div>
            <p className="text-xs text-gray-400 truncate flex-1">{room.currentVideo.title}</p>
          </div>
        )}

        {/* Tags */}
        {room.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {room.tags.slice(0, 3).map(tag => (
              <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-gray-400">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs text-gray-400">
              {room.viewerCount} watching
            </span>
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-600">
            <Clock className="w-3 h-3" />
            {formatTimeAgo(room.createdAt)}
          </div>
        </div>

        {/* Join button - appears on hover */}
        <div className="mt-3 overflow-hidden" style={{ maxHeight: '0', transition: 'max-height 0.2s ease' }}
          onMouseEnter={(e) => (e.currentTarget.style.maxHeight = '40px')}
        >
          <button
            className="w-full py-2 rounded-xl text-xs font-semibold text-white transition-all"
            style={{ background: `linear-gradient(135deg, ${themeColor}, ${themeColor}99)` }}
          >
            Join Room →
          </button>
        </div>
      </div>
    </motion.div>
  );
};

interface CreateRoomModalProps {
  onClose: () => void;
  onCreate: (data: { name: string; description: string; isPublic: boolean; theme: string }) => void;
}

const CreateRoomModal = ({ onClose, onCreate }: CreateRoomModalProps) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [selectedTheme, setSelectedTheme] = useState('purple');

  const themes = [
    { id: 'purple', color: '#7c3aed', label: 'Purple' },
    { id: 'cyan', color: '#06b6d4', label: 'Cyan' },
    { id: 'pink', color: '#ec4899', label: 'Pink' },
    { id: 'blue', color: '#3b82f6', label: 'Blue' },
    { id: 'green', color: '#10b981', label: 'Green' },
    { id: 'gold', color: '#f59e0b', label: 'Gold' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(20px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="rounded-2xl p-8 w-full max-w-lg border border-white/10"
        style={{ background: 'rgba(13, 13, 23, 0.98)', backdropFilter: 'blur(40px)' }}
      >
        <h2 className="text-2xl font-black text-white mb-6">Create a Room</h2>

        <div className="space-y-5">
          <div>
            <label className="text-sm font-medium text-gray-300 block mb-2">Room Name *</label>
            <input
              className="input-glass"
              placeholder="Movie Night 🎬"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-300 block mb-2">Description</label>
            <textarea
              className="input-glass resize-none h-20"
              placeholder="What are you watching tonight?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-300 block mb-3">Room Theme</label>
            <div className="flex gap-3 flex-wrap">
              {themes.map(theme => (
                <button
                  key={theme.id}
                  onClick={() => setSelectedTheme(theme.id)}
                  className={`w-8 h-8 rounded-full transition-all duration-200 ${selectedTheme === theme.id ? 'ring-2 ring-white ring-offset-2 ring-offset-gray-900 scale-110' : ''}`}
                  style={{ backgroundColor: theme.color }}
                  title={theme.label}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
            <div>
              <p className="text-sm font-medium text-white">Public Room</p>
              <p className="text-xs text-gray-400">Visible in the lobby for anyone to join</p>
            </div>
            <button
              onClick={() => setIsPublic(!isPublic)}
              className={`w-12 h-6 rounded-full transition-all duration-300 relative ${isPublic ? 'bg-purple-600' : 'bg-gray-700'}`}
            >
              <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all duration-300 ${isPublic ? 'left-6' : 'left-0.5'}`} />
            </button>
          </div>
        </div>

        <div className="flex gap-3 mt-8">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button
            onClick={() => name.trim() && onCreate({ name: name.trim(), description, isPublic, theme: selectedTheme })}
            disabled={!name.trim()}
            className="btn-primary flex-1 disabled:opacity-50"
          >
            Create Room
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

interface JoinNameModalProps {
  room: Room;
  onClose: () => void;
  onJoin: (name: string) => void;
}

const JoinNameModal = ({ room, onClose, onJoin }: JoinNameModalProps) => {
  const { currentUser } = useAppStore();
  const [name, setName] = useState(currentUser?.name || '');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(20px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="rounded-2xl p-8 w-full max-w-sm border border-white/10"
        style={{ background: 'rgba(13, 13, 23, 0.98)', backdropFilter: 'blur(40px)' }}
      >
        <h2 className="text-xl font-black text-white mb-2">Join "{room.name}"</h2>
        <p className="text-sm text-gray-400 mb-6">{room.viewerCount} people watching</p>

        <div>
          <label className="text-sm font-medium text-gray-300 block mb-2">Your Name</label>
          <input
            className="input-glass"
            placeholder="Enter your display name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && name.trim() && onJoin(name.trim())}
            autoFocus
          />
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button
            onClick={() => name.trim() && onJoin(name.trim())}
            disabled={!name.trim()}
            className="btn-primary flex-1 disabled:opacity-50"
          >
            Join Room
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

type SortType = 'popular' | 'recent' | 'trending';
type FilterType = 'all' | 'live' | 'public';

export const LobbyPage = () => {
  const {
    setCurrentView, setCurrentUser, setCurrentRoom,
    publicRooms, setPublicRooms, currentUser, addNotification
  } = useAppStore();
  
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortType>('popular');
  const [filterBy, setFilterBy] = useState<FilterType>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadRooms();
  }, []);

  const loadRooms = () => {
    setIsLoading(true);
    const socket = getMockSocket();
    if (!socket.connected) socket.connect();

    socket.on(SOCKET_EVENTS.ROOMS_LIST, (rooms: unknown) => {
      setPublicRooms(rooms as Room[]);
      setIsLoading(false);
      setIsRefreshing(false);
    });

    socket.emit(SOCKET_EVENTS.GET_ROOMS, {});

    return () => socket.off(SOCKET_EVENTS.ROOMS_LIST);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadRooms();
  };

  const handleJoinRoom = (room: Room) => {
    if (currentUser) {
      enterRoom(room, currentUser.name);
    } else {
      setSelectedRoom(room);
    }
  };

  const enterRoom = (room: Room, name: string) => {
    const userId = currentUser?.id || generateId();
    const color = currentUser?.color || generateUserColor(userId);

    const user = {
      id: userId,
      name,
      avatar: '',
      role: room.hostId === userId ? 'host' as const : 'viewer' as const,
      isMuted: false,
      isCameraOn: false,
      isScreenSharing: false,
      isOnline: true,
      joinedAt: Date.now(),
      color,
    };

    setCurrentUser(user);
    setCurrentRoom(room);
    setSelectedRoom(null);
    setCurrentView('room');

    addNotification({
      type: 'success',
      title: 'Joined Room!',
      message: `Welcome to "${room.name}"!`,
    });
  };

  const handleCreateRoom = (data: { name: string; description: string; isPublic: boolean; theme: string }) => {
    const userId = currentUser?.id || generateId();
    const roomId = generateRoomId();
    const color = currentUser?.color || generateUserColor(userId);
    const name = currentUser?.name || 'Host';

    const user = {
      id: userId,
      name,
      avatar: '',
      role: 'host' as const,
      isMuted: false,
      isCameraOn: false,
      isScreenSharing: false,
      isOnline: true,
      joinedAt: Date.now(),
      color,
    };

    const room: Room = {
      id: roomId,
      ...data,
      banner: '',
      avatar: '',
      hostId: userId,
      createdAt: Date.now(),
      maxUsers: 20,
      tags: [],
      viewerCount: 1,
      isPlaying: false,
      currentTime: 0,
      playbackRate: 1,
      volume: 0.8,
    };

    setCurrentUser(user);
    setCurrentRoom(room);
    setShowCreateModal(false);
    setCurrentView('room');

    addNotification({
      type: 'success',
      title: 'Room Created!',
      message: `Your room "${data.name}" is ready! Share the link to invite friends.`,
    });
  };

  const filteredRooms = publicRooms
    .filter(room => {
      if (search && !room.name.toLowerCase().includes(search.toLowerCase())) return false;
      if (filterBy === 'live' && !room.isPlaying) return false;
      if (filterBy === 'public' && !room.isPublic) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'popular') return b.viewerCount - a.viewerCount;
      if (sortBy === 'recent') return b.createdAt - a.createdAt;
      if (sortBy === 'trending') return (b.viewerCount * (b.isPlaying ? 2 : 1)) - (a.viewerCount * (a.isPlaying ? 2 : 1));
      return 0;
    });

  return (
    <div className="min-h-screen" style={{ background: '#0a0a0f' }}>
      {/* Background effects */}
      <div className="fixed inset-0 grid-bg opacity-20 pointer-events-none" />
      <div className="fixed top-0 left-0 w-96 h-96 rounded-full opacity-10 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #7c3aed 0%, transparent 70%)' }} />

      {/* Header */}
      <div className="sticky top-0 z-40 border-b border-white/5"
        style={{ background: 'rgba(10, 10, 15, 0.95)', backdropFilter: 'blur(20px)' }}>
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            {/* Logo */}
            <button
              onClick={() => setCurrentView('landing')}
              className="flex items-center gap-3 flex-shrink-0"
            >
              <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center">
                <Tv className="w-5 h-5 text-white" />
              </div>
              <div className="hidden sm:block">
                <div className="font-black text-base leading-none gradient-text">Abadi TV</div>
                <div className="text-xs text-gray-600 leading-none">عبادي TV</div>
              </div>
            </button>

            <button
              onClick={() => setCurrentView('landing')}
              className="flex items-center gap-1 text-gray-400 hover:text-white transition-colors text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back</span>
            </button>

            {/* Search */}
            <div className="flex-1 relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                className="input-glass pl-10 text-sm"
                placeholder="Search rooms..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="btn-secondary p-2.5 flex items-center justify-center"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              </button>
              <button
                onClick={() => setShowCreateModal(true)}
                className="btn-primary flex items-center gap-2 text-sm"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Create Room</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Page title */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-white mb-2">
            🌐 Public Rooms
          </h1>
          <p className="text-gray-400">Join an active room or create your own watch party</p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          {/* Sort */}
          <div className="flex items-center gap-1 bg-white/5 rounded-xl p-1">
            {([
              { id: 'popular', label: 'Popular', icon: <Star className="w-3 h-3" /> },
              { id: 'trending', label: 'Trending', icon: <TrendingUp className="w-3 h-3" /> },
              { id: 'recent', label: 'Recent', icon: <Clock className="w-3 h-3" /> },
            ] as { id: SortType; label: string; icon: React.ReactNode }[]).map(({ id, label, icon }) => (
              <button
                key={id}
                onClick={() => setSortBy(id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  sortBy === id
                    ? 'bg-purple-600 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {icon}
                {label}
              </button>
            ))}
          </div>

          {/* Filter */}
          <div className="flex items-center gap-1 bg-white/5 rounded-xl p-1">
            {([
              { id: 'all', label: 'All' },
              { id: 'live', label: '🔴 Live' },
              { id: 'public', label: '🌐 Public' },
            ] as { id: FilterType; label: string }[]).map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setFilterBy(id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  filterBy === id
                    ? 'bg-cyan-600 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="ml-auto text-sm text-gray-500">
            {filteredRooms.length} rooms
          </div>
        </div>

        {/* Rooms grid */}
        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="glass rounded-2xl overflow-hidden border border-white/10">
                <div className="h-32 skeleton" />
                <div className="p-4 space-y-3">
                  <div className="h-4 skeleton rounded-lg" />
                  <div className="h-3 skeleton rounded-lg w-3/4" />
                  <div className="h-8 skeleton rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🎬</div>
            <h3 className="text-xl font-bold text-white mb-2">No rooms found</h3>
            <p className="text-gray-400 mb-6">
              {search ? `No rooms matching "${search}"` : 'Be the first to create a room!'}
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Create First Room
            </button>
          </div>
        ) : (
          <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            <AnimatePresence>
              {filteredRooms.map(room => (
                <RoomCard key={room.id} room={room} onJoin={handleJoinRoom} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Quick features bar */}
        <div className="mt-16 glass rounded-2xl p-6 border border-white/10">
          <div className="grid md:grid-cols-4 gap-4 text-center">
            {[
              { icon: <Zap className="w-5 h-5 text-yellow-400" />, label: 'Zero Setup', desc: 'No account needed' },
              { icon: <Globe className="w-5 h-5 text-blue-400" />, label: 'Any Device', desc: 'Mobile & Desktop' },
              { icon: <Users className="w-5 h-5 text-green-400" />, label: 'Up to 50 Users', desc: 'Per room' },
              { icon: <Play className="w-5 h-5 text-purple-400" />, label: 'Perfect Sync', desc: 'Frame-accurate' },
            ].map(item => (
              <div key={item.label} className="flex flex-col items-center gap-2">
                {item.icon}
                <div className="text-sm font-semibold text-white">{item.label}</div>
                <div className="text-xs text-gray-500">{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showCreateModal && (
          <CreateRoomModal
            onClose={() => setShowCreateModal(false)}
            onCreate={handleCreateRoom}
          />
        )}
        {selectedRoom && (
          <JoinNameModal
            room={selectedRoom}
            onClose={() => setSelectedRoom(null)}
            onJoin={(name) => enterRoom(selectedRoom, name)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
