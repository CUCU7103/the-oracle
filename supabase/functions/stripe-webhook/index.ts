import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import Stripe from 'https://esm.sh/stripe@14?target=deno';

serve(async (req) => {
  try {
    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, {
      apiVersion: '2024-12-18.acacia',
    });

    // raw body 읽기 (시그니처 검증용)
    const body = await req.text();
    const signature = req.headers.get('stripe-signature');

    if (!signature) {
      return new Response('Missing stripe-signature header', { status: 400 });
    }

    // Stripe 시그니처 검증
    const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')!;
    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err) {
      console.error('Webhook 시그니처 검증 실패:', err.message);
      return new Response(`Webhook Error: ${err.message}`, { status: 400 });
    }

    // checkout.session.completed 이벤트 처리
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const { user_id, credits, pack_type } = session.metadata || {};

      if (!user_id || !credits) {
        console.error('메타데이터 누락:', session.metadata);
        return new Response('Missing metadata', { status: 400 });
      }

      const creditAmount = parseInt(credits, 10);
      const supabaseAdmin = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      );

      // 중복 처리 방지: stripe_session_id로 기존 기록 확인
      const { data: existing } = await supabaseAdmin
        .from('credit_transactions')
        .select('id')
        .eq('stripe_session_id', session.id)
        .single();

      if (existing) {
        console.log('이미 처리된 세션:', session.id);
        return new Response(JSON.stringify({ received: true, duplicate: true }), {
          headers: { 'Content-Type': 'application/json' },
        });
      }

      // 결제 내역 저장
      const { error: txError } = await supabaseAdmin
        .from('credit_transactions')
        .insert({
          user_id,
          amount: creditAmount,
          stripe_session_id: session.id,
          stripe_payment_intent_id: session.payment_intent as string,
          status: 'completed',
        });

      if (txError) {
        console.error('credit_transactions INSERT 실패:', txError);
        return new Response('DB Error', { status: 500 });
      }

      // 크레딧 충전 (원자적 업데이트)
      const { error: rpcError } = await supabaseAdmin.rpc('increment_credits', {
        p_user_id: user_id,
        p_amount: creditAmount,
      });

      if (rpcError) {
        console.error('크레딧 충전 실패:', rpcError);
        return new Response('Credit increment failed', { status: 500 });
      }

      console.log(`크레딧 충전 완료: user=${user_id}, credits=+${creditAmount}`);
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('stripe-webhook 에러:', error);
    return new Response(`Webhook Error: ${error.message}`, { status: 500 });
  }
});
