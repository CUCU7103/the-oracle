import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../contexts/AuthContext';
import { useFingerprint } from './useFingerprint';
import type { TarotCard, ReadingData } from '../types';

interface CreateReadingParams {
  question: string;
  card: TarotCard;
}

export function useCreateReading() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<{ code: string; message: string } | null>(null);
  const { session, refreshProfile } = useAuth();
  const { fingerprint } = useFingerprint();

  const createReading = async (params: CreateReadingParams): Promise<ReadingData> => {
    setIsLoading(true);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke(
        'create-reading',
        {
          body: {
            question: params.question,
            card_id: params.card.id,
            card_name: params.card.name,
            card_keywords: params.card.keywords,
            device_fingerprint: fingerprint,
          },
        }
      );

      if (fnError) throw fnError;

      // Edge Function이 에러 응답을 반환한 경우
      if (data?.error) {
        setError(data.error);
        throw data.error;
      }

      // 회원이면 프로필(크레딧) 갱신
      if (session) await refreshProfile();

      // ReadingData 형태로 변환
      const readingData: ReadingData = {
        id: data.reading.id,
        question: params.question,
        card: params.card,
        interpretation: data.interpretation,
        created_at: data.reading.created_at,
      };

      return readingData;
    } catch (err: any) {
      // 이미 setError로 처리되지 않은 경우
      if (!error) {
        setError({
          code: err.code || 'UNKNOWN',
          message: err.message || '알 수 없는 오류가 발생했습니다.',
        });
      }
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return { createReading, isLoading, error, clearError: () => setError(null) };
}
