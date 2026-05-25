import { generateAvatarInitials } from '@/lib/utils';

interface AvatarProps {
  name: string;
  color?: string;
  src?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  isOnline?: boolean;
  isSpeaking?: boolean;
  className?: string;
}

const sizeMap = {
  xs: { container: 'w-6 h-6', text: 'text-xs', ring: 'w-2 h-2 -right-0.5 -bottom-0.5' },
  sm: { container: 'w-8 h-8', text: 'text-xs', ring: 'w-2.5 h-2.5 -right-0.5 -bottom-0.5' },
  md: { container: 'w-10 h-10', text: 'text-sm', ring: 'w-3 h-3 right-0 bottom-0' },
  lg: { container: 'w-12 h-12', text: 'text-base', ring: 'w-3.5 h-3.5 right-0 bottom-0' },
  xl: { container: 'w-16 h-16', text: 'text-xl', ring: 'w-4 h-4 right-0.5 bottom-0.5' },
};

export const Avatar = ({
  name,
  color = '#7c3aed',
  src,
  size = 'md',
  isOnline,
  isSpeaking,
  className = '',
}: AvatarProps) => {
  const s = sizeMap[size];
  const initials = generateAvatarInitials(name);

  return (
    <div className={`relative flex-shrink-0 ${className}`}>
      <div
        className={`${s.container} rounded-full flex items-center justify-center font-bold text-white overflow-hidden ring-2 transition-all duration-200 ${
          isSpeaking ? 'ring-green-400 ring-offset-1 ring-offset-transparent' : 'ring-transparent'
        }`}
        style={{ backgroundColor: color }}
      >
        {src ? (
          <img src={src} alt={name} className="w-full h-full object-cover" />
        ) : (
          <span className={s.text}>{initials}</span>
        )}
      </div>
      
      {isOnline !== undefined && (
        <span
          className={`absolute ${s.ring} rounded-full border-2 border-gray-900 ${
            isOnline ? 'bg-green-400' : 'bg-gray-500'
          }`}
        />
      )}

      {isSpeaking && (
        <div className="absolute inset-0 rounded-full border-2 border-green-400 animate-ping opacity-60" />
      )}
    </div>
  );
};
