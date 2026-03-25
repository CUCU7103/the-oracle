/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles } from 'lucide-react';
import Layout from './components/Layout';
import HomeView from './components/HomeView';
import ReadingResult from './components/ReadingResult';
import HistoryView from './components/HistoryView';
import FateView from './components/FateView';
import CreditStore from './components/CreditStore';
import DailyCardView from './components/DailyCardView';
import AuthModal from './components/AuthModal';
import type { Screen, ReadingData } from './types';

export default function App() {
  const [activeScreen, setActiveScreen] = useState<Screen>('home');
  const [currentReading, setCurrentReading] = useState<ReadingData | null>(null);

  // AuthModal 상태
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalReason, setAuthModalReason] = useState<'free_limit' | 'credits' | 'manual'>('manual');

  // 리딩 완료 시 결과 화면으로 전환
  const handleReadingComplete = (reading: ReadingData) => {
    setCurrentReading(reading);
    setActiveScreen('reading');
  };

  // 무료 횟수 소진 또는 크레딧 부족 시
  const handleAuthRequired = (reason: 'free_limit' | 'credits') => {
    setAuthModalReason(reason);
    setShowAuthModal(true);
  };

  const renderScreen = () => {
    switch (activeScreen) {
      case 'home':
        return (
          <HomeView
            onReadingComplete={handleReadingComplete}
            onAuthRequired={handleAuthRequired}
          />
        );
      case 'reading':
        return currentReading ? (
          <ReadingResult reading={currentReading} />
        ) : (
          // 리딩이 없을 때 빈 상태 안내
          <div className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center">
            <Sparkles className="w-16 h-16 text-primary/30 mb-6" />
            <h2 className="font-headline text-3xl font-bold text-on-surface mb-3">No Reading Yet</h2>
            <p className="text-on-surface-variant max-w-md mb-8">The stars await your question. Return home and draw a card to reveal your fate.</p>
            <button
              onClick={() => setActiveScreen('home')}
              className="bg-primary-container text-on-primary-container px-8 py-3 rounded-xl font-bold uppercase tracking-widest text-sm hover:bg-primary hover:text-on-primary transition-colors"
            >
              Draw a Card
            </button>
          </div>
        );
      case 'history':
        return <HistoryView />;
      case 'fate':
        return <FateView onNavigate={(screen) => setActiveScreen(screen as Screen)} />;
      case 'store':
        return <CreditStore />;
      case 'daily':
        return <DailyCardView />;
      default:
        return (
          <HomeView
            onReadingComplete={handleReadingComplete}
            onAuthRequired={handleAuthRequired}
          />
        );
    }
  };

  return (
    <Layout
      activeScreen={activeScreen}
      onScreenChange={setActiveScreen}
      onLoginClick={() => {
        setAuthModalReason('manual');
        setShowAuthModal(true);
      }}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={activeScreen}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          {renderScreen()}
        </motion.div>
      </AnimatePresence>

      {showAuthModal && (
        <AuthModal
          reason={authModalReason}
          onClose={() => setShowAuthModal(false)}
        />
      )}
    </Layout>
  );
}
