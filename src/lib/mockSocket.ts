// Mock Socket implementation for standalone demo
// Simulates real-time behavior without a backend server
// In production, replace with actual Socket.io connection

type EventHandler = (...args: unknown[]) => void;

class MockSocket {
  private handlers: Map<string, EventHandler[]> = new Map();
  private roomId: string | null = null;
  private userId: string | null = null;
  private userName: string | null = null;
  public connected = false;
  public id: string = Math.random().toString(36).substr(2, 9);

  // Simulated other users in room
  private simulatedUsers = [
    { id: 'bot-1', name: 'Sarah Chen', avatar: '', color: '#06b6d4', role: 'viewer' },
    { id: 'bot-2', name: 'Ahmed Hassan', avatar: '', color: '#f59e0b', role: 'viewer' },
    { id: 'bot-3', name: 'Luna Park', avatar: '', color: '#ec4899', role: 'viewer' },
  ];

  private simulatedMessages = [
    { userId: 'bot-1', text: 'Hey everyone! 👋' },
    { userId: 'bot-2', text: 'Great choice of video!' },
    { userId: 'bot-3', text: '🔥🔥🔥 This is awesome!' },
    { userId: 'bot-1', text: 'Anyone else getting buffering?' },
    { userId: 'bot-2', text: 'Nope, crystal clear on my end 🎬' },
    { userId: 'bot-3', text: 'Love this platform! So much better than W2G' },
    { userId: 'bot-1', text: 'عبادي TV is the best! 🚀' },
    { userId: 'bot-2', text: 'Can we watch another one after this?' },
  ];

  on(event: string, handler: EventHandler) {
    if (!this.handlers.has(event)) {
      this.handlers.set(event, []);
    }
    this.handlers.get(event)!.push(handler);
    return this;
  }

  off(event: string, handler?: EventHandler) {
    if (handler) {
      const handlers = this.handlers.get(event) || [];
      this.handlers.set(event, handlers.filter(h => h !== handler));
    } else {
      this.handlers.delete(event);
    }
    return this;
  }

  emit(event: string, ...args: unknown[]) {
    this.handleOutgoing(event, ...args);
    return this;
  }

  private trigger(event: string, ...args: unknown[]) {
    const handlers = this.handlers.get(event) || [];
    handlers.forEach(h => h(...args));
  }

  connect() {
    this.connected = true;
    setTimeout(() => {
      this.trigger('connect');
    }, 300);
  }

  disconnect() {
    this.connected = false;
    this.trigger('disconnect');
  }

  private handleOutgoing(event: string, ...args: unknown[]) {
    const data = args[0] as Record<string, unknown>;
    
    switch(event) {
      case 'join_room': {
        const { roomId, userId, userName } = data as { roomId: string; userId: string; userName: string };
        this.roomId = roomId;
        this.userId = userId;
        this.userName = userName;
        
        setTimeout(() => {
          // Emit room_joined
          this.trigger('room_joined', {
            roomId,
            room: this.getMockRoom(roomId),
          });

          // Emit existing users
          const users = this.simulatedUsers.map(u => ({
            ...u,
            isMuted: false,
            isCameraOn: false,
            isScreenSharing: false,
            isOnline: true,
            joinedAt: Date.now() - Math.random() * 300000,
            avatar: '',
          }));
          
          this.trigger('room_users', users);

          // Simulate users joining one by one
          this.simulatedUsers.forEach((user, i) => {
            setTimeout(() => {
              this.trigger('user_joined', {
                ...user,
                isMuted: false,
                isCameraOn: false,
                isScreenSharing: false,
                isOnline: true,
                joinedAt: Date.now(),
                avatar: '',
              });
            }, (i + 1) * 1500);
          });

          // Start sending simulated messages
          this.startSimulatedChat();
          
        }, 500);
        break;
      }
      
      case 'leave_room': {
        this.roomId = null;
        this.trigger('room_left', { roomId: this.roomId });
        break;
      }

      case 'get_rooms': {
        setTimeout(() => {
          this.trigger('rooms_list', this.getMockRooms());
        }, 200);
        break;
      }

      case 'create_room': {
        const roomData = data as Record<string, unknown>;
        const newRoom = {
          ...roomData,
          id: roomData.id || Math.random().toString(36).substr(2, 9),
          createdAt: Date.now(),
          viewerCount: 1,
          isPlaying: false,
          currentTime: 0,
          playbackRate: 1,
          volume: 0.8,
        };
        setTimeout(() => {
          this.trigger('room_created', newRoom);
        }, 300);
        break;
      }

      case 'player_play': {
        // Broadcast to others (simulated)
        this.broadcastPlayerEvent('player_play', data);
        break;
      }

      case 'player_pause': {
        this.broadcastPlayerEvent('player_pause', data);
        break;
      }

      case 'player_seek': {
        this.broadcastPlayerEvent('player_seek', data);
        break;
      }

      case 'player_speed': {
        this.broadcastPlayerEvent('player_speed', data);
        break;
      }

      case 'request_sync': {
        setTimeout(() => {
          this.trigger('player_sync', {
            isPlaying: false,
            currentTime: 0,
            playbackRate: 1,
          });
        }, 100);
        break;
      }

      case 'chat_message': {
        // Echo back the message (already added locally)
        break;
      }

      case 'chat_typing': {
        // Simulate someone else typing back
        if (Math.random() > 0.7) {
          const randomUser = this.simulatedUsers[Math.floor(Math.random() * this.simulatedUsers.length)];
          setTimeout(() => {
            this.trigger('chat_typing', { userId: randomUser.id, userName: randomUser.name });
          }, 500);
          setTimeout(() => {
            this.trigger('chat_stop_typing', { userId: randomUser.id });
          }, 2500);
        }
        break;
      }

      case 'send_reaction': {
        const { emoji } = data as { emoji: string };
        // Simulate others reacting
        setTimeout(() => {
          const randomUser = this.simulatedUsers[Math.floor(Math.random() * this.simulatedUsers.length)];
          this.trigger('reaction_received', {
            userId: randomUser.id,
            userName: randomUser.name,
            emoji,
            x: Math.random() * 0.8 + 0.1,
          });
        }, 200);
        break;
      }

      case 'add_to_queue': {
        const video = data as Record<string, unknown>;
        setTimeout(() => {
          this.trigger('queue_updated', { action: 'add', video });
        }, 100);
        break;
      }

      case 'webrtc_offer':
      case 'webrtc_answer':
      case 'webrtc_ice': {
        // In production these would be forwarded to peers
        break;
      }

      default:
        break;
    }
  }

