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

type ProviderId =
  | 'mock'
  | 'gemini'
  | 'groq'
  | 'openrouter'
  | 'huggingface'
  | 'cloudflare'
  | 'openai'
  | 'pollinations';

type ProviderAttempt = {
  provider: ProviderId;
  model: string;
};

type ProviderStatusEntry = {
  id: ProviderId;
  connected: boolean;
  envKeys: string[];
  tasks: string[];
  notes: string;
};

type Section = {
  key: string;
  label: string;
  text: string;
};

const corsHeaders = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: corsHeaders });
}

function env(name: string) {
  return Deno.env.get(name) || '';
}

function boolEnv(name: string) {
  return String(env(name)).toLowerCase() === 'true';
}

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
    'Return valid JSON array only: [{ "key": "overview", "label": "1. Heading", "text": "..." }].',
  ].join('\n');
}

function buildImagePrompt(input: Payload) {
  return [
    input.subject || input.outputType || input.product || 'Premium marketing creative',
    input.businessType ? `for a ${input.businessType}` : '',
    input.audience ? `targeting ${input.audience}` : '',
    'luxury dark green AI SaaS style',
    'apple liquid glass reflections',
    'premium Bangladesh-first business aesthetic',
  ]
    .filter(Boolean)
    .join(', ');
}

function buildMockSections(input: Payload): Section[] {
  const subject = input.subject || input.outputType || input.toolId || 'DhandaBuzz task';
  return [
    { key: 'overview', label: '1. AI Overview', text: `Mock fallback ready for ${subject}.` },
    { key: 'market', label: '2. Market Angle', text: `Target Bangladesh-first customers for ${input.product || 'your offer'}.` },
    { key: 'offer', label: '3. Offer', text: `Package the core value clearly and keep the CTA direct.` },
    { key: 'content', label: '4. Content Direction', text: `Use Bangla/Banglish, premium trust cues, and short conversion-focused copy.` },
    { key: 'creative', label: '5. Creative Brief', text: 'Use liquid-glass cards, dark green surfaces, and sharp typography.' },
    { key: 'crm', label: '6. CRM Follow-up', text: 'Add the lead, set a follow-up date, and log next action.' },
    { key: 'service', label: '7. Expert Service', text: 'Turn this output into a service request when the team should execute it.' },
    { key: 'payment', label: '8. Payment', text: 'Keep manual payment proof and admin verification mandatory.' },
    { key: 'delivery', label: '9. Delivery', text: 'Track the request through paid, active, in-progress, and delivered stages.' },
    { key: 'next', label: '10. Next Step', text: 'Configure at least one live AI provider secret to replace this fallback.' },
  ];
}

function normalizeSections(raw: string): Section[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((section, idx) => ({
        key: String(section.key || `s${idx}`),
        label: String(section.label || `Section ${idx + 1}`),
        text: String(section.text || ''),
      }));
    }
  } catch {
    // fall through
  }
  return [
    { key: 'raw', label: '1. Raw Output', text: raw },
    { key: 'next', label: '10. Next Step', text: 'Provider returned plain text, so the client stored it as raw output.' },
  ];
}

function inferTaskGroup(input: Payload) {
  const joined = `${input.toolId || ''} ${input.department || ''} ${input.serviceSlug || ''}`.toLowerCase();
  if (joined.includes('image') || joined.includes('logo') || joined.includes('banner') || joined.includes('poster')) return 'image';
  if (joined.includes('crm') || joined.includes('followup') || joined.includes('lead')) return 'crm';
  if (joined.includes('development') || joined.includes('brief') || joined.includes('app')) return 'development';
  return 'general';
}

