import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Wand2, Brain, Library, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { getRandomCards } from '../constants/cards';
import { useCreateReading } from '../hooks/useCreateReading';
import type { TarotCard, ReadingData } from '../types';

// 카드 뒷면 이미지 URL
const CARD_BACK_URL = 'https://lh3.googleusercontent.com/aida-public/AB6AXuBI0GLZXa37rD6DqZPSOOC0dt8YxCjiVf1meN712A1Ludz4A2DPEaaUNkaJT8GVUFtXFNpChkRG0hG1BtRO3pyUP1Cs8QfcytRIohr7OO5k9smIqhswLQU8yhSg9EjYajf1pnKuE29QyPTZ8Qy3SkkgWIqtO-d0j3bheh9L0qPyZ_UbH8TcZqTmJdfREANdOyQ8kWXHVqIJGlQKfT8owWo0xS-6dv4B1WpyAEvGV9miN1-mwgrfFQB92caDLf-9GRwgqbyiKWYO7k0Y';

interface HomeViewProps {
  onReadingComplete: (reading: ReadingData) => void;
  onAuthRequired?: (reason: 'free_limit' | 'credits') => void;
}

export default function HomeView({ onReadingComplete, onAuthRequired }: HomeViewProps) {
  const [cards] = useState<TarotCard[]>(() => getRandomCards(3));
  const [selectedCard, setSelectedCard] = useState<number | null>(1);
  const [question, setQuestion] = useState('');
  const { createReading, isLoading, error } = useCreateReading();

  // 카드 뒤집기 애니메이션 상태
  const [isRevealing, setIsRevealing] = useState(false);
  // 현재 앞면이 공개된 카드의 인덱스 (null이면 모두 뒷면)
  const [revealedCard, setRevealedCard] = useState<number | null>(null);

  const handleReveal = async () => {
    if (selectedCard === null || isRevealing) return;

    // 애니메이션 시작: 미선택 카드 fade out + 선택 카드 뒤집기
    setIsRevealing(true);

    // 뒤집기 애니메이션 후 앞면 공개 (0.4초 후 = rotateY 90도 지점)
    setTimeout(() => {
      setRevealedCard(selectedCard);
    }, 400);

    // 1.5초 대기 후 API 호출
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const card = cards[selectedCard];
    try {
      const reading = await createReading({
        question: question || 'What does the universe hold for me?',
        card,
      });
      onReadingComplete(reading);
    } catch (err: any) {
      const code = err?.code || error?.code;
      if (code === 'FREE_LIMIT_EXCEEDED') {
        onAuthRequired?.('free_limit');
      } else if (code === 'INSUFFICIENT_CREDITS') {
        onAuthRequired?.('credits');
      }
      // 에러 발생 시 애니메이션 상태 초기화
      setIsRevealing(false);
      setRevealedCard(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 pt-12">
      <section className="mb-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl"
          >
            <span className="font-label text-secondary text-xs font-bold uppercase tracking-[0.2em] block mb-4">Current Spread: The Path Forward</span>
            <h1 className="font-headline text-5xl md:text-6xl font-bold tracking-tight text-on-surface leading-tight">Close your eyes and focus...</h1>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="What question weighs upon your soul?"
              className="mt-6 w-full bg-surface-container border border-outline-variant/20 rounded-xl px-5 py-4 text-on-surface placeholder-on-surface-variant/50 focus:border-primary/50 focus:outline-none resize-none h-24 font-body"
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-primary-container/30 px-6 py-3 rounded-xl border border-primary/10 emerald-glow"
          >
            <span className="font-label text-primary font-extrabold text-sm tracking-widest uppercase">SELECT 1 OF 3 CARDS</span>
          </motion.div>
        </div>
      </section>

      <section
        className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 mb-20 relative"
        style={{ perspective: '1000px' }}
      >
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

        {cards.map((card, idx) => {
          // 현재 카드가 선택된 카드인지 여부
          const isSelected = selectedCard === idx;
          // 뒤집기 중 미선택 카드는 fade out
          const isFadingOut = isRevealing && !isSelected;
          // 뒤집기 중 선택 카드는 3D 회전
          const isFlipping = isRevealing && isSelected;
          // 이 카드가 앞면 공개 상태인지
          const isFaceUp = revealedCard === idx;

          return (
            <motion.div
              key={card.id}
              // 미선택 카드: fade out 애니메이션
              animate={isFadingOut
                ? { opacity: 0, scale: 0.8 }
                : { opacity: 1, scale: 1 }
              }
              transition={{ duration: 0.6, ease: 'easeInOut' }}
              whileHover={!isRevealing ? { y: -16 } : {}}
              onClick={() => !isLoading && !isRevealing && setSelectedCard(idx)}
              className={cn("group", !isRevealing && "cursor-pointer")}
            >
              {/* 3D 뒤집기 컨테이너 */}
              <motion.div
                className={cn(
                  "aspect-[2/3.5] relative",
                  isSelected && !isRevealing && "-translate-y-6"
                )}
                style={{ transformStyle: 'preserve-3d' }}
                animate={isFlipping
                  ? { rotateY: 180 }
                  : { rotateY: 0 }
                }
                transition={{ duration: 0.8, ease: 'easeInOut' }}
              >
                {/* 카드 뒷면 (기본 표시) */}
                <div
                  className={cn(
                    "absolute inset-0 bg-surface-container rounded-xl overflow-hidden border transition-all duration-500",
                    isSelected && !isRevealing
                      ? "border-2 border-secondary emerald-glow-active"
                      : "border-outline-variant/15 opacity-60 hover:opacity-100",
                    (isLoading && !isRevealing) && "pointer-events-none opacity-40"
                  )}
                  style={{ backfaceVisibility: 'hidden' }}
                >
                  <img
                    src={CARD_BACK_URL}
                    alt="카드 뒷면"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
                  {/* 선택 체크 표시 */}
                  {isSelected && !isRevealing && (
                    <div className="absolute top-4 right-4 bg-secondary text-on-secondary-container rounded-full p-1 shadow-lg">
                      <Check className="w-4 h-4" />
                    </div>
                  )}
                </div>

                {/* 카드 앞면 (뒤집힌 후 보임) */}
                <div
                  className="absolute inset-0 bg-surface-container rounded-xl overflow-hidden border-2 border-secondary emerald-glow-active"
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                >
                  <img
                    src={card.imageUrl}
                    alt={card.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
                  {/* 앞면 공개 후 카드 이름 표시 */}
                  {isFaceUp && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3, duration: 0.4 }}
                      className="absolute bottom-4 left-4 right-4 text-center"
                    >
                      <span className="font-headline text-lg font-bold text-on-surface drop-shadow-lg">
                        {card.name}
                      </span>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          );
        })}
      </section>

      <div className="flex flex-col items-center gap-4 mb-24">
        <motion.button
          whileHover={!isLoading && !isRevealing ? { scale: 1.05 } : {}}
          whileTap={!isLoading && !isRevealing ? { scale: 0.95 } : {}}
          onClick={handleReveal}
          disabled={isLoading || isRevealing || selectedCard === null}
          className={cn(
            "bg-gradient-to-br from-primary to-primary-container px-12 py-5 rounded-md font-label font-bold text-on-primary uppercase tracking-[0.3em] shadow-[0_0_30px_rgba(149,211,186,0.3)] flex items-center gap-4",
            (isLoading || isRevealing || selectedCard === null) && "opacity-60 cursor-not-allowed"
          )}
        >
          {isLoading || isRevealing ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin" />
              <span>Reading the Stars...</span>
            </>
          ) : (
            <>
              <span>Reveal Fate</span>
              <Wand2 className="w-6 h-6" />
            </>
          )}
        </motion.button>

        {error && !['FREE_LIMIT_EXCEEDED', 'INSUFFICIENT_CREDITS'].includes(error.code) && (
          <p className="text-red-400 text-sm">{error.message}</p>
        )}
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        <InfoCard
          icon={<Brain className="w-8 h-8" />}
          title="Trust Intuition"
          description="The cards serve as mirrors to your inner landscape. Let the first card that draws your eye be the one that speaks to your soul."
        />
        <InfoCard
          icon={<Library className="w-8 h-8" />}
          title="The Major Arcana"
          description="This reading utilizes the 22 archetype cards, representing the significant life lessons and karmic influences governing your path."
        />
      </section>
    </div>
  );
}

function InfoCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="surface-container rounded-xl p-8 flex gap-6 items-start transition-colors hover:bg-surface-container-high">
      <div className="bg-primary-container p-4 rounded-xl text-primary">
        {icon}
      </div>
      <div>
        <h3 className="font-headline text-2xl font-bold mb-2 text-primary">{title}</h3>
        <p className="text-on-surface-variant leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
