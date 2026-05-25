import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ListVideo, Plus, Trash2, Play,
  Link, Film, X, Video
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { getMockSocket, SOCKET_EVENTS } from '@/lib/mockSocket';
import {
  generateId, detectVideoSource, getYouTubeThumbnail, getVideoTitle,
  formatTime, SAMPLE_VIDEOS
} from '@/lib/utils';
import type { VideoItem } from '@/store/useAppStore';

interface AddVideoModalProps {
  onClose: () => void;
  onAdd: (video: VideoItem) => void;
}

const AddVideoModal = ({ onClose, onAdd }: AddVideoModalProps) => {
  const { currentUser } = useAppStore();
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleAdd = async () => {
    if (!url.trim() || !currentUser) return;
    setIsLoading(true);

    try {
      const source = detectVideoSource(url);
      const thumbnail = getYouTubeThumbnail(url);
      const title = await getVideoTitle(url);

      const video: VideoItem = {
        id: generateId(),
        url: url.trim(),
        title,
        thumbnail,
        addedBy: currentUser.name,
        addedAt: Date.now(),
        source,
      };

      onAdd(video);
      setUrl('');
      onClose();
    } catch {
      // fallback
      const source = detectVideoSource(url);
      const video: VideoItem = {
        id: generateId(),
        url: url.trim(),
        title: 'Video',
        thumbnail: getYouTubeThumbnail(url),
        addedBy: currentUser?.name || 'Unknown',
        addedAt: Date.now(),
        source,
      };
      onAdd(video);
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  const addSample = (sample: typeof SAMPLE_VIDEOS[0]) => {
    if (!currentUser) return;
    const video: VideoItem = {
      id: generateId(),
      url: sample.url,
      title: sample.title,
      thumbnail: sample.thumbnail,
      addedBy: currentUser.name,
      addedAt: Date.now(),
      source: sample.source,
    };
    onAdd(video);
    onClose();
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
        className="rounded-2xl p-6 w-full max-w-lg border border-white/10"
        style={{ background: 'rgba(13, 13, 23, 0.98)', backdropFilter: 'blur(40px)' }}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-white">Add Video</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {/* URL Input */}
          <div>
            <label className="text-sm font-medium text-gray-300 block mb-2">Video URL</label>
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Link className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  className="input-glass pl-10"
                  placeholder="YouTube, Vimeo, MP4 URL..."
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                  autoFocus
                />
              </div>
              <button
                onClick={handleAdd}
                disabled={!url.trim() || isLoading}
                className="btn-primary px-4 disabled:opacity-50"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1.5">
              Supports: YouTube, Vimeo, Twitch, MP4, HLS (.m3u8)
            </p>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-xs text-gray-500">or pick a sample</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          {/* Sample videos */}
          <div className="space-y-2">
            {SAMPLE_VIDEOS.map(sample => (
              <button
                key={sample.url}
                onClick={() => addSample(sample)}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors text-left border border-white/5 hover:border-white/15"
              >
                <img
                  src={sample.thumbnail}
                  alt={sample.title}
                  className="w-16 h-10 object-cover rounded-lg bg-black"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white font-medium truncate">{sample.title}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Video className="w-3 h-3 text-red-400" />
                    <span className="text-xs text-gray-500">YouTube</span>
                  </div>
                </div>
                <Play className="w-4 h-4 text-gray-500 flex-shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const QueueItem = ({
  video,
  index,
  isActive,
  isHost,
  onPlay,
  onRemove,
}: {
  video: VideoItem;
  index: number;
  isActive: boolean;
  isHost: boolean;
  onPlay: () => void;
  onRemove: () => void;
}) => (
  <motion.div
    layout
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, scale: 0.95 }}
    className={`flex items-center gap-3 p-3 rounded-xl transition-all group ${
      isActive
        ? 'bg-purple-600/20 border border-purple-500/40'
        : 'hover:bg-white/5 border border-transparent hover:border-white/10'
    }`}
  >
    {/* Thumbnail */}
    <div className="relative w-16 h-10 rounded-lg overflow-hidden bg-black flex-shrink-0">
      {video.thumbnail ? (
        <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <Film className="w-4 h-4 text-gray-600" />
        </div>
      )}
      {isActive && (
        <div className="absolute inset-0 bg-purple-600/40 flex items-center justify-center">
          <div className="flex gap-0.5 items-end h-4">
            <div className="wave-bar" />
            <div className="wave-bar" />
            <div className="wave-bar" />
            <div className="wave-bar" />
          </div>
        </div>
      )}
    </div>

    {/* Info */}
    <div className="flex-1 min-w-0">
      <p className={`text-xs font-medium truncate ${isActive ? 'text-purple-300' : 'text-white'}`}>
        {video.title}
      </p>
      <p className="text-xs text-gray-500 mt-0.5">Added by {video.addedBy}</p>
    </div>

    {/* Actions */}
    {isHost && (
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {!isActive && (
          <button
            onClick={onPlay}
            className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/10 text-gray-400 hover:text-white"
          >
            <Play className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          onClick={onRemove}
          className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-red-500/20 text-gray-400 hover:text-red-400"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    )}
  </motion.div>
);

export const QueuePanel = () => {
  const {
    videoQueue, currentVideoIndex, addToQueue, removeFromQueue,
    setCurrentVideoIndex, currentUser, currentRoom, isAddVideoModalOpen, toggleAddVideoModal
  } = useAppStore();

  const isHost = currentUser?.role === 'host';

  const handleAddVideo = (video: VideoItem) => {
    const socket = getMockSocket();
    addToQueue(video);
    socket.emit(SOCKET_EVENTS.ADD_TO_QUEUE, { roomId: currentRoom?.id, video });
  };

  const handlePlay = (index: number) => {
    setCurrentVideoIndex(index);
  };

  const handleRemove = (videoId: string) => {
    const socket = getMockSocket();
    removeFromQueue(videoId);
    socket.emit(SOCKET_EVENTS.REMOVE_FROM_QUEUE, { roomId: currentRoom?.id, videoId });
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10 flex-shrink-0">
        <ListVideo className="w-4 h-4 text-yellow-400" />
        <span className="text-sm font-semibold text-white">Queue</span>
        <span className="text-xs text-gray-500 bg-white/10 px-2 py-0.5 rounded-full">
          {videoQueue.length}
        </span>
        {isHost && (
          <button
            onClick={toggleAddVideoModal}
            className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white hover:bg-white/10 transition-colors border border-white/10"
          >
            <Plus className="w-3 h-3" />
            Add Video
          </button>
        )}
      </div>

      {/* Queue list */}
      <div className="flex-1 overflow-y-auto p-3">
        {videoQueue.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-8">
            <ListVideo className="w-10 h-10 text-gray-700 mb-3" />
            <p className="text-sm text-gray-500 mb-1">Queue is empty</p>
            <p className="text-xs text-gray-600">
              {isHost ? 'Add a video to get started' : 'Waiting for host to add videos'}
            </p>
            {isHost && (
              <button
                onClick={toggleAddVideoModal}
                className="mt-4 btn-primary text-xs px-4 py-2 flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Add First Video
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-1.5">
            <AnimatePresence>
              {videoQueue.map((video, index) => (
                <QueueItem
                  key={video.id}
                  video={video}
                  index={index}
                  isActive={index === currentVideoIndex}
                  isHost={isHost}
                  onPlay={() => handlePlay(index)}
                  onRemove={() => handleRemove(video.id)}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isAddVideoModalOpen && (
          <AddVideoModal onClose={toggleAddVideoModal} onAdd={handleAddVideo} />
        )}
      </AnimatePresence>
    </div>
  );
};
