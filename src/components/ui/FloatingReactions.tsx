import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';

export const FloatingReactions = () => {
  const { floatingReactions } = useAppStore();

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-40">
      <AnimatePresence>
        {floatingReactions.map((reaction) => (
          <motion.div
            key={reaction.id}
            initial={{ 
              opacity: 1, 
              scale: 0.5,
              x: `${reaction.x * 100}%`,
              y: '80%',
            }}
            animate={{ 
              opacity: 0, 
              scale: 1.5,
              y: '-10%',
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 3, ease: 'easeOut' }}
            className="absolute flex flex-col items-center gap-1"
          >
            <div className="text-3xl filter drop-shadow-lg">{reaction.emoji}</div>
            <div className="text-xs text-white bg-black/50 backdrop-blur px-2 py-0.5 rounded-full whitespace-nowrap">
              {reaction.userName}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
