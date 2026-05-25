import { io, Socket } from 'socket.io-client';

// For demo purposes, we use a mock socket that simulates real-time behavior
// In production, replace SOCKET_URL with your actual backend URL
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const SOCKET_URL = (import.meta as any).env?.VITE_SOCKET_URL || 'https://abadi-tv-backend.railway.app';

let socket: Socket | null = null;

export const getSocket = (): Socket => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      autoConnect: false,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
      timeout: 10000,
    });
  }
  return socket;
};

export const connectSocket = (userId: string, userName: string): Socket => {
  const s = getSocket();
  if (!s.connected) {
    s.auth = { userId, userName };
    s.connect();
  }
  return s;
};

export const disconnectSocket = () => {
  if (socket?.connected) {
    socket.disconnect();
  }
};

// Socket event names
export const SOCKET_EVENTS = {
  // Room events
  JOIN_ROOM: 'join_room',
  LEAVE_ROOM: 'leave_room',
  ROOM_JOINED: 'room_joined',
  ROOM_LEFT: 'room_left',
  ROOM_USERS: 'room_users',
  USER_JOINED: 'user_joined',
  USER_LEFT: 'user_left',
  ROOM_STATE: 'room_state',
  CREATE_ROOM: 'create_room',
  GET_ROOMS: 'get_rooms',
  ROOMS_LIST: 'rooms_list',
  
  // Player sync events
  PLAYER_PLAY: 'player_play',
  PLAYER_PAUSE: 'player_pause',
  PLAYER_SEEK: 'player_seek',
  PLAYER_SPEED: 'player_speed',
  PLAYER_SYNC: 'player_sync',
  REQUEST_SYNC: 'request_sync',
  
  // Chat events
  CHAT_MESSAGE: 'chat_message',
  CHAT_TYPING: 'chat_typing',
  CHAT_STOP_TYPING: 'chat_stop_typing',
  
  // Reaction events
  SEND_REACTION: 'send_reaction',
  REACTION_RECEIVED: 'reaction_received',
  
  // Queue events
  ADD_TO_QUEUE: 'add_to_queue',
  REMOVE_FROM_QUEUE: 'remove_from_queue',
  QUEUE_UPDATED: 'queue_updated',
  NEXT_VIDEO: 'next_video',
  
  // WebRTC signaling
  WEBRTC_OFFER: 'webrtc_offer',
  WEBRTC_ANSWER: 'webrtc_answer',
  WEBRTC_ICE: 'webrtc_ice',
  WEBRTC_PEER_LEFT: 'webrtc_peer_left',
  
  // User events
  USER_UPDATE: 'user_update',
  USER_MUTE: 'user_mute',
  USER_CAMERA: 'user_camera',
  USER_SCREEN: 'user_screen',
  
  // Room moderation
  KICK_USER: 'kick_user',
  BAN_USER: 'ban_user',
  USER_KICKED: 'user_kicked',
  
  // Connection
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  CONNECT_ERROR: 'connect_error',
  ERROR: 'error',
};

export default getSocket;
