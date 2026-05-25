import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, Smile, X, MessageSquare, Reply, Hash
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { getMockSocket, SOCKET_EVENTS } from '@/lib/mockSocket';
import { Avatar } from '@/components/ui/Avatar';
import { formatChatTime, generateId, EMOJI_REACTIONS } from '@/lib/utils';
import type { ChatMessage } from '@/store/useAppStore';

const QUICK_EMOJIS = ['❤️', '😂', '😮', '😢', '🔥', '👏', '🚀', '💯', '😍', '🤣', '😎', '✅'];

const EmojiPicker = ({ onSelect, onClose }: { onSelect: (emoji: string) => void; onClose: () => void }) => {
  const emojis = [
    '❤️', '😀', '😂', '😍', '🥰', '😎', '🤔', '😮', '😢', '😡',
    '🎉', '🔥', '💯', '✅', '👏', '🙌', '💪', '🚀', '⭐', '🌟',
    '🎬', '🎵', '🎮', '🏆', '💎', '❄️', '🌈', '🦄', '🍕', '☕',
    '😭', '🤣', '😆', '😊', '🥳', '😴', '🤩', '😇', '🤗', '🤫',
    '👍', '👎', '✌️', '🤞', '🤙', '🙏', '💁', '🤦', '🤷', '💪',
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.95 }}
      className="absolute bottom-full right-0 mb-2 rounded-2xl border border-white/10 p-3 z-50 w-72"
      style={{ background: 'rgba(13, 13, 23, 0.98)', backdropFilter: 'blur(20px)' }}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-gray-400">Emoji Picker</span>
        <button onClick={onClose} className="text-gray-500 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="grid grid-cols-10 gap-0.5">
        {emojis.map(emoji => (
          <button
            key={emoji}
            onClick={() => { onSelect(emoji); onClose(); }}
            className="text-xl p-1 hover:bg-white/10 rounded-lg transition-colors"
          >
            {emoji}
          </button>
        ))}
      </div>
    </motion.div>
  );
};

