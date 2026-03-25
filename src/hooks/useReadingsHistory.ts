import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../contexts/AuthContext';
import { getCardById } from '../constants/cards';
import type { Reading } from '../types';

export function useReadingsHistory() {
  const [readings, setReadings] = useState<Reading[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setReadings([]);
      setIsLoading(false);
      return;
    }

    const fetchReadings = async () => {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('readings')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) {
        console.error('리딩 기록 조회 실패:', error);
        setReadings([]);
      } else {
        // DB 레코드 → Reading 타입 변환
        const mapped: Reading[] = (data || []).map((row: any) => {
          const card = getCardById(row.card_id);
          const created = new Date(row.created_at);
          const interpretation = typeof row.interpretation === 'string'
            ? JSON.parse(row.interpretation)
            : row.interpretation;

          return {
            id: row.id,
            date: created.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            time: created.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
            title: interpretation?.title || row.card_name,
            category: row.element?.toUpperCase() || 'READING',
            summary: interpretation?.interpretation?.slice(0, 150) + '...' || row.question,
            card: card || {
              id: row.card_id,
              name: row.card_name,
              number: 0,
              arcana: row.card_arcana,
              description: '',
              keywords: [],
              essence: row.essence || '',
              mantra: row.mantra || '',
              imageUrl: row.card_image_url || '',
            },
          };
        });
        setReadings(mapped);
      }
      setIsLoading(false);
    };

    fetchReadings();
  }, [user]);

  return { readings, isLoading };
}
