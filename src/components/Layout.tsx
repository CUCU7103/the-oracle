import React from 'react';
import { Home, Sparkles, History, Wand2, ShoppingBag, LogIn, LogOut } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import CreditBadge from './CreditBadge';
import type { Screen } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeScreen: Screen;
  onScreenChange: (screen: Screen) => void;
}

export default function Layout({ children, activeScreen, onScreenChange }: LayoutProps) {
  const { isAuthenticated, signOut, profile } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="fixed top-0 left-0 right-0 h-16 bg-background/80 backdrop-blur-xl border-b border-outline-variant/10 z-50 px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full overflow-hidden bg-surface-container border border-primary/20">
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuC74GoqyFXaV85zvvW8vmffTQKaxmN_RIYz2tanImREl8RDSKRooBLBaX0akkicCg8OTwCoCeTmkZXCNX55NOGQ2-p2YKxbZNAqPD7nA-TtXb4aQQtq4CDUuX6qixwuKRwHXfZgoCI9rBHVJpI-Lw3Fx1j578YPB59aSeoOG1Joz1oOVmtGib-jTQrT6cENPisY1HcoPbDBiDXdjjYFCn58xSOYSBiXNnVwghAUNPg9QwD4XZZw1CIEwHEYQb9SoKZEsy2qKHu7xIaB"
              alt="Oracle"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <span className="text-2xl font-headline font-bold text-secondary tracking-widest uppercase">THE ORACLE</span>
        </div>
        <div className="flex items-center gap-3">
          <CreditBadge />
          {isAuthenticated ? (
            <button
              onClick={() => signOut()}
              className="p-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container rounded-lg transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={() => {
                // AuthModal은 App.tsx에서 관리하므로, manual 트리거를 위해
                // 커스텀 이벤트를 사용하거나 간단히 설정 버튼 대체
              }}
              className="p-2 text-primary/70 hover:bg-surface-container rounded-lg transition-colors"
              title="Sign In"
            >
              <LogIn className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 pt-16 pb-24 overflow-x-hidden">
        {children}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 h-20 bg-background/80 backdrop-blur-3xl border-t border-outline-variant/10 z-50 flex justify-around items-center px-4 pb-safe">
        <NavButton
          icon={<Home className="w-6 h-6" />}
          label="Home"
          active={activeScreen === 'home'}
          onClick={() => onScreenChange('home')}
        />
        <NavButton
          icon={<Sparkles className="w-6 h-6" />}
          label="Readings"
          active={activeScreen === 'reading'}
          onClick={() => onScreenChange('reading')}
        />
        <NavButton
          icon={<History className="w-6 h-6" />}
          label="History"
          active={activeScreen === 'history'}
          onClick={() => onScreenChange('history')}
        />
        <NavButton
          icon={<Wand2 className="w-6 h-6" />}
          label="Fate"
          active={activeScreen === 'fate'}
          onClick={() => onScreenChange('fate')}
        />
        <NavButton
          icon={<ShoppingBag className="w-6 h-6" />}
          label="Store"
          active={activeScreen === 'store'}
          onClick={() => onScreenChange('store')}
        />
      </nav>
    </div>
  );
}

function NavButton({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center px-3 py-1.5 transition-all rounded-xl",
        active ? "bg-primary-container text-secondary shadow-[0_0_15px_rgba(149,211,186,0.2)]" : "text-primary/50 hover:text-primary"
      )}
    >
      {icon}
      <span className="text-[10px] font-bold uppercase tracking-[0.1em] mt-1">{label}</span>
    </button>
  );
}
