import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { v4 as uuidv4 } from 'uuid';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const generateId = () => uuidv4();

export const generateRoomId = () => {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

export const formatTime = (seconds: number): string => {
  if (!seconds || isNaN(seconds)) return '0:00';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m}:${s.toString().padStart(2, '0')}`;
};

export const formatTimeAgo = (timestamp: number): string => {
  const now = Date.now();
  const diff = now - timestamp;
  
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return `${Math.floor(diff / 86400000)}d ago`;
};

export const formatChatTime = (timestamp: number): string => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export const detectVideoSource = (url: string): 'youtube' | 'vimeo' | 'twitch' | 'mp4' | 'hls' | 'screen' => {
  if (url.includes('youtube.com') || url.includes('youtu.be')) return 'youtube';
  if (url.includes('vimeo.com')) return 'vimeo';
  if (url.includes('twitch.tv')) return 'twitch';
  if (url.includes('.m3u8')) return 'hls';
  if (url.includes('.mp4') || url.includes('.webm') || url.includes('.ogg')) return 'mp4';
  return 'mp4';
};

export const extractYouTubeId = (url: string): string | null => {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/shorts\/([^&\n?#]+)/,
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
};

export const getYouTubeThumbnail = (url: string): string => {
  const id = extractYouTubeId(url);
  if (id) return `https://img.youtube.com/vi/${id}/mqdefault.jpg`;
  return '';
};

export const getVideoTitle = async (url: string): Promise<string> => {
  const id = extractYouTubeId(url);
  if (id) {
    try {
      const response = await fetch(`https://noembed.com/embed?url=${encodeURIComponent(url)}`);
      const data = await response.json();
      return data.title || 'Unknown Video';
    } catch {
      return 'YouTube Video';
    }
  }
  
  // Extract filename from URL
  const parts = url.split('/');
  const filename = parts[parts.length - 1].split('?')[0];
  return decodeURIComponent(filename) || 'Video';
};

export const generateUserColor = (userId: string): string => {
  const colors = [
    '#7c3aed', '#3b82f6', '#06b6d4', '#10b981', '#f59e0b',
    '#ec4899', '#ef4444', '#8b5cf6', '#14b8a6', '#f97316',
  ];
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

export const generateAvatarInitials = (name: string): string => {
  const parts = name.trim().split(' ');
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
};

export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback
    const el = document.createElement('textarea');
    el.value = text;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    return true;
  }
};

export const getRoomUrl = (roomId: string): string => {
  return `${window.location.origin}/#/room/${roomId}`;
};

export const randomChoice = <T>(arr: T[]): T => {
  return arr[Math.floor(Math.random() * arr.length)];
};

export const debounce = <T extends (...args: unknown[]) => unknown>(fn: T, ms: number) => {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
};

export const EMOJI_REACTIONS = ['❤️', '😂', '😮', '😢', '🔥', '👏', '🚀', '💀'];

export const ROOM_THEMES = [
  { id: 'purple', label: 'Purple Night', color: '#7c3aed', gradient: 'from-purple-900 to-indigo-900' },
  { id: 'cyan', label: 'Cyber Cyan', color: '#06b6d4', gradient: 'from-cyan-900 to-teal-900' },
  { id: 'pink', label: 'Neon Pink', color: '#ec4899', gradient: 'from-pink-900 to-rose-900' },
  { id: 'blue', label: 'Ocean Blue', color: '#3b82f6', gradient: 'from-blue-900 to-indigo-900' },
  { id: 'green', label: 'Matrix Green', color: '#10b981', gradient: 'from-emerald-900 to-green-900' },
  { id: 'gold', label: 'Royal Gold', color: '#f59e0b', gradient: 'from-amber-900 to-yellow-900' },
];

export const USER_COLORS = [
  '#7c3aed', '#3b82f6', '#06b6d4', '#10b981',
  '#f59e0b', '#ec4899', '#ef4444', '#8b5cf6',
];

export const SAMPLE_VIDEOS = [
  {
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    title: 'Rick Astley - Never Gonna Give You Up',
    thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg',
    source: 'youtube' as const,
  },
  {
    url: 'https://www.youtube.com/watch?v=9bZkp7q19f0',
    title: 'PSY - GANGNAM STYLE',
    thumbnail: 'https://img.youtube.com/vi/9bZkp7q19f0/mqdefault.jpg',
    source: 'youtube' as const,
  },
  {
    url: 'https://www.youtube.com/watch?v=kJQP7kiw5Fk',
    title: 'Luis Fonsi - Despacito',
    thumbnail: 'https://img.youtube.com/vi/kJQP7kiw5Fk/mqdefault.jpg',
    source: 'youtube' as const,
  },
  {
    url: 'https://www.youtube.com/watch?v=JGwWNGJdvx8',
    title: 'Ed Sheeran - Shape of You',
    thumbnail: 'https://img.youtube.com/vi/JGwWNGJdvx8/mqdefault.jpg',
    source: 'youtube' as const,
  },
];
