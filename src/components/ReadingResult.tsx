import { motion } from 'motion/react';
import { Star, Moon, Droplets, Diamond, Sparkles, Instagram } from 'lucide-react';
import type { ReadingData } from '../types';

interface ReadingResultProps {
  reading: ReadingData;
}

export default function ReadingResult({ reading }: ReadingResultProps) {
  const { card, interpretation } = reading;

  return (
    <div className="pb-32">
      <section className="relative px-6 pt-12 lg:pt-24 max-w-7xl mx-auto overflow-hidden">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-7 order-2 lg:order-1 relative z-10"
          >
            <p className="font-label text-secondary font-bold uppercase tracking-[0.2em] text-xs mb-4">{card.arcana}</p>
            <h1 className="font-headline text-5xl lg:text-7xl font-bold text-secondary leading-tight mb-8 tracking-tighter">
              {card.name}
            </h1>
            <div className="space-y-6 max-w-xl">
              <p className="text-2xl lg:text-3xl font-headline italic text-primary leading-relaxed">
                "{interpretation.title}"
              </p>
              <p className="text-on-surface-variant text-lg leading-relaxed">
                {interpretation.interpretation}
              </p>
            </div>
            <div className="mt-12 flex flex-col sm:flex-row gap-6">
              <div className="flex-1 p-8 rounded-xl bg-surface-container-low border-l-4 border-secondary">
                <h3 className="font-label text-secondary uppercase tracking-widest text-xs mb-2">Core Essence</h3>
                <p className="font-headline text-xl text-on-surface">{interpretation.essence}</p>
              </div>
              <div className="flex-1 p-8 rounded-xl bg-surface-container-low border-l-4 border-primary">
                <h3 className="font-label text-primary uppercase tracking-widest text-xs mb-2">Daily Mantra</h3>
                <p className="font-headline text-xl text-on-surface">{interpretation.mantra}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="lg:col-span-5 order-1 lg:order-2 flex justify-center lg:justify-end"
          >
            <div className="relative group">
              <div className="absolute inset-0 bg-primary/20 blur-[80px] rounded-full scale-110 group-hover:scale-125 transition-transform duration-700" />
              <div className="relative w-72 lg:w-96 aspect-[2/3] bg-surface-container-highest rounded-2xl overflow-hidden shadow-[0px_40px_80px_rgba(0,0,0,0.6)] border-[12px] border-secondary-container">
                <img
                  src={card.imageUrl}
                  alt={card.name}
                  className="w-full h-full object-cover mix-blend-lighten opacity-90"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 border-[2px] border-secondary/30 pointer-events-none m-4" />
                <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-primary-container/60 to-transparent" />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 질문 표시 */}
      {reading.question && (
        <section className="mt-12 px-6 max-w-7xl mx-auto">
          <div className="bg-surface-container-low rounded-2xl p-8 border border-outline-variant/10">
            <h3 className="font-label text-primary uppercase tracking-widest text-xs mb-3">Your Question</h3>
            <p className="text-on-surface text-lg italic font-headline">"{reading.question}"</p>
          </div>
        </section>
      )}

      {/* Instagram 공유 */}
      <section className="mt-12 px-6 max-w-7xl mx-auto">
        <div className="bg-surface-container-low rounded-3xl p-8 lg:p-16 relative overflow-hidden">
          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12">
            <div className="max-w-md">
              <h2 className="font-headline text-4xl text-on-surface mb-4">Manifest with your tribe</h2>
              <p className="text-on-surface-variant mb-8 text-lg">Your fate is written in the stars, but your legacy is built through connection. Share your alignment with the collective.</p>
              <button className="flex items-center gap-3 px-8 py-4 bg-primary-container text-primary rounded-xl font-bold hover:bg-primary hover:text-on-primary transition-all group shadow-lg">
                <Instagram className="w-5 h-5" />
                SHARE TO INSTAGRAM
              </button>
            </div>

            <div className="w-64 aspect-[9/16] bg-surface-container rounded-2xl p-4 shadow-2xl relative border border-outline-variant/10">
              <div className="absolute top-4 left-4 right-4 flex justify-between items-center h-1 bg-on-surface/20 rounded-full overflow-hidden">
                <div className="w-1/3 h-full bg-primary" />
              </div>
              <div className="mt-8 flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-secondary" />
                <div className="h-2 w-16 bg-on-surface/30 rounded" />
              </div>
              <div className="mt-12 space-y-4">
                <div className="w-full aspect-square rounded-lg bg-surface-container-highest flex items-center justify-center border border-secondary/20">
                  <Star className="w-12 h-12 text-secondary fill-secondary" />
                </div>
                <div className="h-4 w-3/4 bg-primary/20 rounded" />
                <div className="h-4 w-1/2 bg-on-surface/10 rounded" />
              </div>
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-4/5 h-10 bg-primary-container rounded-full flex items-center justify-center text-[10px] font-bold tracking-widest text-primary">
                VIEW MY READING
              </div>
            </div>
          </div>
          <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-primary/5 blur-[120px] rounded-full" />
        </div>
      </section>

      {/* Celestial Alignment - AI 해석 데이터 사용 */}
      <section className="mt-24 px-6 max-w-7xl mx-auto">
        <h2 className="font-label text-secondary uppercase tracking-[0.3em] text-sm mb-12 text-center">Celestial Alignment</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-surface-container p-8 rounded-2xl hover:bg-surface-container-high transition-colors">
            <Moon className="w-6 h-6 text-secondary mb-4" />
            <h3 className="font-headline text-2xl text-on-surface mb-2">Lunar Influence</h3>
            <p className="text-on-surface-variant">{interpretation.lunar_influence}</p>
          </div>
          <div className="bg-surface-container p-8 rounded-2xl hover:bg-surface-container-high transition-colors flex flex-col justify-between">
            <div>
              <Droplets className="w-6 h-6 text-primary mb-4" />
              <h3 className="font-headline text-2xl text-on-surface mb-2">Element</h3>
            </div>
            <p className="text-on-surface-variant font-bold text-4xl text-primary">{interpretation.element}</p>
          </div>
          <div className="bg-surface-container p-8 rounded-2xl hover:bg-surface-container-high transition-colors">
            <Diamond className="w-6 h-6 text-secondary mb-4" />
            <h3 className="font-headline text-2xl text-on-surface mb-2">Crystal Pairing</h3>
            <p className="text-on-surface-variant">{interpretation.crystal}</p>
          </div>
          <div className="md:col-span-2 bg-surface-container p-8 rounded-2xl hover:bg-surface-container-high transition-colors flex flex-col md:flex-row gap-8 items-center">
            <div className="flex-1">
              <h3 className="font-headline text-2xl text-on-surface mb-2">Deep Reflection</h3>
              <p className="text-on-surface-variant">{interpretation.reflection}</p>
            </div>
            <div className="w-full md:w-32 aspect-square rounded-full bg-surface-container-highest border-4 border-primary/20 flex items-center justify-center">
              <Sparkles className="w-10 h-10 text-primary" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
