import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Link, Plus, Video, Search, Film,
  ArrowRight, Loader2, Upload, CheckCircle
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { getMockSocket, SOCKET_EVENTS } from '@/lib/mockSocket';
import {
  generateId, detectVideoSource, getYouTubeThumbnail,
  getVideoTitle, SAMPLE_VIDEOS
} from '@/lib/utils';
import type { VideoItem } from '@/store/useAppStore';

export const AddVideoModal = () => {
  const { currentUser, currentRoom, addToQueue, isAddVideoModalOpen, toggleAddVideoModal, addNotification } = useAppStore();
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [added, setAdded] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAdd = useCallback(async (inputUrl?: string) => {
    const targetUrl = inputUrl || url;
    if (!targetUrl.trim() || !currentUser) return;

    setIsLoading(true);
    try {
      const source = detectVideoSource(targetUrl);
      const thumbnail = getYouTubeThumbnail(targetUrl);
      const title = await getVideoTitle(targetUrl).catch(() => 'Video');

      const video: VideoItem = {
        id: generateId(),
        url: targetUrl.trim(),
        title: title || 'Video',
        thumbnail,
        addedBy: currentUser.name,
        addedAt: Date.now(),
        source,
      };

      const socket = getMockSocket();
      addToQueue(video);
      socket.emit(SOCKET_EVENTS.ADD_TO_QUEUE, { roomId: currentRoom?.id, video });

      setAdded(true);
      addNotification({ type: 'success', title: 'Video Added', message: `"${video.title}" added to queue` });

      setTimeout(() => {
        setAdded(false);
        setUrl('');
        toggleAddVideoModal();
      }, 1500);
    } catch {
      addNotification({ type: 'error', title: 'Error', message: 'Could not process this URL.' });
    } finally {
      setIsLoading(false);
    }
  }, [url, currentUser, currentRoom?.id]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const droppedUrl = e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain');
    if (droppedUrl) {
      setUrl(droppedUrl);
    }
  };

  const addSampleVideo = (sample: typeof SAMPLE_VIDEOS[0]) => {
    handleAdd(sample.url);
  };

  return (
    <AnimatePresence>
      {isAddVideoModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(20px)' }}
          onClick={(e) => e.target === e.currentTarget && toggleAddVideoModal()}
        >
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="w-full sm:max-w-xl rounded-t-3xl sm:rounded-2xl border border-white/10 overflow-hidden"
            style={{ background: 'rgba(13, 13, 23, 0.99)', backdropFilter: 'blur(40px)' }}
          >
            {/* Handle bar (mobile) */}
            <div className="sm:hidden flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-white/20" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
                  <Video className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Add Video</h2>
                  <p className="text-xs text-gray-400">Paste URL or pick a video</p>
                </div>
              </div>
              <button onClick={toggleAddVideoModal} className="p-2 rounded-xl hover:bg-white/10 text-gray-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* URL Input */}
              <div>
                <label className="text-sm font-medium text-gray-300 block mb-2">Video URL</label>
                <div
                  className={`relative rounded-xl border-2 transition-all ${
                    isDragOver ? 'border-purple-500 bg-purple-500/10' : 'border-white/10'
                  }`}
                  onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={handleDrop}
                >
                  <div className="flex items-center">
                    <div className="pl-4">
                      <Link className="w-4 h-4 text-gray-500" />
                    </div>
                    <input
                      className="flex-1 bg-transparent px-3 py-3 text-sm text-white placeholder-gray-600 outline-none"
                      placeholder="https://youtube.com/watch?v=..."
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                      autoFocus
                    />
                    <button
                      onClick={() => handleAdd()}
                      disabled={!url.trim() || isLoading}
                      className={`m-1.5 px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all ${
                        added
                          ? 'bg-green-600 text-white'
                          : 'btn-primary disabled:opacity-40 disabled:cursor-not-allowed'
                      }`}
                    >
                      {isLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : added ? (
                        <CheckCircle className="w-4 h-4" />
                      ) : (
                        <Plus className="w-4 h-4" />
                      )}
                      {added ? 'Added!' : isLoading ? 'Adding...' : 'Add'}
                    </button>
                  </div>
                  {isDragOver && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none rounded-xl border-2 border-purple-500">
                      <p className="text-sm text-purple-300 font-medium">Drop URL here</p>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 mt-2">
                  {['YouTube', 'Vimeo', 'MP4', 'HLS', 'Twitch'].map(s => (
                    <span key={s} className="text-xs text-gray-600 bg-white/5 px-2 py-0.5 rounded-full">{s}</span>
                  ))}
                </div>
              </div>

              {/* Divider */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-white/8" />
                <span className="text-xs text-gray-600">Quick picks</span>
                <div className="flex-1 h-px bg-white/8" />
              </div>

              {/* Sample videos */}
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {SAMPLE_VIDEOS.map(sample => (
                  <motion.button
                    key={sample.url}
                    whileHover={{ x: 4 }}
                    onClick={() => addSampleVideo(sample)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors text-left border border-transparent hover:border-white/10 group"
                  >
                    <div className="relative w-14 h-10 rounded-lg overflow-hidden bg-black flex-shrink-0">
                      <img src={sample.thumbnail} alt={sample.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white font-medium truncate group-hover:text-purple-300 transition-colors">
                        {sample.title}
                      </p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-xs text-red-400">▶ YouTube</span>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-600 group-hover:text-purple-400 transition-colors flex-shrink-0" />
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