function providerStatus(): ProviderStatusEntry[] {
  return [
    {
      id: 'gemini',
      connected: Boolean(env('GEMINI_API_KEY')),
      envKeys: ['GEMINI_API_KEY'],
      tasks: ['general', 'development'],
      notes: 'Fast free-first text path.',
    },
    {
      id: 'groq',
      connected: Boolean(env('GROQ_API_KEY')),
      envKeys: ['GROQ_API_KEY'],
      tasks: ['general', 'crm', 'development'],
      notes: 'Low-latency open model routing.',
    },
    {
      id: 'openrouter',
      connected: Boolean(env('OPENROUTER_API_KEY')),
      envKeys: ['OPENROUTER_API_KEY'],
      tasks: ['general', 'crm', 'development'],
      notes: 'Flexible free-tier model routing.',
    },
    {
      id: 'huggingface',
      connected: Boolean(env('HUGGINGFACE_API_KEY')),
      envKeys: ['HUGGINGFACE_API_KEY'],
      tasks: ['general', 'image'],
      notes: 'Open-weight backup route.',
    },
    {
      id: 'cloudflare',
      connected: Boolean(env('CLOUDFLARE_ACCOUNT_ID') && env('CLOUDFLARE_API_TOKEN')),
      envKeys: ['CLOUDFLARE_ACCOUNT_ID', 'CLOUDFLARE_API_TOKEN'],
      tasks: ['general', 'image', 'development'],
      notes: 'Workers AI route.',
    },
    {
      id: 'pollinations',
      connected: boolEnv('POLLINATIONS_ENABLED'),
      envKeys: ['POLLINATIONS_ENABLED'],
      tasks: ['image'],
      notes: 'No-key image URL adapter.',
    },
    {
      id: 'openai',
      connected: Boolean(env('OPENAI_API_KEY')),
      envKeys: ['OPENAI_API_KEY'],
      tasks: ['general', 'image', 'development'],
      notes: 'Paid fallback only.',
    },
    {
      id: 'mock',
      connected: true,
      envKeys: [],
      tasks: ['all'],
      notes: 'Always available.',
    },
  ];
}

function pickProviderOrder(input: Payload): ProviderAttempt[] {
  const task = inferTaskGroup(input);
  if (task === 'image') {
    return [
      { provider: 'pollinations', model: 'pollinations/image' },
      { provider: 'cloudflare', model: '@cf/stabilityai/stable-diffusion-xl-base-1.0' },
      { provider: 'huggingface', model: 'stabilityai/stable-diffusion-xl-base-1.0' },
      { provider: 'openai', model: 'gpt-image-1' },
      { provider: 'mock', model: 'edge-mock-image' },
    ];
  }

  if (task === 'crm') {
    return [
      { provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { provider: 'gemini', model: 'gemini-2.0-flash' },
      { provider: 'openrouter', model: 'google/gemma-3-12b-it:free' },
      { provider: 'cloudflare', model: '@cf/meta/llama-3.1-8b-instruct' },
      { provider: 'huggingface', model: 'meta-llama/Llama-3.1-70B-Instruct' },
      { provider: 'openai', model: 'gpt-4o-mini' },
      { provider: 'mock', model: 'edge-mock' },
    ];
  }

  if (task === 'development') {
    return [
      { provider: 'gemini', model: 'gemini-2.0-flash' },
      { provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { provider: 'openrouter', model: 'qwen/qwen3-32b:free' },
      { provider: 'cloudflare', model: '@cf/meta/llama-3.1-8b-instruct' },
      { provider: 'huggingface', model: 'Qwen/Qwen2.5-72B-Instruct' },
      { provider: 'openai', model: 'gpt-4o-mini' },
      { provider: 'mock', model: 'edge-mock' },
    ];
  }

  return [
    { provider: 'groq', model: 'llama-3.3-70b-versatile' },
    { provider: 'gemini', model: 'gemini-2.0-flash' },
    { provider: 'openrouter', model: 'google/gemma-3-12b-it:free' },
    { provider: 'huggingface', model: 'meta-llama/Llama-3.1-70B-Instruct' },
    { provider: 'cloudflare', model: '@cf/meta/llama-3.1-8b-instruct' },
    { provider: 'openai', model: 'gpt-4o-mini' },
    { provider: 'mock', model: 'edge-mock' },
  ];
}

async function callOpenAiCompatible(baseUrl: string, apiKey: string, model: string, prompt: string, extraHeaders: Record<string, string> = {}) {
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      ...extraHeaders,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: 'You are DhandaBuzz, a Bangladesh-first AI business operating system assistant.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI-compatible request failed: ${response.status}`);
  }

  const data = await response.json();
  return String(data?.choices?.[0]?.message?.content || '');
}

async function callGemini(model: string, prompt: string) {
  const apiKey = env('GEMINI_API_KEY');
  if (!apiKey) throw new Error('Gemini key missing');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7 },
    }),
  });
  if (!response.ok) throw new Error(`Gemini request failed: ${response.status}`);
  const data = await response.json();
  return String(data?.candidates?.[0]?.content?.parts?.[0]?.text || '');
}

