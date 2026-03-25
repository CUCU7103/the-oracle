import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import Stripe from 'https://esm.sh/stripe@14?target=deno';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
};

// 크레딧 팩 설정 — Stripe Price ID는 대시보드에서 생성 후 교체 필요
const PACK_CONFIG: Record<string, { priceId: string; credits: number }> = {
  starter: { priceId: Deno.env.get('STRIPE_PRICE_STARTER') || 'price_starter', credits: 10 },
  explorer: { priceId: Deno.env.get('STRIPE_PRICE_EXPLORER') || 'price_explorer', credits: 30 },
  oracle: { priceId: Deno.env.get('STRIPE_PRICE_ORACLE') || 'price_oracle', credits: 100 },
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { pack_type } = await req.json();

    // 팩 타입 검증
    const pack = PACK_CONFIG[pack_type];
    if (!pack) {
      return new Response(
        JSON.stringify({ error: { code: 'INVALID_PACK', message: '유효하지 않은 팩입니다.' } }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 인증 확인 (필수)
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: { code: 'LOGIN_REQUIRED', message: '로그인이 필요합니다.' } }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseAuth = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );
    const { data: { user } } = await supabaseAuth.auth.getUser();

    if (!user) {
      return new Response(
        JSON.stringify({ error: { code: 'LOGIN_REQUIRED', message: '유효하지 않은 세션입니다.' } }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Stripe Checkout Session 생성
    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, {
      apiVersion: '2024-12-18.acacia',
    });

    const appUrl = Deno.env.get('APP_URL') || 'http://localhost:3000';

    const session = await stripe.checkout.sessions.create({
      line_items: [{ price: pack.priceId, quantity: 1 }],
      mode: 'payment',
      success_url: `${appUrl}?screen=store&success=true`,
      cancel_url: `${appUrl}?screen=store&canceled=true`,
      metadata: {
        user_id: user.id,
        pack_type,
        credits: pack.credits.toString(),
      },
    });

    return new Response(
      JSON.stringify({ url: session.url }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('create-checkout 에러:', error);
    return new Response(
      JSON.stringify({ error: { code: 'INTERNAL_ERROR', message: error.message } }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
