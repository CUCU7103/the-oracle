import { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Zap, Crown, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../contexts/AuthContext';

const PACKS = [
  {
    id: 'starter',
    name: 'Starter',
    credits: 10,
    price: '$4.99',
    pricePerCredit: '$0.50',
    icon: Sparkles,
    popular: false,
  },
  {
    id: 'explorer',
    name: 'Explorer',
    credits: 30,
    price: '$9.99',
    pricePerCredit: '$0.33',
    icon: Zap,
    popular: true,
  },
  {
    id: 'oracle',
    name: 'Oracle',
    credits: 100,
    price: '$24.99',
    pricePerCredit: '$0.25',
    icon: Crown,
    popular: false,
  },
];

export default function CreditStore() {
  const [loadingPack, setLoadingPack] = useState<string | null>(null);
  const { isAuthenticated } = useAuth();

  // URL 파라미터로 결제 결과 확인
  const params = new URLSearchParams(window.location.search);
  const paymentSuccess = params.get('success') === 'true';
  const paymentCanceled = params.get('canceled') === 'true';

  const handlePurchase = async (packId: string) => {
    if (!isAuthenticated) return;
    setLoadingPack(packId);

    try {
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { pack_type: packId },
      });

      if (error) throw error;
      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      console.error('결제 세션 생성 실패:', err);
    } finally {
      setLoadingPack(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 pt-12 pb-32">
      <section className="text-center mb-16">
        <p className="font-label text-secondary text-xs font-bold uppercase tracking-[0.2em] mb-4">
          Cosmic Credits
        </p>
        <h1 className="font-headline text-5xl md:text-6xl font-bold tracking-tight text-on-surface mb-4">
          Fuel Your Journey
        </h1>
        <p className="text-on-surface-variant max-w-lg mx-auto">
          Each reading consumes one credit. Choose the pack that aligns with your celestial appetite.
        </p>
      </section>

      {/* 결제 결과 메시지 */}
      {paymentSuccess && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 p-4 bg-primary-container/30 border border-primary/20 rounded-xl text-center"
        >
          <p className="text-primary font-bold">Credits added successfully! Your cosmic journey continues.</p>
        </motion.div>
      )}
      {paymentCanceled && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 p-4 bg-secondary-container/30 border border-secondary/20 rounded-xl text-center"
        >
          <p className="text-secondary font-bold">Payment canceled. The stars await your return.</p>
        </motion.div>
      )}

      {/* 크레딧 팩 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PACKS.map((pack) => {
          const Icon = pack.icon;
          return (
            <motion.div
              key={pack.id}
              whileHover={{ y: -8 }}
              className={cn(
                "relative bg-surface-container rounded-2xl p-8 border transition-all",
                pack.popular
                  ? "border-secondary emerald-glow-active"
                  : "border-outline-variant/15 hover:border-primary/30"
              )}
            >
              {pack.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-secondary text-on-secondary px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
                  Most Popular
                </div>
              )}

              <div className="text-center">
                <div className={cn(
                  "w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center",
                  pack.popular ? "bg-secondary/20 text-secondary" : "bg-primary-container text-primary"
                )}>
                  <Icon className="w-8 h-8" />
                </div>

                <h3 className="font-headline text-2xl font-bold text-on-surface mb-2">{pack.name}</h3>
                <p className="text-4xl font-headline font-bold text-primary mb-1">{pack.credits}</p>
                <p className="text-on-surface-variant text-sm mb-1">credits</p>
                <p className="text-secondary font-bold text-2xl mb-1">{pack.price}</p>
                <p className="text-on-surface-variant text-xs mb-8">{pack.pricePerCredit} per reading</p>

                <button
                  onClick={() => handlePurchase(pack.id)}
                  disabled={!isAuthenticated || loadingPack !== null}
                  className={cn(
                    "w-full py-3 rounded-xl font-bold uppercase tracking-widest text-sm transition-all",
                    pack.popular
                      ? "bg-secondary text-on-secondary hover:shadow-[0_0_20px_rgba(233,195,73,0.3)]"
                      : "bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary",
                    (!isAuthenticated || loadingPack !== null) && "opacity-50 cursor-not-allowed"
                  )}
                >
                  {loadingPack === pack.id ? (
                    <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                  ) : (
                    'Purchase'
                  )}
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {!isAuthenticated && (
        <p className="text-center text-on-surface-variant mt-8 text-sm">
          Sign in to purchase credits.
        </p>
      )}
    </div>
  );
}
