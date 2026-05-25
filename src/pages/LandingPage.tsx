import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play, Users, Zap, Shield, Globe, Star, ChevronRight,
  MonitorSmartphone, Mic, MessageSquare, Video, Tv,
  ArrowRight, Check, Sparkles, Radio, Music
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { generateId, generateRoomId, generateUserColor } from '@/lib/utils';
import { ParticleBackground } from '@/components/ui/ParticleBackground';

interface CreateModalProps {
  onClose: () => void;
  onJoin: (name: string) => void;
}

const CreateRoomModal = ({ onClose, onJoin }: CreateModalProps) => {
  const [name, setName] = useState('');
  const [roomName, setRoomName] = useState('');
  const [isPublic, setIsPublic] = useState(true);

  const handleCreate = () => {
    if (!name.trim()) return;
    onJoin(name.trim());
  };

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
        className="glass-strong rounded-2xl p-8 w-full max-w-md border border-white/10"
        style={{ background: 'rgba(13, 13, 23, 0.97)' }}
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Create a Room</h2>
            <p className="text-sm text-gray-400">Set up your watch party</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-300 block mb-2">Your Name</label>
            <input
              className="input-glass"
              placeholder="Enter your display name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              autoFocus
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-300 block mb-2">Room Name</label>
            <input
              className="input-glass"
              placeholder="Movie Night 🎬"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
            <div>
              <p className="text-sm font-medium text-white">Public Room</p>
              <p className="text-xs text-gray-400">Anyone can join with the link</p>
            </div>
            <button
              onClick={() => setIsPublic(!isPublic)}
              className={`w-12 h-6 rounded-full transition-all duration-300 relative ${isPublic ? 'bg-purple-600' : 'bg-gray-700'}`}
            >
              <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all duration-300 ${isPublic ? 'left-6' : 'left-0.5'}`} />
            </button>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button
            onClick={handleCreate}
            disabled={!name.trim()}
            className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Create Room
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

interface JoinModalProps {
  onClose: () => void;
  onJoin: (name: string, roomId: string) => void;
}

const JoinRoomModal = ({ onClose, onJoin }: JoinModalProps) => {
  const [name, setName] = useState('');
  const [roomId, setRoomId] = useState('');

  const handleJoin = () => {
    if (!name.trim() || !roomId.trim()) return;
    // Extract room ID from URL if full URL pasted
    const parts = roomId.split('/');
    const id = parts[parts.length - 1];
    onJoin(name.trim(), id.trim());
  };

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
        className="glass-strong rounded-2xl p-8 w-full max-w-md border border-white/10"
        style={{ background: 'rgba(13, 13, 23, 0.97)' }}
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-cyan-600 flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Join a Room</h2>
            <p className="text-sm text-gray-400">Enter a room code or paste a link</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-300 block mb-2">Your Name</label>
            <input
              className="input-glass"
              placeholder="Enter your display name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-300 block mb-2">Room Code or Link</label>
            <input
              className="input-glass"
              placeholder="Paste room link or enter code"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button
            onClick={handleJoin}
            disabled={!name.trim() || !roomId.trim()}
            className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Join Room
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

const features = [
  {
    icon: <Play className="w-6 h-6" />,
    title: 'Synchronized Playback',
    desc: 'Perfect frame-by-frame sync for everyone in the room with ultra-low latency',
    color: 'from-purple-600 to-indigo-600',
  },
  {
    icon: <MonitorSmartphone className="w-6 h-6" />,
    title: 'Screen Sharing',
    desc: 'Share your screen, browser tab, or camera from any device including mobile',
    color: 'from-cyan-600 to-blue-600',
  },
  {
    icon: <Mic className="w-6 h-6" />,
    title: 'Voice Chat',
    desc: 'Crystal-clear voice communication with noise suppression and echo cancellation',
    color: 'from-green-600 to-teal-600',
  },
  {
    icon: <MessageSquare className="w-6 h-6" />,
    title: 'Live Chat',
    desc: 'Real-time chat with emoji reactions, GIFs, mentions, and message replies',
    color: 'from-pink-600 to-rose-600',
  },
  {
    icon: <Video className="w-6 h-6" />,
    title: 'Multi-Source Support',
    desc: 'YouTube, Vimeo, Twitch, MP4, HLS streams, and direct file sharing',
    color: 'from-orange-600 to-amber-600',
  },
  {
    icon: <Shield className="w-6 h-6" />,
    title: 'Private Rooms',
    desc: 'Password-protected rooms with full host controls, kick, and ban system',
    color: 'from-violet-600 to-purple-600',
  },
];

const stats = [
  { value: '500K+', label: 'Active Users' },
  { value: '2M+', label: 'Watch Hours' },
  { value: '50+', label: 'Countries' },
  { value: '99.9%', label: 'Uptime' },
];

const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'Content Creator',
    text: 'عبادي TV completely replaced Watch2Gether for my community. The sync is flawless and the UI is stunning!',
    color: '#06b6d4',
  },
  {
    name: 'Ahmed Hassan',
    role: 'Discord Community Manager',
    text: 'Finally a platform that works perfectly on mobile too! Screen sharing from my phone works like magic.',
    color: '#f59e0b',
  },
  {
    name: 'Luna Park',
    role: 'Anime Club Host',
    text: 'The voice chat + sync combo is everything. Our anime nights have never been better. 10/10!',
    color: '#ec4899',
  },
];

export const LandingPage = () => {
  const { setCurrentUser, setCurrentRoom, setCurrentView, addNotification } = useAppStore();
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleCreateRoom = (name: string) => {
    const userId = generateId();
    const roomId = generateRoomId();
    const color = generateUserColor(userId);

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

    const room = {
      id: roomId,
      name: 'My Watch Party',
      description: 'A cozy watch party room',
      isPublic: true,
      theme: 'purple',
      banner: '',
      avatar: '',
      hostId: userId,
      createdAt: Date.now(),
      maxUsers: 20,
      tags: ['movies'],
      viewerCount: 1,
      isPlaying: false,
      currentTime: 0,
      playbackRate: 1,
      volume: 0.8,
    };

    setCurrentUser(user);
    setCurrentRoom(room);
    setShowCreate(false);
    setCurrentView('room');

    addNotification({
      type: 'success',
      title: 'Room Created!',
      message: `Welcome to your room, ${name}! Share the link to invite friends.`,
    });
  };

  const handleJoinRoom = (name: string, roomId: string) => {
    const userId = generateId();
    const color = generateUserColor(userId);

    const user = {
      id: userId,
      name,
      avatar: '',
      role: 'viewer' as const,
      isMuted: false,
      isCameraOn: false,
      isScreenSharing: false,
      isOnline: true,
      joinedAt: Date.now(),
      color,
    };

    const room = {
      id: roomId,
      name: 'Watch Party',
      description: '',
      isPublic: true,
      theme: 'purple',
      banner: '',
      avatar: '',
      hostId: '',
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
    setShowJoin(false);
    setCurrentView('room');

    addNotification({
      type: 'success',
      title: 'Joined Room!',
      message: `Welcome, ${name}! You've joined the watch party.`,
    });
  };

  return (
    <div className="min-h-screen relative overflow-x-hidden" style={{ background: '#0a0a0f' }}>
      <ParticleBackground />
      
      {/* Grid background */}
      <div className="fixed inset-0 grid-bg opacity-30 pointer-events-none" />
      
      {/* Gradient orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute w-[800px] h-[800px] rounded-full opacity-10"
          style={{
            background: 'radial-gradient(circle, #7c3aed 0%, transparent 70%)',
            top: '-200px',
            left: '-200px',
            transform: `translateY(${scrollY * 0.1}px)`,
          }}
        />
        <div
          className="absolute w-[600px] h-[600px] rounded-full opacity-10"
          style={{
            background: 'radial-gradient(circle, #06b6d4 0%, transparent 70%)',
            bottom: '-100px',
            right: '-100px',
            transform: `translateY(${-scrollY * 0.05}px)`,
          }}
        />
        <div
          className="absolute w-[400px] h-[400px] rounded-full opacity-8"
          style={{
            background: 'radial-gradient(circle, #ec4899 0%, transparent 70%)',
            top: '40%',
            right: '20%',
          }}
        />
      </div>

      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4"
        style={{
          background: scrollY > 50 ? 'rgba(10, 10, 15, 0.95)' : 'transparent',
          backdropFilter: scrollY > 50 ? 'blur(20px)' : 'none',
          borderBottom: scrollY > 50 ? '1px solid rgba(255,255,255,0.05)' : 'none',
          transition: 'all 0.3s ease',
        }}
      >
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center neon-purple">
            <Tv className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-black text-lg leading-none gradient-text">Abadi TV</div>
            <div className="text-xs text-gray-500 leading-none arabic">عبادي TV</div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="hidden md:flex items-center gap-8"
        >
          {['Features', 'Rooms', 'Pricing', 'About'].map((item) => (
            <button key={item} className="text-sm text-gray-400 hover:text-white transition-colors">
              {item}
            </button>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3"
        >
          <button
            onClick={() => setShowJoin(true)}
            className="btn-secondary text-sm px-4 py-2 hidden sm:block"
          >
            Join Room
          </button>
          <button
            onClick={() => setShowCreate(true)}
            className="btn-primary text-sm px-4 py-2"
          >
            Create Room
          </button>
        </motion.div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-6 pt-20">
        <div className="max-w-6xl mx-auto text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-purple-500/30 bg-purple-500/10 mb-8"
          >
            <Radio className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
            <span className="text-xs font-medium text-purple-300">Live Now – 12,483 watching together</span>
          </motion.div>

          {/* Main Title */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h1 className="text-6xl md:text-8xl font-black mb-4 leading-none tracking-tight">
              <span className="gradient-text">عبادي TV</span>
            </h1>
            <h2 className="text-4xl md:text-6xl font-black text-white mb-6 leading-tight">
              Watch Together,{' '}
              <span className="gradient-text-pink">Live.</span>
            </h2>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            The ultimate premium watch party platform. Sync videos, share your screen,
            voice chat, and react together in real-time — from any device, anywhere.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16"
          >
            <button
              onClick={() => setShowCreate(true)}
              className="btn-primary text-base px-8 py-4 flex items-center gap-2 text-lg font-bold"
              style={{ boxShadow: '0 0 30px rgba(124,58,237,0.4)' }}
            >
              <Sparkles className="w-5 h-5" />
              Start Watch Party
              <ArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={() => setShowJoin(true)}
              className="btn-secondary text-base px-8 py-4 flex items-center gap-2 text-lg"
            >
              <Users className="w-5 h-5" />
              Join a Room
            </button>
          </motion.div>

          {/* Demo Preview */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="relative max-w-5xl mx-auto"
          >
            <div
              className="rounded-2xl overflow-hidden border border-white/10"
              style={{
                background: 'rgba(13, 13, 23, 0.9)',
                boxShadow: '0 0 80px rgba(124,58,237,0.2), 0 40px 80px rgba(0,0,0,0.5)',
              }}
            >
              {/* Fake browser chrome */}
              <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10"
                style={{ background: 'rgba(255,255,255,0.03)' }}>
                <div className="w-3 h-3 rounded-full bg-red-500/70" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
                <div className="w-3 h-3 rounded-full bg-green-500/70" />
                <div className="flex-1 mx-4 bg-white/5 rounded-lg h-6 flex items-center px-3">
                  <span className="text-xs text-gray-500">abadi.tv/room/movie-night</span>
                </div>
              </div>

              {/* Fake room UI */}
              <div className="flex h-64 md:h-96">
                {/* Video area */}
                <div className="flex-1 bg-black relative flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-16 h-16 rounded-full gradient-primary flex items-center justify-center mx-auto mb-3 neon-purple">
                      <Play className="w-8 h-8 text-white ml-1" />
                    </div>
                    <p className="text-sm text-gray-400">Synchronized Video Player</p>
                    <div className="flex items-center justify-center gap-4 mt-4">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                        <span className="text-xs text-gray-500">4 watching</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-purple-400" />
                        <span className="text-xs text-gray-500">Host: Sarah</span>
                      </div>
                    </div>
                  </div>
                  {/* Fake progress bar */}
                  <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black to-transparent">
                    <div className="h-1 bg-white/20 rounded-full mb-2">
                      <div className="h-full w-2/3 bg-purple-500 rounded-full" />
                    </div>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>24:31</span>
                      <span>36:45</span>
                    </div>
                  </div>
                </div>

                {/* Fake chat */}
                <div className="w-56 md:w-72 border-l border-white/10 flex flex-col"
                  style={{ background: 'rgba(255,255,255,0.02)' }}>
                  <div className="flex items-center gap-2 px-3 py-2 border-b border-white/10">
                    <MessageSquare className="w-4 h-4 text-purple-400" />
                    <span className="text-xs font-medium text-gray-300">Live Chat</span>
                    <span className="ml-auto text-xs text-green-400">● 4 online</span>
                  </div>
                  <div className="flex-1 overflow-hidden p-2 space-y-2">
                    {[
                      { name: 'Sarah', color: '#06b6d4', msg: 'This scene is amazing! 🔥' },
                      { name: 'Ahmed', color: '#f59e0b', msg: 'Agree! The visuals are insane' },
                      { name: 'Luna', color: '#ec4899', msg: '😍😍😍' },
                      { name: 'Alex', color: '#7c3aed', msg: 'Can we rewind 30s?' },
                    ].map((m, i) => (
                      <motion.div
                        key={m.name}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.7 + i * 0.15 }}
                        className="flex items-start gap-2"
                      >
                        <div
                          className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                          style={{ backgroundColor: m.color }}
                        >
                          {m.name[0]}
                        </div>
                        <div>
                          <span className="text-xs font-medium" style={{ color: m.color }}>{m.name}</span>
                          <p className="text-xs text-gray-400">{m.msg}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                  <div className="p-2 border-t border-white/10">
                    <div className="bg-white/5 rounded-lg px-3 py-2 text-xs text-gray-600">
                      Type a message...
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating badges */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ repeat: Infinity, duration: 3 }}
              className="absolute -left-4 top-1/3 glass rounded-xl p-3 border border-white/10 hidden md:block"
            >
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-xs text-white font-medium">12,483 Online</span>
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ repeat: Infinity, duration: 4 }}
              className="absolute -right-4 top-1/4 glass rounded-xl p-3 border border-white/10 hidden md:block"
            >
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-yellow-400" />
                <span className="text-xs text-white font-medium">Ultra-Low Latency</span>
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 3.5 }}
              className="absolute -right-6 bottom-1/4 glass rounded-xl p-3 border border-white/10 hidden md:block"
            >
              <div className="flex items-center gap-2">
                <Music className="w-4 h-4 text-pink-400" />
                <span className="text-xs text-white font-medium">Voice Chat Active</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="text-center"
            >
              <div className="text-4xl md:text-5xl font-black gradient-text mb-2">{stat.value}</div>
              <div className="text-sm text-gray-400">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 mb-6">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-xs font-medium text-cyan-300">Premium Features — All Free</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
              Everything you need to{' '}
              <span className="gradient-text">watch together</span>
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              More features than Watch2Gether, Kosmi, and Teleparty combined — with a UI that makes Netflix jealous.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -4 }}
                className="glass rounded-2xl p-6 border border-white/10 room-card"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 text-white`}>
                  {feature.icon}
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
              Up and running in{' '}
              <span className="gradient-text-pink">30 seconds</span>
            </h2>
            <p className="text-gray-400 text-lg">No download required. Works in any browser.</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Create a Room', desc: 'Click "Create Room", enter your name and set your room preferences.', icon: <Sparkles className="w-6 h-6" /> },
              { step: '02', title: 'Invite Friends', desc: 'Share your unique room link. Friends join instantly, no account needed.', icon: <Users className="w-6 h-6" /> },
              { step: '03', title: 'Watch Together', desc: 'Add any video URL, hit play, and enjoy perfectly synced streaming.', icon: <Play className="w-6 h-6" /> },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.15 }}
                viewport={{ once: true }}
                className="relative"
              >
                <div className="glass rounded-2xl p-6 border border-white/10 text-center">
                  <div className="text-6xl font-black gradient-text opacity-30 mb-4">{item.step}</div>
                  <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mx-auto mb-4 text-white">
                    {item.icon}
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-400">{item.desc}</p>
                </div>
                {i < 2 && (
                  <ChevronRight className="hidden md:block absolute -right-5 top-1/2 -translate-y-1/2 text-gray-600 w-6 h-6" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-black text-white mb-4">
              Loved by{' '}
              <span className="gradient-text">communities worldwide</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="glass rounded-2xl p-6 border border-white/10"
              >
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-300 text-sm leading-relaxed mb-4">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold"
                    style={{ backgroundColor: t.color }}
                  >
                    {t.name[0]}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-white">{t.name}</div>
                    <div className="text-xs text-gray-500">{t.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Supported platforms */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-sm text-gray-500 mb-6">Supports videos from</p>
          <div className="flex flex-wrap items-center justify-center gap-8">
            {['YouTube', 'Vimeo', 'Twitch', 'MP4/HLS', 'Screen Share', 'Camera'].map((platform) => (
              <div key={platform} className="text-gray-400 font-semibold text-sm hover:text-white transition-colors">
                {platform}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass rounded-3xl p-12 border border-purple-500/20"
            style={{ background: 'rgba(124, 58, 237, 0.05)' }}
          >
            <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
              Start watching together{' '}
              <span className="gradient-text">right now</span>
            </h2>
            <p className="text-gray-400 text-lg mb-8 max-w-xl mx-auto">
              No signup. No download. Just create a room, share the link, and start your watch party in seconds.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => setShowCreate(true)}
                className="btn-primary text-lg px-10 py-4 flex items-center gap-2 font-bold"
                style={{ boxShadow: '0 0 40px rgba(124,58,237,0.4)' }}
              >
                <Sparkles className="w-5 h-5" />
                Create Free Room
              </button>
              <button
                onClick={() => setCurrentView('lobby')}
                className="btn-secondary text-lg px-10 py-4 flex items-center gap-2"
              >
                <Globe className="w-5 h-5" />
                Browse Public Rooms
              </button>
            </div>

            <div className="flex items-center justify-center gap-6 mt-8">
              {['No account required', 'Free forever', 'Mobile & Desktop'].map((item) => (
                <div key={item} className="flex items-center gap-1.5 text-sm text-gray-400">
                  <Check className="w-4 h-4 text-green-400" />
                  {item}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 border-t border-white/5">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Tv className="w-5 h-5 text-purple-400" />
            <span className="font-bold gradient-text">عبادي TV | Abadi TV</span>
          </div>
          <p className="text-xs text-gray-600">
            © 2025 Abadi TV. The ultimate watch party platform.
          </p>
          <div className="flex items-center gap-4 text-xs text-gray-600">
            <span>Privacy</span>
            <span>Terms</span>
            <span>Support</span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <AnimatePresence>
        {showCreate && <CreateRoomModal onClose={() => setShowCreate(false)} onJoin={handleCreateRoom} />}
        {showJoin && <JoinRoomModal onClose={() => setShowJoin(false)} onJoin={handleJoinRoom} />}
      </AnimatePresence>
    </div>
  );
};