  private broadcastPlayerEvent(event: string, data: unknown) {
    // In a real app this syncs to all room members
    // For demo, we just confirm the action
    setTimeout(() => {
      this.trigger(event, data);
    }, 50);
  }

  private getMockRoom(roomId: string) {
    return {
      id: roomId,
      name: 'Movie Night 🎬',
      description: 'Chill watching session',
      isPublic: true,
      hostId: this.userId,
      createdAt: Date.now(),
      viewerCount: 4,
      isPlaying: false,
      currentTime: 0,
      playbackRate: 1,
      volume: 0.8,
      theme: 'purple',
      banner: '',
      avatar: '',
      maxUsers: 20,
      tags: ['movies', 'chill'],
      currentVideo: null,
    };
  }

  private getMockRooms() {
    return [
      {
        id: 'room-1',
        name: 'Movie Night 🎬',
        description: 'Watching great films together',
        isPublic: true,
        hostId: 'user-1',
        createdAt: Date.now() - 3600000,
        viewerCount: 12,
        isPlaying: true,
        currentTime: 1800,
        playbackRate: 1,
        volume: 0.8,
        theme: 'purple',
        banner: '',
        avatar: '',
        maxUsers: 20,
        tags: ['movies', 'cinema'],
        currentVideo: {
          id: 'v1',
          url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          title: 'Rick Astley - Never Gonna Give You Up',
          thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg',
          addedBy: 'user-1',
          addedAt: Date.now() - 3600000,
          source: 'youtube',
        },
      },
      {
        id: 'room-2',
        name: 'Gaming Stream 🎮',
        description: 'Watching pro gaming highlights',
        isPublic: true,
        hostId: 'user-2',
        createdAt: Date.now() - 7200000,
        viewerCount: 8,
        isPlaying: true,
        currentTime: 900,
        playbackRate: 1,
        volume: 0.8,
        theme: 'cyan',
        banner: '',
        avatar: '',
        maxUsers: 20,
        tags: ['gaming', 'esports'],
        currentVideo: null,
      },
      {
        id: 'room-3',
        name: 'Chill Vibes 🌊',
        description: 'Relaxing music and videos',
        isPublic: true,
        hostId: 'user-3',
        createdAt: Date.now() - 1800000,
        viewerCount: 5,
        isPlaying: false,
        currentTime: 0,
        playbackRate: 1,
        volume: 0.8,
        theme: 'pink',
        banner: '',
        avatar: '',
        maxUsers: 10,
        tags: ['music', 'chill', 'lofi'],
        currentVideo: null,
      },
      {
        id: 'room-4',
        name: 'Arabic Series 📺',
        description: 'مسلسلات عربية رائعة',
        isPublic: true,
        hostId: 'user-4',
        createdAt: Date.now() - 900000,
        viewerCount: 15,
        isPlaying: true,
        currentTime: 2700,
        playbackRate: 1,
        volume: 0.8,
        theme: 'gold',
        banner: '',
        avatar: '',
        maxUsers: 30,
        tags: ['arabic', 'series', 'drama'],
        currentVideo: null,
      },
      {
        id: 'room-5',
        name: 'Tech Talks 💻',
        description: 'Programming & tech content',
        isPublic: true,
        hostId: 'user-5',
        createdAt: Date.now() - 5400000,
        viewerCount: 3,
        isPlaying: false,
        currentTime: 0,
        playbackRate: 1,
        volume: 0.8,
        theme: 'blue',
        banner: '',
        avatar: '',
        maxUsers: 15,
        tags: ['tech', 'programming', 'tutorials'],
        currentVideo: null,
      },
      {
        id: 'room-6',
        name: 'Anime Night 🌸',
        description: 'Best anime episodes together',
        isPublic: true,
        hostId: 'user-6',
        createdAt: Date.now() - 2700000,
        viewerCount: 22,
        isPlaying: true,
        currentTime: 600,
        playbackRate: 1,
        volume: 0.8,
        theme: 'pink',
        banner: '',
        avatar: '',
        maxUsers: 50,
        tags: ['anime', 'japanese', 'otaku'],
        currentVideo: null,
      },
    ];
  }

