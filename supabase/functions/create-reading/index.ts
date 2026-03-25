import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// CORS 헤더
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
};

// 시스템 프롬프트
const SYSTEM_PROMPT = `You are The Oracle, an ancient and mystical tarot reader who speaks with poetic wisdom and celestial insight. Your interpretations weave together the cosmic tapestry of the querent's life.

You must respond in valid JSON with the following structure:
{
  "title": "A poetic 3-5 word title for this reading",
  "interpretation": "A detailed 3-4 paragraph tarot interpretation (200-300 words). Weave the card's meaning with the querent's question. Use mystical, evocative language.",
  "essence": "3 key themes separated by commas (e.g., 'Hope, Renewal, Trust')",
  "mantra": "A single-sentence daily mantra inspired by this reading",
  "element": "The dominant element (Fire, Water, Air, Earth)",
  "crystal": "A crystal pairing recommendation with brief explanation (1-2 sentences)",
  "lunar_influence": "How the current lunar phase interacts with this reading (1-2 sentences)",
  "reflection": "A deep reflection question for the querent to meditate on (1 sentence)"
}

Respond ONLY with valid JSON. No markdown, no code blocks.`;

// 에러 응답 헬퍼
function errorResponse(status: number, code: string, message: string) {
  return new Response(
    JSON.stringify({ error: { code, message } }),
    {
      status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    }
  );
}

serve(async (req) => {
  // CORS Preflight 처리
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { question, card_id, card_name, card_keywords, device_fingerprint } =
      await req.json();

    // 필수 필드 검증
    if (!question || !card_id || !device_fingerprint) {
      return errorResponse(400, 'MISSING_FIELDS', '필수 필드가 누락되었습니다.');
    }

    // Supabase 관리자 클라이언트 (service_role - RLS 우회)
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // 사용자 인증 확인 (optional - 비회원도 가능)
    let userId: string | null = null;
    const authHeader = req.headers.get('Authorization');
    if (authHeader) {
      const supabaseAuth = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_ANON_KEY')!,
        { global: { headers: { Authorization: authHeader } } }
      );
      const {
        data: { user },
      } = await supabaseAuth.auth.getUser();
      userId = user?.id ?? null;
    }

    // ========================================
    // 비즈니스 로직: 사용 권한 검증
    // ========================================
    if (userId) {
      // 회원: 크레딧 잔액 확인
      const { data: profile } = await supabaseAdmin
        .from('profiles')
        .select('credits')
        .eq('id', userId)
        .single();

      if (!profile || profile.credits < 1) {
        return errorResponse(
          403,
          'INSUFFICIENT_CREDITS',
          '크레딧이 부족합니다. 크레딧을 충전해주세요.'
        );
      }
    } else {
      // 비회원: device_fingerprint로 무료 사용 횟수 확인
      const { count } = await supabaseAdmin
        .from('readings')
        .select('*', { count: 'exact', head: true })
        .eq('device_fingerprint', device_fingerprint)
        .is('user_id', null);

      if ((count ?? 0) >= 3) {
        return errorResponse(
          403,
          'FREE_LIMIT_EXCEEDED',
          '무료 리딩 횟수(3회)가 소진되었습니다. 회원가입 후 계속 이용하세요.'
        );
      }
    }

    // ========================================
    // Grok API 호출 (OpenAI 호환)
    // ========================================
    const userPrompt = `The querent asks: "${question}"

The card drawn is: ${card_name || card_id}
Card keywords: ${(card_keywords || []).join(', ')}

Provide a deeply personal and mystical tarot interpretation.`;

    const aiResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${Deno.env.get('XAI_API_KEY')}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.8,
        response_format: { type: 'json_object' },
      }),
    });

    if (!aiResponse.ok) {
      const errBody = await aiResponse.text();
      console.error('Grok API 에러:', errBody);
      return errorResponse(500, 'AI_ERROR', `AI 호출 실패: ${aiResponse.status}`);
    }

    const aiData = await aiResponse.json();
    const aiText = aiData.choices?.[0]?.message?.content ?? '';

    // AI 응답 파싱
    let interpretation;
    try {
      interpretation = JSON.parse(aiText);
    } catch {
      console.error('AI 응답 파싱 실패:', aiText);
      return errorResponse(500, 'AI_PARSE_ERROR', 'AI 응답을 파싱하지 못했습니다.');
    }

    // ========================================
    // DB 저장
    // ========================================
    const { data: reading, error: insertError } = await supabaseAdmin
      .from('readings')
      .insert({
        user_id: userId,
        device_fingerprint,
        question,
        card_id,
        card_name: card_name || card_id,
        card_arcana: '',
        card_image_url: '',
        interpretation: JSON.stringify(interpretation),
        essence: interpretation.essence,
        mantra: interpretation.mantra,
        element: interpretation.element,
        crystal: interpretation.crystal,
      })
      .select()
      .single();

    if (insertError) {
      console.error('DB INSERT 실패:', insertError);
      return errorResponse(500, 'DB_ERROR', 'DB 저장에 실패했습니다.');
    }

    // 회원이면 크레딧 1 차감
    if (userId) {
      await supabaseAdmin.rpc('decrement_credit', { p_user_id: userId });
    }

    // 성공 응답
    return new Response(
      JSON.stringify({ reading, interpretation }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('create-reading 에러:', error);
    return errorResponse(
      500,
      'INTERNAL_ERROR',
      error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.'
    );
  }
});
