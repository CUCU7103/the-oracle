# The Oracle - 타로 리딩 애플리케이션 PRD

## 프로젝트 개요

The Oracle은 AI 기반 타로 리딩 웹 애플리케이션이다. 사용자가 질문을 입력하고 카드를 선택하면 Gemini API를 통해 맞춤형 타로 해석을 제공한다. 프론트엔드(React + TypeScript + Vite + Tailwind CSS v4 + Motion)와 디자인은 완성된 상태이며, 백엔드로 Supabase를 연동하여 실제 동작하는 MVP를 완성한다.

## 비즈니스 모델

- **프리미엄 모델**: 비회원 3회 무료 체험 → 회원가입 → 크레딧 팩 구매
- **결제**: Stripe 기반 크레딧 팩 (건당 과금이 아닌 묶음 구매)
- **목표**: 빠른 출시 → 사용자 피드백 수집 → 반복 개선

## 기술 스택

- **프론트엔드**: React 19, TypeScript, Vite, Tailwind CSS v4, Motion (Framer Motion)
- **백엔드**: Supabase (Auth, PostgreSQL, Edge Functions, RLS)
- **AI**: Google Gemini API (@google/genai)
- **결제**: Stripe (Checkout Session + Webhook)
- **배포**: Vercel

## 아키텍처

```
사용자 → React (Vercel) → Supabase (Auth + DB + RLS) → Gemini API
                        → Stripe (크레딧 결제)
```

- 별도 백엔드 서버 없이 Serverless 구조
- Supabase Edge Functions (Deno)로 서버 로직 처리
- Gemini API 키, Stripe 시크릿 키는 Edge Function 환경변수에만 저장

## 사용자 흐름

### 핵심 퍼널
1. 첫 방문 → 질문 입력 + 카드 3장 중 1장 선택 → AI 리딩 결과 표시 (무료 3회, device fingerprint 추적)
2. 3회 소진 → 회원가입 유도 모달 표시 (이메일/비밀번호 또는 Google 소셜 로그인)
3. 가입 완료 → 크레딧 구매 페이지 → Stripe Checkout → 크레딧 충전
4. 크레딧 보유 상태에서 리딩 사용 (1회 = 1크레딧 차감)

### 비회원 → 회원 전환 시
- 기존 device_fingerprint 기반 리딩 기록을 회원 계정에 연결

## 데이터베이스 스키마

### profiles 테이블
- `id`: uuid (PK, auth.users.id 참조)
- `display_name`: text
- `credits`: integer (기본값 0)
- `created_at`: timestamptz (기본값 now())

### readings 테이블
- `id`: uuid (PK, gen_random_uuid())
- `user_id`: uuid (nullable, FK → profiles.id)
- `device_fingerprint`: text (비회원 무료 횟수 추적용)
- `question`: text (사용자 질문)
- `card_id`: text (선택한 카드 식별자)
- `interpretation`: text (Gemini AI 해석 결과)
- `card_name`: text (카드 이름)
- `card_arcana`: text (카드 아르카나)
- `card_image_url`: text (카드 이미지 URL)
- `created_at`: timestamptz (기본값 now())

### credit_transactions 테이블
- `id`: uuid (PK, gen_random_uuid())
- `user_id`: uuid (FK → profiles.id)
- `amount`: integer (구매한 크레딧 수)
- `stripe_session_id`: text (Stripe 세션 ID)
- `stripe_payment_intent_id`: text
- `status`: text ('completed', 'pending', 'failed')
- `created_at`: timestamptz (기본값 now())

### RLS 정책
- profiles: 본인 프로필만 읽기/수정 가능
- readings: 본인 리딩만 읽기 가능, 삽입은 Edge Function을 통해서만
- credit_transactions: 본인 거래 내역만 읽기 가능

## Supabase Edge Functions

### 1. create-reading
- **트리거**: 사용자가 "Reveal Fate" 버튼 클릭
- **입력**: question (text), card_id (text), device_fingerprint (text), user_id (optional)
- **처리 로직**:
  1. 무료 횟수 확인: device_fingerprint로 readings 테이블 조회 → 3회 이상이면 로그인 요구
  2. 회원인 경우 크레딧 확인 → 부족하면 구매 유도
  3. 카드 정보 + 사용자 질문으로 Gemini API 프롬프트 구성
  4. Gemini API 호출 → 타로 해석 생성
  5. readings 테이블에 저장
  6. 회원이면 크레딧 1 차감
