/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Layout from './components/Layout';
import HomeView from './components/HomeView';
import ReadingResult from './components/ReadingResult';
import HistoryView from './components/HistoryView';
import FateView from './components/FateView';
import CreditStore from './components/CreditStore';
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
          <HomeView
            onReadingComplete={handleReadingComplete}
            onAuthRequired={handleAuthRequired}
          />
        );
      case 'history':
        return <HistoryView />;
      case 'fate':
        return <FateView />;
      case 'store':
        return <CreditStore />;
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
    <Layout activeScreen={activeScreen} onScreenChange={setActiveScreen}>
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
