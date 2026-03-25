export type Screen = 'home' | 'reading' | 'history' | 'fate' | 'store' | 'daily';

export interface TarotCard {
  id: string;
  name: string;
  number: number;
  arcana: string;
  description: string;
  keywords: string[];
  essence: string;
  mantra: string;
  imageUrl: string;
}

export interface Reading {
  id: string;
  date: string;
  time: string;
  title: string;
  category: string;
  summary: string;
  card: TarotCard;
}

// AI 해석 응답 타입
export interface ReadingInterpretation {
  title: string;
  interpretation: string;
  essence: string;
  mantra: string;
  element: string;
  crystal: string;
  lunar_influence: string;
  reflection: string;
}

// API 응답에서 받는 전체 리딩 데이터
export interface ReadingData {
  id: string;
  question: string;
  card: TarotCard;
  interpretation: ReadingInterpretation;
  created_at: string;
}