const MessageBubble = ({
  message,
  isOwn,
  showAvatar,
  onReply,
}: {
  message: ChatMessage;
  isOwn: boolean;
  showAvatar: boolean;
  onReply: (msg: ChatMessage) => void;
}) => {
  const [showReactions, setShowReactions] = useState(false);
  const [hovered, setHovered] = useState(false);

  if (message.type === 'system') {
    return (
      <div className="flex items-center gap-2 py-1 px-3">
        <div className="flex-1 h-px bg-white/5" />
        <span className="text-xs text-gray-600 whitespace-nowrap">{message.content}</span>
        <div className="flex-1 h-px bg-white/5" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex items-end gap-2 group px-3 py-0.5 ${isOwn ? 'flex-row-reverse' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setShowReactions(false); }}
    >
      {/* Avatar */}
      {showAvatar && !isOwn ? (
        <Avatar name={message.userName} color={message.userColor} size="xs" />
      ) : (
        <div className="w-6 flex-shrink-0" />
      )}

      <div className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'} max-w-[75%]`}>
        {showAvatar && !isOwn && (
          <span className="text-xs font-medium mb-0.5 ml-1" style={{ color: message.userColor }}>
            {message.userName}
          </span>
        )}

        <div className="relative">
          {/* Reply context */}
          {message.replyTo && (
            <div className="flex items-center gap-1 mb-1 px-2 py-1 rounded-lg bg-white/5 border-l-2 border-purple-500">
              <Reply className="w-3 h-3 text-gray-500" />
              <span className="text-xs text-gray-500 truncate">Reply to message</span>
            </div>
          )}

          <div
            className={`px-3 py-2 rounded-2xl text-sm max-w-full break-words ${
              isOwn
                ? 'text-white rounded-br-sm'
                : 'text-gray-100 rounded-bl-sm'
            }`}
            style={{
              background: isOwn
                ? 'linear-gradient(135deg, #7c3aed, #5b21b6)'
                : 'rgba(255, 255, 255, 0.06)',
            }}
          >
            {message.content}
          </div>

          {/* Timestamp */}
          <span className={`text-xs text-gray-600 mt-0.5 block ${isOwn ? 'text-right' : 'text-left'} px-1`}>
            {formatChatTime(message.timestamp)}
          </span>

          {/* Quick reaction toolbar */}
          <AnimatePresence>
            {hovered && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={`absolute top-0 ${isOwn ? 'right-full mr-2' : 'left-full ml-2'} flex items-center gap-0.5 px-1 py-0.5 rounded-xl border border-white/10`}
                style={{ background: 'rgba(13, 13, 23, 0.95)', backdropFilter: 'blur(10px)' }}
              >
                {EMOJI_REACTIONS.slice(0, 4).map(e => (
                  <button key={e} className="text-sm p-1 hover:bg-white/10 rounded-lg transition-colors">
                    {e}
                  </button>
                ))}
                <button
                  onClick={() => onReply(message)}
                  className="p-1 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                >
                  <Reply className="w-3 h-3" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};

export const ChatPanel = () => {
  const {
    messages, addMessage, currentUser, currentRoom, typingUsers,
    addTypingUser, removeTypingUser, isChatOpen
  } = useAppStore();

  const [input, setInput] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const socket = getMockSocket();

    const handleMessage = (message: unknown) => {
      addMessage(message as ChatMessage);
    };

    const handleTyping = (data: unknown) => {
      const { userId } = data as { userId: string; userName: string };
      if (userId !== currentUser?.id) {
        addTypingUser(userId);
      }
    };

    const handleStopTyping = (data: unknown) => {
      const { userId } = data as { userId: string };
      removeTypingUser(userId);
    };

    socket.on(SOCKET_EVENTS.CHAT_MESSAGE, handleMessage);
    socket.on(SOCKET_EVENTS.CHAT_TYPING, handleTyping);
    socket.on(SOCKET_EVENTS.CHAT_STOP_TYPING, handleStopTyping);

    return () => {
      socket.off(SOCKET_EVENTS.CHAT_MESSAGE, handleMessage);
      socket.off(SOCKET_EVENTS.CHAT_TYPING, handleTyping);
      socket.off(SOCKET_EVENTS.CHAT_STOP_TYPING, handleStopTyping);
    };
  }, [currentUser?.id]);

  useEffect(() => {
    if (isChatOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isChatOpen]);

  const sendMessage = () => {
    if (!input.trim() || !currentUser) return;

    const socket = getMockSocket();
    const message: ChatMessage = {
      id: generateId(),
      userId: currentUser.id,
      userName: currentUser.name,
      userAvatar: currentUser.avatar,
      userColor: currentUser.color,
      content: input.trim(),
      type: 'text',
      timestamp: Date.now(),
      replyTo: replyTo?.id,
    };

    addMessage(message);
    socket.emit(SOCKET_EVENTS.CHAT_MESSAGE, { roomId: currentRoom?.id, message });
    socket.emit(SOCKET_EVENTS.CHAT_STOP_TYPING, { roomId: currentRoom?.id, userId: currentUser.id });
    setInput('');
    setReplyTo(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);

    if (!currentUser) return;
    const socket = getMockSocket();

    // Emit typing
    socket.emit(SOCKET_EVENTS.CHAT_TYPING, { roomId: currentRoom?.id, userId: currentUser.id, userName: currentUser.name });

    // Stop typing after delay
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      socket.emit(SOCKET_EVENTS.CHAT_STOP_TYPING, { roomId: currentRoom?.id, userId: currentUser.id });
    }, 2000);
  };

  const handleEmojiSelect = (emoji: string) => {
    setInput(prev => prev + emoji);
    inputRef.current?.focus();
  };

  const typingUserNames = typingUsers
    .filter(id => id !== currentUser?.id)
    .map(id => `Someone`)
    .slice(0, 3);

  return (
    <div className="flex flex-col h-full">
      {/* Chat header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10 flex-shrink-0">
        <MessageSquare className="w-4 h-4 text-purple-400" />
        <span className="text-sm font-semibold text-white">Live Chat</span>
        <div className="ml-auto flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs text-gray-400">{messages.length} messages</span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto py-3 space-y-0.5">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <div className="text-4xl mb-3">💬</div>
            <p className="text-sm text-gray-400">No messages yet</p>
            <p className="text-xs text-gray-600 mt-1">Be the first to say hi!</p>
          </div>
        ) : (
          messages.map((message, index) => {
            const prevMessage = messages[index - 1];
            const isOwn = message.userId === currentUser?.id;
            const showAvatar = !prevMessage || prevMessage.userId !== message.userId || 
              (message.timestamp - prevMessage.timestamp) > 60000;

            return (
              <MessageBubble
                key={message.id}
                message={message}
                isOwn={isOwn}
                showAvatar={showAvatar}
                onReply={setReplyTo}
              />
            );
          })
        )}

        {/* Typing indicator */}
        <AnimatePresence>
          {typingUserNames.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 5 }}
              className="flex items-center gap-2 px-4 py-1"
            >
              <div className="flex gap-1 items-center">
                <div className="typing-dot w-1.5 h-1.5 rounded-full bg-gray-400" />
                <div className="typing-dot w-1.5 h-1.5 rounded-full bg-gray-400" />
                <div className="typing-dot w-1.5 h-1.5 rounded-full bg-gray-400" />
              </div>
              <span className="text-xs text-gray-500">
                {typingUserNames.join(', ')} {typingUserNames.length === 1 ? 'is' : 'are'} typing...
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </div>

      {/* Reply preview */}
      <AnimatePresence>
        {replyTo && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mx-3 mb-2 px-3 py-2 rounded-xl bg-white/5 border-l-2 border-purple-500 flex items-center justify-between"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Reply className="w-3 h-3 text-purple-400 flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs text-purple-400 font-medium">{replyTo.userName}</p>
                <p className="text-xs text-gray-400 truncate">{replyTo.content}</p>
              </div>
            </div>
            <button onClick={() => setReplyTo(null)} className="text-gray-500 hover:text-white flex-shrink-0 ml-2">
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick emoji bar */}
      <div className="flex items-center gap-1 px-3 pb-1 overflow-x-auto flex-shrink-0">
        {QUICK_EMOJIS.map(emoji => (
          <button
            key={emoji}
            onClick={() => handleEmojiSelect(emoji)}
            className="text-lg flex-shrink-0 hover:scale-125 transition-transform p-0.5"
          >
            {emoji}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="px-3 pb-3 flex-shrink-0">
        <div className="relative flex items-center gap-2">
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              className="input-glass pr-10 text-sm"
              placeholder="Say something..."
              value={input}
              onChange={handleInputChange}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <div className="relative">
                <button
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="text-gray-500 hover:text-yellow-400 transition-colors"
                >
                  <Smile className="w-4 h-4" />
                </button>
                <AnimatePresence>
                  {showEmojiPicker && (
                    <EmojiPicker
                      onSelect={handleEmojiSelect}
                      onClose={() => setShowEmojiPicker(false)}
                    />
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          <button
            onClick={sendMessage}
            disabled={!input.trim()}
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-all disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #3b82f6)' }}
          >
            <Send className="w-4 h-4 text-white" />
          </button>
        </div>
      </div>
    </div>
  );
};
