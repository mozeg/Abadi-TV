import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import { LandingPage } from '@/pages/LandingPage';
import { LobbyPage } from '@/pages/LobbyPage';
import { RoomPage } from '@/pages/RoomPage';
import { NotificationSystem } from '@/components/ui/NotificationSystem';
import { getMockSocket, SOCKET_EVENTS } from '@/lib/mockSocket';

const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

export default function App() {
  const { currentView, setCurrentView, currentRoom, currentUser, addNotification } = useAppStore();

  // Handle URL hash routing for room links
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      const roomMatch = hash.match(/^#\/room\/([^/]+)/);
      if (roomMatch) {
        const roomId = roomMatch[1];
        if (!currentRoom) {
          // Store the room ID for joining
          sessionStorage.setItem('pending-room-id', roomId);
          setCurrentView('landing');
          addNotification({
            type: 'info',
            title: 'Room Invite',
            message: `You've been invited to a room. Create your profile to join!`,
          });
        }
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Initialize mock socket connection
  useEffect(() => {
    const socket = getMockSocket();
    socket.connect();

    return () => {
      // Don't disconnect on view change, only when truly leaving
    };
  }, []);

  // Update page title based on current view
  useEffect(() => {
    if (currentView === 'room' && currentRoom) {
      document.title = `${currentRoom.name} | عبادي TV`;
    } else if (currentView === 'lobby') {
      document.title = 'Browse Rooms | عبادي TV';
    } else {
      document.title = 'عبادي TV | Abadi TV – Watch Together, Live';
    }
  }, [currentView, currentRoom?.name]);

  return (
    <div className="min-h-screen" style={{ background: '#0a0a0f' }}>
      {/* Noise texture overlay */}
      <div className="noise-overlay" />

      {/* Page content */}
      <AnimatePresence mode="wait">
        {currentView === 'landing' && (
          <motion.div
            key="landing"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.3, ease: 'easeInOut' }}
          >
            <LandingPage />
          </motion.div>
        )}

        {currentView === 'lobby' && (
          <motion.div
            key="lobby"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.3, ease: 'easeInOut' }}
          >
            <LobbyPage />
          </motion.div>
        )}

        {currentView === 'room' && currentRoom && currentUser && (
          <motion.div
            key={`room-${currentRoom.id}`}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="h-screen"
          >
            <RoomPage />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global notification system */}
      <NotificationSystem />
    </div>
  );
}
