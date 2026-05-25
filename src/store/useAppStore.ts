import { create } from 'zustand';
import { persist } from 'zustand/middleware';
// zustand persist for local storage

export type UserRole = 'host' | 'co-host' | 'viewer';

export interface User {
  id: string;
  name: string;
  avatar: string;
  role: UserRole;
  isMuted: boolean;
  isCameraOn: boolean;
  isScreenSharing: boolean;
  isOnline: boolean;
  joinedAt: number;
  color: string;
}

export interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  userColor: string;
  content: string;
  type: 'text' | 'emoji' | 'gif' | 'system' | 'reaction';
  timestamp: number;
  replyTo?: string;
  reactions?: Record<string, string[]>;
}

export interface VideoItem {
  id: string;
  url: string;
  title: string;
  thumbnail: string;
  duration?: number;
  addedBy: string;
  addedAt: number;
  source: 'youtube' | 'vimeo' | 'twitch' | 'mp4' | 'hls' | 'screen';
}

export interface Room {
  id: string;
  name: string;
  description: string;
  isPublic: boolean;
  password?: string;
  theme: string;
  banner: string;
  avatar: string;
  hostId: string;
  createdAt: number;
  maxUsers: number;
  tags: string[];
  viewerCount: number;
  currentVideo?: VideoItem;
  isPlaying: boolean;
  currentTime: number;
  playbackRate: number;
  volume: number;
}

export interface PlayerState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  playbackRate: number;
  isBuffering: boolean;
  isFullscreen: boolean;
}

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
}

export interface FloatingReaction {
  id: string;
  emoji: string;
  x: number;
  userId: string;
  userName: string;
}

interface AppState {
  // Current user
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  
  // Current room
  currentRoom: Room | null;
  setCurrentRoom: (room: Room | null) => void;
  
  // Room users
  roomUsers: User[];
  setRoomUsers: (users: User[]) => void;
  addRoomUser: (user: User) => void;
  removeRoomUser: (userId: string) => void;
  updateRoomUser: (userId: string, updates: Partial<User>) => void;
  
  // Chat
  messages: ChatMessage[];
  addMessage: (message: ChatMessage) => void;
  clearMessages: () => void;
  
  // Video queue
  videoQueue: VideoItem[];
  setVideoQueue: (queue: VideoItem[]) => void;
  addToQueue: (video: VideoItem) => void;
  removeFromQueue: (videoId: string) => void;
  currentVideoIndex: number;
  setCurrentVideoIndex: (index: number) => void;
  
  // Player state
  playerState: PlayerState;
  updatePlayerState: (updates: Partial<PlayerState>) => void;
  
  // UI State
  isChatOpen: boolean;
  toggleChat: () => void;
  isQueueOpen: boolean;
  toggleQueue: () => void;
  isVoiceOpen: boolean;
  toggleVoice: () => void;
  isParticipantsOpen: boolean;
  toggleParticipants: () => void;
  isSettingsOpen: boolean;
  toggleSettings: () => void;
  isShareModalOpen: boolean;
  toggleShareModal: () => void;
  isAddVideoModalOpen: boolean;
  toggleAddVideoModal: () => void;
  
  // Notifications
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  
  // Floating reactions
  floatingReactions: FloatingReaction[];
  addFloatingReaction: (reaction: Omit<FloatingReaction, 'id'>) => void;
  removeFloatingReaction: (id: string) => void;
  
  // Typing users
  typingUsers: string[];
  addTypingUser: (userId: string) => void;
  removeTypingUser: (userId: string) => void;
  
  // Connection state
  isConnected: boolean;
  setIsConnected: (connected: boolean) => void;
  
  // Peer connections (WebRTC)
  peerStreams: Record<string, MediaStream>;
  addPeerStream: (peerId: string, stream: MediaStream) => void;
  removePeerStream: (peerId: string) => void;
  localStream: MediaStream | null;
  setLocalStream: (stream: MediaStream | null) => void;
  screenStream: MediaStream | null;
  setScreenStream: (stream: MediaStream | null) => void;
  
  // App view
  currentView: 'landing' | 'lobby' | 'room' | 'admin';
  setCurrentView: (view: 'landing' | 'lobby' | 'room' | 'admin') => void;
  
  // Theme
  accentColor: string;
  setAccentColor: (color: string) => void;
  
  // Public rooms list
  publicRooms: Room[];
  setPublicRooms: (rooms: Room[]) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      setCurrentUser: (user) => set({ currentUser: user }),

      currentRoom: null,
      setCurrentRoom: (room) => set({ currentRoom: room }),