- **출력**: 카드 정보 + AI 해석 결과

### 2. create-checkout
- **트리거**: 사용자가 크레딧 팩 선택
- **입력**: pack_type ('starter' | 'explorer' | 'oracle'), user_id
- **처리 로직**:
  1. 인증 확인 (로그인 필수)
  2. 팩 타입에 따른 Stripe Price ID 매핑
  3. Stripe Checkout Session 생성 (success_url, cancel_url 포함)
- **출력**: Stripe Checkout URL

### 3. stripe-webhook
- **트리거**: Stripe에서 webhook 호출 (checkout.session.completed)
- **처리 로직**:
  1. Stripe 시그니처 검증
  2. 세션 메타데이터에서 user_id, pack_type 추출
  3. credit_transactions 테이블에 기록
  4. profiles 테이블의 credits 증가
- **출력**: 200 OK

## 크레딧 팩 구성

| 팩 이름 | 횟수 | 가격 | 회당 단가 |
|---------|------|------|-----------|
| Starter | 10회 | $4.99 | $0.50 |
| Explorer | 30회 | $9.99 | $0.33 |
| Oracle | 100회 | $24.99 | $0.25 |

## 프론트엔드 변경사항

### 신규 컴포넌트
- **AuthModal**: 로그인/회원가입 모달 (3회 소진 시 또는 수동 트리거)
- **CreditStore**: 크레딧 팩 선택 및 구매 페이지
- **CreditBadge**: 헤더에 잔여 크레딧 표시 배지

### 기존 컴포넌트 수정
- **HomeView**: 질문 입력 텍스트 필드 추가, 카드 선택 후 create-reading Edge Function 호출
- **ReadingResult**: 하드코딩 데이터 → API 응답 기반 동적 렌더링
- **HistoryView**: 하드코딩 READINGS_HISTORY → Supabase에서 본인 리딩 이력 조회
- **Layout**: 헤더에 로그인 상태/크레딧 배지 표시, 설정 버튼 기능 연결
- **FateView**: "Reveal Your Fate" 버튼에 실제 리딩 기능 연결

### 상태 관리
- Supabase Auth 상태를 React Context로 관리
- 크레딧 잔액, 무료 횟수 등 전역 상태 관리
- device fingerprint는 로컬스토리지 + 브라우저 특성 조합으로 생성

## 보안 요구사항

- Gemini API 키: Edge Function 환경변수에만 저장 (클라이언트 노출 금지)
- Stripe Secret Key: Edge Function 환경변수에만 저장
- Stripe Webhook: 시그니처 검증 필수
- RLS: 모든 테이블에 Row Level Security 활성화
- device fingerprint: 서버에서 검증하여 조작 방지
- CORS: Vercel 도메인만 허용

## 타로 카드 데이터

현재 types.ts에 4장의 카드가 하드코딩되어 있다. MVP에서는 Major Arcana 22장을 기본 데이터셋으로 확장한다.
- 카드 데이터는 프론트엔드 상수로 유지 (DB에 넣지 않음)
- AI 해석 시 카드의 기본 의미를 프롬프트에 포함

## Gemini AI 프롬프트 설계

리딩 해석을 위한 프롬프트 구성:
- 시스템 프롬프트: 신비로운 타로 리더 페르소나 설정
- 사용자 질문 포함
- 선택한 카드의 이름, 아르카나, 기본 의미 포함
- 출력 형식: 해석(interpretation), 핵심 에센스(essence), 일일 만트라(mantra), 원소(element), 크리스탈 페어링(crystal) 등 구조화된 JSON 응답

## 배포

- **Vercel**: React 앱 빌드 및 호스팅
- **Supabase**: 클라우드 인스턴스 (무료 티어로 시작)
- **환경변수**: Vercel에 SUPABASE_URL, SUPABASE_ANON_KEY 설정
- **도메인**: 추후 커스텀 도메인 연결

## MVP 범위 외 (추후 고려)

- 다국어 지원 (한국어/영어)
- Minor Arcana 카드 확장 (56장)
- 스프레드 종류 추가 (켈틱 크로스 등)
- 리딩 공유 기능 (SNS 공유 이미지 생성)
- 푸시 알림 ("오늘의 카드를 확인하세요")
- 리딩 통계/분석 대시보드
