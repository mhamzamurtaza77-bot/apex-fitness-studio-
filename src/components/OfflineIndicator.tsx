import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed top-20 left-1/2 z-50 -translate-x-1/2 inline-flex items-center gap-2 rounded-lg border border-amber-400/30 bg-[#0B0F17]/95 px-3.5 py-1.5 text-xs font-medium text-amber-200 shadow-lg backdrop-blur-xl whitespace-nowrap"
    >
      <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Offline mode — showing saved studio info</span>
    </div>
  );
};