      roomUsers: [],
      setRoomUsers: (users) => set({ roomUsers: users }),
      addRoomUser: (user) => set((state) => ({
        roomUsers: [...state.roomUsers.filter(u => u.id !== user.id), user]
      })),
      removeRoomUser: (userId) => set((state) => ({
        roomUsers: state.roomUsers.filter(u => u.id !== userId)
      })),
      updateRoomUser: (userId, updates) => set((state) => ({
        roomUsers: state.roomUsers.map(u => u.id === userId ? { ...u, ...updates } : u)
      })),

      messages: [],
      addMessage: (message) => set((state) => ({
        messages: [...state.messages.slice(-200), message]
      })),
      clearMessages: () => set({ messages: [] }),

      videoQueue: [],
      setVideoQueue: (queue) => set({ videoQueue: queue }),
      addToQueue: (video) => set((state) => ({
        videoQueue: [...state.videoQueue, video]
      })),
      removeFromQueue: (videoId) => set((state) => ({
        videoQueue: state.videoQueue.filter(v => v.id !== videoId)
      })),
      currentVideoIndex: 0,
      setCurrentVideoIndex: (index) => set({ currentVideoIndex: index }),

      playerState: {
        isPlaying: false,
        currentTime: 0,
        duration: 0,
        volume: 0.8,
        isMuted: false,
        playbackRate: 1,
        isBuffering: false,
        isFullscreen: false,
      },
      updatePlayerState: (updates) => set((state) => ({
        playerState: { ...state.playerState, ...updates }
      })),

      isChatOpen: true,
      toggleChat: () => set((state) => ({ isChatOpen: !state.isChatOpen })),
      isQueueOpen: false,
      toggleQueue: () => set((state) => ({ isQueueOpen: !state.isQueueOpen })),
      isVoiceOpen: false,
      toggleVoice: () => set((state) => ({ isVoiceOpen: !state.isVoiceOpen })),
      isParticipantsOpen: false,
      toggleParticipants: () => set((state) => ({ isParticipantsOpen: !state.isParticipantsOpen })),
      isSettingsOpen: false,
      toggleSettings: () => set((state) => ({ isSettingsOpen: !state.isSettingsOpen })),
      isShareModalOpen: false,
      toggleShareModal: () => set((state) => ({ isShareModalOpen: !state.isShareModalOpen })),
      isAddVideoModalOpen: false,
      toggleAddVideoModal: () => set((state) => ({ isAddVideoModalOpen: !state.isAddVideoModalOpen })),

      notifications: [],
      addNotification: (notification) => {
        const id = Math.random().toString(36).substr(2, 9);
        set((state) => ({
          notifications: [...state.notifications, {
            ...notification,
            id,
            timestamp: Date.now(),
            read: false,
          }]
        }));
      },
      markNotificationRead: (id) => set((state) => ({
        notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n)
      })),
      clearNotifications: () => set({ notifications: [] }),

      floatingReactions: [],
      addFloatingReaction: (reaction) => {
        const id = Math.random().toString(36).substr(2, 9);
        set((state) => ({
          floatingReactions: [...state.floatingReactions, { ...reaction, id }]
        }));
        setTimeout(() => {
          get().removeFloatingReaction(id);
        }, 3500);
      },
      removeFloatingReaction: (id) => set((state) => ({
        floatingReactions: state.floatingReactions.filter(r => r.id !== id)
      })),

      typingUsers: [],
      addTypingUser: (userId) => set((state) => ({
        typingUsers: [...new Set([...state.typingUsers, userId])]
      })),
      removeTypingUser: (userId) => set((state) => ({
        typingUsers: state.typingUsers.filter(u => u !== userId)
      })),

      isConnected: false,
      setIsConnected: (connected) => set({ isConnected: connected }),

      peerStreams: {},
      addPeerStream: (peerId, stream) => set((state) => ({
        peerStreams: { ...state.peerStreams, [peerId]: stream }
      })),
      removePeerStream: (peerId) => set((state) => {
        const { [peerId]: _, ...rest } = state.peerStreams;
        return { peerStreams: rest };
      }),
      localStream: null,
      setLocalStream: (stream) => set({ localStream: stream }),
      screenStream: null,
      setScreenStream: (stream) => set({ screenStream: stream }),

      currentView: 'landing',
      setCurrentView: (view) => set({ currentView: view }),

      accentColor: '#7c3aed',
      setAccentColor: (color) => set({ accentColor: color }),

      publicRooms: [],
      setPublicRooms: (rooms) => set({ publicRooms: rooms }),
    }),
    {
      name: 'abadi-tv-storage',
      partialize: (state) => ({
        currentUser: state.currentUser,
        accentColor: state.accentColor,
      }),
    }
  )
);
