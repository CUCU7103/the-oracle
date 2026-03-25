import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Mail, Lock, Chrome } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useFingerprint } from '../hooks/useFingerprint';
import { supabase } from '../lib/supabaseClient';

interface AuthModalProps {
  reason: 'free_limit' | 'credits' | 'manual';
  onClose: () => void;
}

export default function AuthModal({ reason, onClose }: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const { signInWithEmail, signUpWithEmail, signInWithGoogle } = useAuth();
  const { fingerprint } = useFingerprint();

  const reasonMessage: Record<string, string> = {
    free_limit: 'You\'ve used all 3 free readings. Sign up to continue your cosmic journey.',
    credits: 'You need credits to continue. Sign in to purchase more.',
    manual: 'Sign in to save your readings and unlock the full experience.',
  };

  // 로그인/회원가입 후 비회원 리딩을 계정에 연결
  const linkReadings = async () => {
    if (!fingerprint) return;
    try {
      await supabase.rpc('link_readings_to_user', {
        p_user_id: (await supabase.auth.getUser()).data.user?.id,
        p_device_fingerprint: fingerprint,
      });
    } catch {
      // 연결 실패해도 무시 (치명적이지 않음)
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      if (mode === 'signup') {
        await signUpWithEmail(email, password);
      } else {
        await signInWithEmail(email, password);
      }
      await linkReadings();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || '인증에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      await signInWithGoogle();
      // OAuth 리다이렉트이므로 onClose 불필요
    } catch (err: any) {
      setErrorMsg(err.message || 'Google 로그인에 실패했습니다.');
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center px-4"
      >
        {/* 배경 오버레이 */}
        <div
          className="absolute inset-0 bg-background/80 backdrop-blur-md"
          onClick={onClose}
        />

        {/* 모달 */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-md bg-surface-container rounded-2xl border border-outline-variant/20 shadow-2xl overflow-hidden"
        >
          {/* 닫기 버튼 */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-on-surface-variant hover:text-on-surface rounded-lg hover:bg-surface-container-high transition-colors z-10"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="p-8">
            {/* 상단 안내 */}
            <div className="mb-8 text-center">
              <h2 className="font-headline text-3xl font-bold text-secondary mb-3">
                {mode === 'signup' ? 'Join The Oracle' : 'Welcome Back'}
              </h2>
              <p className="text-on-surface-variant text-sm">{reasonMessage[reason]}</p>
            </div>

            {/* Google OAuth */}
            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-surface-container-high text-on-surface rounded-xl font-bold hover:bg-surface-container-highest transition-colors disabled:opacity-50"
            >
              <Chrome className="w-5 h-5" />
              Continue with Google
            </button>

            {/* 구분선 */}
            <div className="flex items-center gap-4 my-6">
              <div className="flex-1 h-px bg-outline-variant/20" />
              <span className="text-on-surface-variant text-xs uppercase tracking-widest">or</span>
              <div className="flex-1 h-px bg-outline-variant/20" />
            </div>

            {/* 이메일/비밀번호 폼 */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  required
                  className="w-full pl-11 pr-4 py-3 bg-surface-container-low border border-outline-variant/20 rounded-xl text-on-surface placeholder-on-surface-variant/50 focus:border-primary/50 focus:outline-none"
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password (min 6 characters)"
                  required
                  minLength={6}
                  className="w-full pl-11 pr-4 py-3 bg-surface-container-low border border-outline-variant/20 rounded-xl text-on-surface placeholder-on-surface-variant/50 focus:border-primary/50 focus:outline-none"
                />
              </div>

              {errorMsg && (
                <p className="text-red-400 text-sm text-center">{errorMsg}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-br from-primary to-primary-container text-on-primary font-bold rounded-xl uppercase tracking-widest text-sm shadow-[0_0_20px_rgba(149,211,186,0.2)] hover:shadow-[0_0_30px_rgba(149,211,186,0.3)] transition-all disabled:opacity-50"
              >
                {loading ? 'Loading...' : mode === 'signup' ? 'Create Account' : 'Sign In'}
              </button>
            </form>

            {/* 모드 전환 */}
            <p className="mt-6 text-center text-on-surface-variant text-sm">
              {mode === 'signup' ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button
                onClick={() => {
                  setMode(mode === 'signup' ? 'signin' : 'signup');
                  setErrorMsg('');
                }}
                className="text-primary font-bold hover:underline"
              >
                {mode === 'signup' ? 'Sign In' : 'Sign Up'}
              </button>
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
