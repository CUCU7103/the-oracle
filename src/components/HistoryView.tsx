import { motion } from 'motion/react';
import { Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import { useReadingsHistory } from '../hooks/useReadingsHistory';

export default function HistoryView() {
  const { isAuthenticated } = useAuth();
  const { readings, isLoading } = useReadingsHistory();

  return (
    <div className="min-h-screen pb-32 bg-gradient-to-b from-surface-container-low to-background">
      <section className="px-6 pt-12 pb-8 relative overflow-hidden">
        <div className="max-w-4xl mx-auto">
          <p className="font-label text-secondary text-[10px] font-bold uppercase tracking-[0.2em] mb-2">Chronicles of the Unseen</p>
          <h1 className="font-headline text-5xl md:text-6xl font-bold tracking-tight text-on-surface mb-4">Archive of Fate</h1>
          <p className="text-on-surface-variant max-w-xl leading-relaxed">Your journey through the celestial veil, meticulously preserved in the halls of cosmic memory.</p>
        </div>
        <div className="absolute -top-10 -right-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
      </section>

      {/* 비회원 안내 */}
      {!isAuthenticated && (
        <div className="max-w-4xl mx-auto px-6 py-16 text-center">
          <p className="text-on-surface-variant text-lg mb-2">Sign in to view your reading history.</p>
          <p className="text-on-surface-variant/60 text-sm">Your past readings will appear here once you create an account.</p>
        </div>
      )}

      {/* 로딩 */}
      {isAuthenticated && isLoading && (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      )}

      {/* 빈 상태 */}
      {isAuthenticated && !isLoading && readings.length === 0 && (
        <div className="max-w-4xl mx-auto px-6 py-16 text-center">
          <p className="text-on-surface-variant text-lg mb-2">No readings yet.</p>
          <p className="text-on-surface-variant/60 text-sm">Your cosmic journey begins with your first reading.</p>
        </div>
      )}

      {/* 리딩 기록 타임라인 */}
      {isAuthenticated && !isLoading && readings.length > 0 && (
        <div className="max-w-4xl mx-auto px-6 relative">
          <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-secondary/30 to-transparent -translate-x-1/2 hidden md:block" />

          <div className="space-y-16 relative">
            {readings.map((reading, idx) => (
              <motion.article
                key={reading.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className={cn(
                  "relative grid grid-cols-1 md:grid-cols-2 gap-8 items-center",
                  idx % 2 === 1 && "md:flex-row-reverse"
                )}
              >
                <div className={cn(
                  "group",
                  idx % 2 === 0 ? "md:text-right md:pr-12" : "md:text-left md:pl-12 order-2"
                )}>
                  <div className={cn(
                    "mb-2 flex items-center gap-3",
                    idx % 2 === 0 ? "md:justify-end" : "md:justify-start"
                  )}>
                    <span className="bg-primary-container text-on-primary-container text-[9px] px-2 py-0.5 font-bold tracking-widest uppercase rounded">{reading.category}</span>
                    <span className="text-secondary/60 text-xs font-medium">{reading.date}, {reading.time}</span>
                  </div>
                  <h2 className="font-headline text-2xl text-on-surface group-hover:text-primary transition-colors cursor-pointer">{reading.title}</h2>
                  <p className="mt-3 text-on-surface-variant text-sm leading-relaxed">{reading.summary}</p>
                </div>

                <div className={cn(
                  "relative flex items-center",
                  idx % 2 === 1 && "order-1"
                )}>
                  <div className="absolute -left-[33px] md:left-1/2 w-4 h-4 rounded-full bg-secondary border-4 border-background z-10 hidden md:block -translate-x-1/2" />
                  <div className={cn(
                    "bg-surface-container p-4 rounded-xl flex gap-4 hover:bg-surface-container-high transition-all duration-300 w-full border border-outline-variant/10",
                    idx % 2 === 0 ? "md:ml-12" : "md:mr-12 flex-row-reverse text-right"
                  )}>
                    <div className="w-20 h-32 rounded-lg overflow-hidden flex-shrink-0 border border-secondary/20 relative group">
                      <img
                        src={reading.card.imageUrl}
                        alt={reading.card.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-secondary/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="flex flex-col justify-center">
                      <p className="text-[10px] font-bold text-secondary uppercase tracking-widest mb-1">Key Arcana</p>
                      <h3 className="font-headline text-lg text-on-surface">{reading.card.name}</h3>
                      <div className={cn("flex gap-1 mt-2", idx % 2 === 1 && "justify-end")}>
                        <span className="w-1 h-1 rounded-full bg-primary" />
                        <span className="w-1 h-1 rounded-full bg-primary/30" />
                        <span className="w-1 h-1 rounded-full bg-primary/30" />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
