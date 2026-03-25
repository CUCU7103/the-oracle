import { Coins } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function CreditBadge() {
  const { isAuthenticated, profile } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-container rounded-lg text-on-surface-variant text-xs font-bold">
        <Coins className="w-3.5 h-3.5" />
        <span>FREE</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-container/30 rounded-lg border border-primary/10 text-primary text-xs font-bold">
      <Coins className="w-3.5 h-3.5" />
      <span>{profile?.credits ?? 0}</span>
    </div>
  );
}
