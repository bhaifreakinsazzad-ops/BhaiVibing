import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

type Payload = {
  businessType?: string;
  businessName?: string;
  audience?: string;
  district?: string;
  product?: string;
  goal?: string;
  tone?: string;
  language?: string;
  outputType?: string;
  toolId?: string;
  serviceSlug?: string;
  department?: string;
  subject?: string;
};

function buildPrompt(input: Payload) {
  return [
    `Generate 10 premium DhandaBuzz sections in ${input.language || 'Banglish'}.`,
    `Business type: ${input.businessType || 'business'}.`,
    `Business name: ${input.businessName || 'Untitled'}.`,
    `Audience: ${input.audience || 'Bangladesh customers'}.`,
    `District: ${input.district || 'Bangladesh'}.`,
    `Product/service: ${input.product || input.outputType || 'offer'}.`,
    `Goal: ${input.goal || 'growth'}.`,
    `Tone: ${input.tone || 'premium and trustworthy'}.`,
    `Tool: ${input.toolId || 'general'}.`,
    `Department: ${input.department || 'general'}.`,
    `Service: ${input.serviceSlug || 'none'}.`,
    'Return JSON with array: [{key,label,text}].',
  ].join('\n');
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers: { 'Content-Type': 'application/json' } });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  const authHeader = req.headers.get('Authorization') || '';
  const supabase = supabaseUrl && anonKey ? createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authHeader } } }) : null;

  let userId: string | null = null;
  if (supabase && authHeader) {
    const token = authHeader.replace('Bearer ', '');
    const { data } = await supabase.auth.getUser(token);
    userId = data.user?.id || null;
  }

  const payload = (await req.json().catch(() => ({}))) as Payload;
  const openAiKey = Deno.env.get('OPENAI_API_KEY') || '';
  if (!openAiKey) {
    return new Response(JSON.stringify({
      provider: 'mock',
      model: 'edge-mock',
      fallback: true,
      userId,
      sections: [
        { key: 'overview', label: '1. AI Overview', text: `Mock edge fallback for ${payload.subject || payload.outputType || 'DhandaBuzz task'}.` },
        { key: 'next', label: '10. Next Step', text: 'Set OPENAI_API_KEY to enable the real server-side model.' },
      ],
    }), { headers: { 'Content-Type': 'application/json' } });
  }

  const prompt = buildPrompt(payload);
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${openAiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are DhandaBuzz, a Bangladesh-first AI business assistant.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    return new Response(JSON.stringify({ error: 'OpenAI request failed', fallback: true }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }

  const data = await response.json();
  const text = String(data?.choices?.[0]?.message?.content || '');
  let sections: Array<{ key: string; label: string; text: string }> = [];
  try {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) {
      sections = parsed.map((section, idx) => ({
        key: String(section.key || `s${idx}`),
        label: String(section.label || `Section ${idx + 1}`),
        text: String(section.text || ''),
      }));
    }
  } catch {
    sections = [
      { key: 'raw', label: '1. Raw Output', text },
      { key: 'next', label: '10. Next Step', text: 'Parse this response into structured sections on the client if needed.' },
    ];
  }

  return new Response(JSON.stringify({
    provider: 'openai',
    model: 'gpt-4o-mini',
    fallback: false,
    userId,
    sections,
  }), { headers: { 'Content-Type': 'application/json' } });
});
