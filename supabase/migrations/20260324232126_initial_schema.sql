-- ============================================
-- The Oracle - 초기 데이터베이스 스키마
-- 기존 테이블 제거 후 새로 생성
-- ============================================

-- 기존 테이블 제거 (의존성 역순)
DROP TABLE IF EXISTS credit_transactions CASCADE;
DROP TABLE IF EXISTS readings CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- ============================================
-- 1. profiles 테이블
-- Supabase Auth와 연동되는 사용자 프로필
-- ============================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  credits INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 새 사용자 가입 시 자동으로 프로필 생성하는 트리거
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================
-- 2. readings 테이블
-- 타로 리딩 기록 저장
-- ============================================
CREATE TABLE readings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  device_fingerprint TEXT NOT NULL,
  question TEXT NOT NULL,
  card_id TEXT NOT NULL,
  card_name TEXT NOT NULL,
  card_arcana TEXT NOT NULL,
  card_image_url TEXT,
  interpretation TEXT NOT NULL,
  essence TEXT,
  mantra TEXT,
  element TEXT,
  crystal TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 조회 성능을 위한 인덱스
CREATE INDEX idx_readings_user_id ON readings(user_id);
CREATE INDEX idx_readings_device_fingerprint ON readings(device_fingerprint);
CREATE INDEX idx_readings_created_at ON readings(created_at DESC);

-- ============================================
-- 3. credit_transactions 테이블
-- 크레딧 구매 내역
-- ============================================
CREATE TABLE credit_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  stripe_session_id TEXT UNIQUE,
  stripe_payment_intent_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_credit_transactions_user_id ON credit_transactions(user_id);
CREATE INDEX idx_credit_transactions_stripe_session ON credit_transactions(stripe_session_id);

-- ============================================
-- 4. Row Level Security (RLS) 활성화 및 정책
-- ============================================

-- profiles RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_select_own" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "profiles_update_own" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- readings RLS
ALTER TABLE readings ENABLE ROW LEVEL SECURITY;

-- 회원: 본인 리딩만 조회
CREATE POLICY "readings_select_own" ON readings
  FOR SELECT USING (auth.uid() = user_id);

-- 비회원 + 회원 모두 삽입 허용 (실제 검증은 Edge Function에서 수행)
CREATE POLICY "readings_insert" ON readings
  FOR INSERT WITH CHECK (true);

-- credit_transactions RLS
ALTER TABLE credit_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "credit_transactions_select_own" ON credit_transactions
  FOR SELECT USING (auth.uid() = user_id);

-- ============================================
-- 5. 크레딧 증가 RPC 함수 (원자적 업데이트)
-- ============================================
CREATE OR REPLACE FUNCTION increment_credits(p_user_id UUID, p_amount INTEGER)
RETURNS void AS $$
BEGIN
  UPDATE profiles
  SET credits = credits + p_amount
  WHERE id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 크레딧 차감 RPC 함수 (음수 방지)
CREATE OR REPLACE FUNCTION decrement_credit(p_user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  current_credits INTEGER;
BEGIN
  SELECT credits INTO current_credits
  FROM profiles
  WHERE id = p_user_id
  FOR UPDATE;

  IF current_credits > 0 THEN
    UPDATE profiles SET credits = credits - 1 WHERE id = p_user_id;
    RETURN true;
  ELSE
    RETURN false;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
