import { useState, useEffect } from 'react';
import { MAJOR_ARCANA } from '../constants/cards';
import type { TarotCard } from '../types';

const STORAGE_KEY = 'oracle_daily_card';

interface DailyCardData {
  card: TarotCard;
  date: string;
}

function getDailyCardIndex(dateStr: string): number {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = ((hash << 5) - hash) + dateStr.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) % MAJOR_ARCANA.length;
}

export function useDailyCard() {
  const [dailyCard, setDailyCard] = useState<DailyCardData | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as DailyCardData;
      if (parsed.date === today) {
        setDailyCard(parsed);
        setIsRevealed(true);
        return;
      }
    }
    const cardIndex = getDailyCardIndex(today);
    setDailyCard({ card: MAJOR_ARCANA[cardIndex], date: today });
    setIsRevealed(false);
  }, []);

  const revealCard = () => {
    if (!dailyCard) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dailyCard));
    setIsRevealed(true);
  };

  return { dailyCard, isRevealed, revealCard };
}
