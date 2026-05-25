import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

const iconMap = {
  success: <CheckCircle className="w-5 h-5 text-green-400" />,
  error: <AlertCircle className="w-5 h-5 text-red-400" />,
  warning: <AlertTriangle className="w-5 h-5 text-yellow-400" />,
  info: <Info className="w-5 h-5 text-blue-400" />,
};

const colorMap = {
  success: 'border-green-500/30 bg-green-500/10',
  error: 'border-red-500/30 bg-red-500/10',
  warning: 'border-yellow-500/30 bg-yellow-500/10',
  info: 'border-blue-500/30 bg-blue-500/10',
};

export const NotificationSystem = () => {
  const { notifications, markNotificationRead } = useAppStore();
  const [visibleIds, setVisibleIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    notifications.filter(n => !n.read).forEach(n => {
      setVisibleIds(prev => new Set([...prev, n.id]));
      
      // Auto-dismiss after 4 seconds
      setTimeout(() => {
        setVisibleIds(prev => {
          const next = new Set(prev);
          next.delete(n.id);
          return next;
        });
        markNotificationRead(n.id);
      }, 4000);
    });
  }, [notifications]);

  const dismiss = (id: string) => {
    setVisibleIds(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    markNotificationRead(id);
  };

  const visible = notifications.filter(n => visibleIds.has(n.id));

  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {visible.slice(-5).map((notification) => (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, x: 100, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border backdrop-blur-xl w-80 shadow-2xl ${colorMap[notification.type]}`}
            style={{
              background: 'rgba(15, 15, 26, 0.95)',
            }}
          >
            <div className="flex-shrink-0 mt-0.5">
              {iconMap[notification.type]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white">{notification.title}</p>
              <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{notification.message}</p>
            </div>
            <button
              onClick={() => dismiss(notification.id)}
              className="flex-shrink-0 p-1 rounded-lg hover:bg-white/10 transition-colors text-gray-500 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