async function callHuggingFace(model: string, prompt: string) {
  const apiKey = env('HUGGINGFACE_API_KEY');
  if (!apiKey) throw new Error('Hugging Face key missing');
  const response = await fetch(`https://api-inference.huggingface.co/models/${model}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      inputs: prompt,
      parameters: { max_new_tokens: 1200, temperature: 0.7, return_full_text: false },
    }),
  });
  if (!response.ok) throw new Error(`Hugging Face request failed: ${response.status}`);
  const data = await response.json();
  if (Array.isArray(data) && data[0]?.generated_text) return String(data[0].generated_text);
  if (typeof data?.generated_text === 'string') return data.generated_text;
  throw new Error('Unexpected Hugging Face response');
}

async function callCloudflare(model: string, prompt: string) {
  const accountId = env('CLOUDFLARE_ACCOUNT_ID');
  const token = env('CLOUDFLARE_API_TOKEN');
  if (!accountId || !token) throw new Error('Cloudflare credentials missing');
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      messages: [
        { role: 'system', content: 'You are DhandaBuzz, a Bangladesh-first AI business assistant.' },
        { role: 'user', content: prompt },
      ],
    }),
  });
  if (!response.ok) throw new Error(`Cloudflare request failed: ${response.status}`);
  const data = await response.json();
  return String(data?.result?.response || data?.result?.text || '');
}

function pollinationsImage(input: Payload) {
  const prompt = encodeURIComponent(buildImagePrompt(input));
  return `https://image.pollinations.ai/prompt/${prompt}`;
}

async function runProvider(attempt: ProviderAttempt, input: Payload) {
  const prompt = buildPrompt(input);
  switch (attempt.provider) {
    case 'groq':
      return normalizeSections(await callOpenAiCompatible('https://api.groq.com/openai/v1', env('GROQ_API_KEY'), attempt.model, prompt));
    case 'openrouter':
      return normalizeSections(
        await callOpenAiCompatible('https://openrouter.ai/api/v1', env('OPENROUTER_API_KEY'), attempt.model, prompt, {
          'HTTP-Referer': 'https://dhandabuzz.app',
          'X-Title': 'DhandaBuzz',
        }),
      );
    case 'openai':
      return normalizeSections(await callOpenAiCompatible('https://api.openai.com/v1', env('OPENAI_API_KEY'), attempt.model, prompt));
    case 'gemini':
      return normalizeSections(await callGemini(attempt.model, prompt));
    case 'huggingface':
      return normalizeSections(await callHuggingFace(attempt.model, prompt));
    case 'cloudflare':
      return normalizeSections(await callCloudflare(attempt.model, prompt));
    case 'pollinations':
      return [
        { key: 'image_prompt', label: '1. Image Prompt', text: buildImagePrompt(input) },
        { key: 'image_url', label: '2. Image URL', text: pollinationsImage(input) },
        { key: 'next', label: '3. Next Step', text: 'Use this prompt or direct image URL in the DhandaBuzz design flow.' },
      ];
    default:
      return buildMockSections(input);
  }
}

async function authUser(req: Request) {
  const supabaseUrl = env('SUPABASE_URL');
  const anonKey = env('SUPABASE_ANON_KEY') || env('SUPABASE_SERVICE_ROLE_KEY');
  const authHeader = req.headers.get('Authorization') || '';
  if (!supabaseUrl || !anonKey || !authHeader) return null;
  const supabase = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const token = authHeader.replace('Bearer ', '');
  const { data } = await supabase.auth.getUser(token);
  return data.user?.id || null;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  if (req.method === 'GET') {
    return json({
      mode: 'edge-router',
      providers: providerStatus(),
      freeFirst: true,
      productionSafe: true,
    });
  }

  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405);
  }

  const payload = (await req.json().catch(() => ({}))) as Payload;
  const userId = await authUser(req);
  const attempts = pickProviderOrder(payload);
  const errors: string[] = [];

  for (const attempt of attempts) {
    try {
      const sections = await runProvider(attempt, payload);
      return json({
        provider: attempt.provider,
        model: attempt.model,
        fallback: attempt.provider === 'mock' || attempt.provider === 'pollinations',
        userId,
        sections,
      });
    } catch (error) {
      errors.push(`${attempt.provider}: ${error instanceof Error ? error.message : 'unknown error'}`);
    }
  }

  return json({
    provider: 'mock',
    model: 'edge-mock',
    fallback: true,
    userId,
    errors,
    sections: buildMockSections(payload),
  });
});
