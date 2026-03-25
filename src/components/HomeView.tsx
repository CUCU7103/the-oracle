import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Wand2, Brain, Library, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { getRandomCards } from '../constants/cards';
import { useCreateReading } from '../hooks/useCreateReading';
import type { TarotCard, ReadingData } from '../types';

interface HomeViewProps {
  onReadingComplete: (reading: ReadingData) => void;
  onAuthRequired?: (reason: 'free_limit' | 'credits') => void;
}

export default function HomeView({ onReadingComplete, onAuthRequired }: HomeViewProps) {
  const [cards] = useState<TarotCard[]>(() => getRandomCards(3));
  const [selectedCard, setSelectedCard] = useState<number | null>(1);
  const [question, setQuestion] = useState('');
  const { createReading, isLoading, error } = useCreateReading();

  const handleReveal = async () => {
    if (selectedCard === null) return;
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

      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 mb-20 relative">
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

        {cards.map((card, idx) => (
          <motion.div
            key={card.id}
            whileHover={{ y: -16 }}
            onClick={() => !isLoading && setSelectedCard(idx)}
            className="group cursor-pointer"
          >
            <div className={cn(
              "aspect-[2/3.5] bg-surface-container rounded-xl overflow-hidden relative border transition-all duration-500",
              selectedCard === idx ? "border-2 border-secondary emerald-glow-active -translate-y-6" : "border-outline-variant/15 opacity-60 hover:opacity-100",
              isLoading && "pointer-events-none opacity-40"
            )}>
              <img
                src={card.imageUrl}
                alt={card.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
              {selectedCard === idx && (
                <div className="absolute top-4 right-4 bg-secondary text-on-secondary-container rounded-full p-1 shadow-lg">
                  <Check className="w-4 h-4" />
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </section>

      <div className="flex flex-col items-center gap-4 mb-24">
        <motion.button
          whileHover={!isLoading ? { scale: 1.05 } : {}}
          whileTap={!isLoading ? { scale: 0.95 } : {}}
          onClick={handleReveal}
          disabled={isLoading || selectedCard === null}
          className={cn(
            "bg-gradient-to-br from-primary to-primary-container px-12 py-5 rounded-md font-label font-bold text-on-primary uppercase tracking-[0.3em] shadow-[0_0_30px_rgba(149,211,186,0.3)] flex items-center gap-4",
            (isLoading || selectedCard === null) && "opacity-60 cursor-not-allowed"
          )}
        >
          {isLoading ? (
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
