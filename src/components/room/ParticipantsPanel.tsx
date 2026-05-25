import { motion } from 'framer-motion';
import { Users, Crown, Mic, MicOff, Video, VideoOff, Monitor, MoreVertical } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { Avatar } from '@/components/ui/Avatar';
import type { User } from '@/store/useAppStore';

const ParticipantRow = ({ user, isCurrentUser, isHost }: { user: User; isCurrentUser: boolean; isHost: boolean }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -10 }}
      className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 rounded-xl transition-colors group"
    >
      <Avatar
        name={user.name}
        color={user.color}
        size="sm"
        isOnline={user.isOnline}
        isSpeaking={user.isCameraOn}
      />

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className={`text-sm font-medium truncate ${isCurrentUser ? 'text-purple-300' : 'text-white'}`}>
            {user.name}
            {isCurrentUser && <span className="text-xs text-gray-500 ml-1">(You)</span>}
          </span>
          {user.role === 'host' && (
            <Crown className="w-3 h-3 text-yellow-400 flex-shrink-0" />
          )}
          {user.role === 'co-host' && (
            <span className="text-xs text-cyan-400 flex-shrink-0">Co-Host</span>
          )}
        </div>
        <div className="flex items-center gap-1.5 mt-0.5">
          {user.isScreenSharing && (
            <span className="text-xs text-blue-400 flex items-center gap-0.5">
              <Monitor className="w-3 h-3" />
              Sharing
            </span>
          )}
        </div>
      </div>

      {/* Status icons */}
      <div className="flex items-center gap-1.5 text-gray-500">
        {user.isMuted ? (
          <MicOff className="w-3.5 h-3.5 text-red-400" />
        ) : (
          <Mic className="w-3.5 h-3.5 text-green-400" />
        )}
        {user.isCameraOn && (
          <Video className="w-3.5 h-3.5 text-blue-400" />
        )}
        {user.isScreenSharing && (
          <Monitor className="w-3.5 h-3.5 text-purple-400" />
        )}
      </div>

      {/* Mod actions */}
      {isHost && !isCurrentUser && (
        <button className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg hover:bg-white/10">
          <MoreVertical className="w-3.5 h-3.5 text-gray-500" />
        </button>
      )}
    </motion.div>
  );
};

export const ParticipantsPanel = () => {
  const { roomUsers, currentUser, currentRoom } = useAppStore();

  const sortedUsers = [...roomUsers].sort((a, b) => {
    if (a.role === 'host') return -1;
    if (b.role === 'host') return 1;
    if (a.role === 'co-host') return -1;
    if (b.role === 'co-host') return 1;
    return a.name.localeCompare(b.name);
  });

  const onlineCount = roomUsers.filter(u => u.isOnline).length;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10 flex-shrink-0">
        <Users className="w-4 h-4 text-cyan-400" />
        <span className="text-sm font-semibold text-white">Participants</span>
        <div className="ml-auto flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs text-gray-400">{onlineCount} online</span>
        </div>
      </div>

      {/* Current user card */}
      {currentUser && (
        <div className="mx-3 mt-3 p-3 rounded-xl bg-purple-600/10 border border-purple-500/20 flex-shrink-0">
          <div className="flex items-center gap-3">
            <Avatar name={currentUser.name} color={currentUser.color} size="sm" isOnline />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold text-white truncate">{currentUser.name}</span>
                {currentUser.role === 'host' && <Crown className="w-3.5 h-3.5 text-yellow-400" />}
              </div>
              <span className="text-xs text-purple-400 capitalize">{currentUser.role}</span>
            </div>
          </div>
        </div>
      )}

      {/* Users list */}
      <div className="flex-1 overflow-y-auto py-2">
        {sortedUsers.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-center px-4">
            <Users className="w-8 h-8 text-gray-600 mb-2" />
            <p className="text-sm text-gray-500">No participants yet</p>
          </div>
        ) : (
          <div className="space-y-0.5 px-1">
            {/* Host section */}
            {sortedUsers.filter(u => u.role === 'host').length > 0 && (
              <div>
                <div className="px-4 py-1.5">
                  <span className="text-xs font-semibold text-yellow-400 uppercase tracking-wider">Host</span>
                </div>
                {sortedUsers.filter(u => u.role === 'host').map(user => (
                  <ParticipantRow
                    key={user.id}
                    user={user}
                    isCurrentUser={user.id === currentUser?.id}
                    isHost={currentUser?.role === 'host'}
                  />
                ))}
              </div>
            )}

            {/* Co-hosts */}
            {sortedUsers.filter(u => u.role === 'co-host').length > 0 && (
              <div>
                <div className="px-4 py-1.5">
                  <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">Co-Hosts</span>
                </div>
                {sortedUsers.filter(u => u.role === 'co-host').map(user => (
                  <ParticipantRow
                    key={user.id}
                    user={user}
                    isCurrentUser={user.id === currentUser?.id}
                    isHost={currentUser?.role === 'host'}
                  />
                ))}
              </div>
            )}

            {/* Viewers */}
            {sortedUsers.filter(u => u.role === 'viewer').length > 0 && (
              <div>
                <div className="px-4 py-1.5">
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Viewers ({sortedUsers.filter(u => u.role === 'viewer').length})
                  </span>
                </div>
                {sortedUsers.filter(u => u.role === 'viewer').map(user => (
                  <ParticipantRow
                    key={user.id}
                    user={user}
                    isCurrentUser={user.id === currentUser?.id}
                    isHost={currentUser?.role === 'host'}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
