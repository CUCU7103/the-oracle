import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { useDailyCard } from '../hooks/useDailyCard';

const CARD_BACK_URL = 'https://lh3.googleusercontent.com/aida-public/AB6AXuBI0GLZXa37rD6DqZPSOOC0dt8YxCjiVf1meN712A1Ludz4A2DPEaaUNkaJT8GVUFtXFNpChkRG0hG1BtRO3pyUP1Cs8QfcytRIohr7OO5k9smIqhswLQU8yhSg9EjYajf1pnKuE29QyPTZ8Qy3SkkgWIqtO-d0j3bheh9L0qPyZ_UbH8TcZqTmJdfREANdOyQ8kWXHVqIJGlQKfT8owWo0xS-6dv4B1WpyAEvGV9miN1-mwgrfFQB92caDLf-9GRwgqbyiKWYO7k0Y';

export default function DailyCardView() {
  const { dailyCard, isRevealed, revealCard } = useDailyCard();
  if (!dailyCard) return null;

  return (
    <div className="max-w-2xl mx-auto px-6 pt-12 pb-32 text-center">
      <p className="font-label text-secondary text-xs font-bold uppercase tracking-[0.2em] mb-4">
        {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
      </p>
      <h1 className="font-headline text-4xl md:text-5xl font-bold text-on-surface mb-8">Today's Card</h1>

      <div className="flex justify-center mb-8">
        <motion.div
          className="relative w-64 aspect-[2/3] rounded-2xl overflow-hidden border-4 border-secondary/30 shadow-2xl"
          whileHover={{ scale: 1.02 }}
        >
          {isRevealed ? (
            <motion.img
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              src={dailyCard.card.imageUrl}
              alt={dailyCard.card.name}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <img src={CARD_BACK_URL} alt="Card Back" className="w-full h-full object-cover opacity-50" referrerPolicy="no-referrer" />
          )}
        </motion.div>
      </div>

      {isRevealed ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <p className="font-label text-secondary uppercase tracking-widest text-xs mb-2">{dailyCard.card.arcana}</p>
          <h2 className="font-headline text-3xl font-bold text-secondary mb-4">{dailyCard.card.name}</h2>
          <p className="text-on-surface-variant leading-relaxed mb-6 max-w-lg mx-auto">{dailyCard.card.description}</p>
          <div className="bg-surface-container-low rounded-xl p-6 border-l-4 border-primary max-w-md mx-auto mb-6">
            <p className="font-label text-primary uppercase tracking-widest text-xs mb-2">Today's Mantra</p>
            <p className="font-headline text-xl text-on-surface italic">{dailyCard.card.mantra}</p>
          </div>
          <div className="flex justify-center gap-2 flex-wrap">
            {dailyCard.card.keywords.map((kw) => (
              <span key={kw} className="px-3 py-1 bg-primary-container/30 text-primary text-xs font-bold rounded-full border border-primary/10">{kw}</span>
            ))}
          </div>
        </motion.div>
      ) : (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={revealCard}
          className="bg-gradient-to-br from-secondary to-secondary-container px-10 py-4 rounded-xl font-label font-bold text-on-secondary uppercase tracking-[0.2em] shadow-[0_0_30px_rgba(233,195,73,0.3)] inline-flex items-center gap-3"
        >
          <Sparkles className="w-5 h-5" />
          Reveal Today's Card
        </motion.button>
      )}
    </div>
  );
}