  private chatTimeout: ReturnType<typeof setTimeout> | null = null;
  
  private startSimulatedChat() {
    const sendRandomMessage = () => {
      if (!this.roomId) return;
      
      const randomMsg = this.simulatedMessages[Math.floor(Math.random() * this.simulatedMessages.length)];
      const user = this.simulatedUsers.find(u => u.id === randomMsg.userId)!;
      
      // Show typing indicator
      this.trigger('chat_typing', { userId: randomMsg.userId, userName: user.name });
      
      setTimeout(() => {
        this.trigger('chat_stop_typing', { userId: randomMsg.userId });
        this.trigger('chat_message', {
          id: Math.random().toString(36).substr(2, 9),
          userId: randomMsg.userId,
          userName: user.name,
          userAvatar: '',
          userColor: user.color,
          content: randomMsg.text,
          type: 'text',
          timestamp: Date.now(),
        });
        
        // Schedule next message
        const delay = 8000 + Math.random() * 12000;
        this.chatTimeout = setTimeout(sendRandomMessage, delay);
      }, 1500);
    };

    // Start after initial delay
    this.chatTimeout = setTimeout(sendRandomMessage, 3000);
  }

  removeAllListeners(event?: string) {
    if (event) {
      this.handlers.delete(event);
    } else {
      this.handlers.clear();
    }
    return this;
  }

  get auth(): Record<string, string> {
    return {};
  }

  set auth(value: Record<string, string>) {
    this.userId = value.userId;
    this.userName = value.userName;
  }
}

// Singleton mock socket
let mockSocket: MockSocket | null = null;

export const getMockSocket = (): MockSocket => {
  if (!mockSocket) {
    mockSocket = new MockSocket();
  }
  return mockSocket;
};

export const SOCKET_EVENTS = {
  JOIN_ROOM: 'join_room',
  LEAVE_ROOM: 'leave_room',
  ROOM_JOINED: 'room_joined',
  ROOM_LEFT: 'room_left',
  ROOM_USERS: 'room_users',
  USER_JOINED: 'user_joined',
  USER_LEFT: 'user_left',
  ROOM_STATE: 'room_state',
  CREATE_ROOM: 'create_room',
  ROOM_CREATED: 'room_created',
  GET_ROOMS: 'get_rooms',
  ROOMS_LIST: 'rooms_list',
  
  PLAYER_PLAY: 'player_play',
  PLAYER_PAUSE: 'player_pause',
  PLAYER_SEEK: 'player_seek',
  PLAYER_SPEED: 'player_speed',
  PLAYER_SYNC: 'player_sync',
  REQUEST_SYNC: 'request_sync',
  
  CHAT_MESSAGE: 'chat_message',
  CHAT_TYPING: 'chat_typing',
  CHAT_STOP_TYPING: 'chat_stop_typing',
  
  SEND_REACTION: 'send_reaction',
  REACTION_RECEIVED: 'reaction_received',
  
  ADD_TO_QUEUE: 'add_to_queue',
  REMOVE_FROM_QUEUE: 'remove_from_queue',
  QUEUE_UPDATED: 'queue_updated',
  NEXT_VIDEO: 'next_video',
  
  WEBRTC_OFFER: 'webrtc_offer',
  WEBRTC_ANSWER: 'webrtc_answer',
  WEBRTC_ICE: 'webrtc_ice',
  WEBRTC_PEER_LEFT: 'webrtc_peer_left',
  
  USER_UPDATE: 'user_update',
  USER_MUTE: 'user_mute',
  USER_CAMERA: 'user_camera',
  USER_SCREEN: 'user_screen',
  
  KICK_USER: 'kick_user',
  BAN_USER: 'ban_user',
  USER_KICKED: 'user_kicked',
  
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  CONNECT_ERROR: 'connect_error',
  ERROR: 'error',
};

export type { MockSocket };
