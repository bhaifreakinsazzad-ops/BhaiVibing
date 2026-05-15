import { Platform } from 'react-native';
import { supabase, supabaseConfigured } from './supabase';
import { genId, getCollection, pushItem } from './store';
import { aiModels, aiProviderStatusFromEnv, aiTools, providerDailyUsageLimit } from '../constants/operations';
import type { AiProviderStatus } from '../constants/operations';

export type AiInput = {
  subject: string;
  businessType?: string;
  audience?: string;
  district?: string;
  product?: string;
  goal?: string;
  tone?: string;
  language?: string;
  toolId?: string;
  serviceSlug?: string;
  department?: string;
  sessionToken?: string | null;
};

export type AiSection = {
  key: string;
  label: string;
  text: string;
};

export type AiGeneration = {
  id: string;
  createdAt: string;
  provider: string;
  model: string;
  toolId?: string;
  serviceSlug?: string;
  input: AiInput;
  sections: AiSection[];
  fallback: boolean;
  saved: boolean;
};

const EDGE_URL = process.env.EXPO_PUBLIC_AI_EDGE_FUNCTION_URL || '';
const USE_EDGE_AI = String(process.env.EXPO_PUBLIC_USE_EDGE_AI || '').toLowerCase() === 'true';
let providerStatusCache: AiProviderStatus[] | null = null;

export function getProviderStatus() {
  return (providerStatusCache || aiProviderStatusFromEnv()).map((provider) => ({
    ...provider,
    connected: provider.connected ?? (provider.id === 'mock' || (provider.id === 'edge' ? Boolean(USE_EDGE_AI && EDGE_URL) : false)),
    dailyUsage: provider.dailyUsage ?? 0,
    fallbackStatus: provider.fallbackStatus ?? (provider.fallback ? 'Enabled' : 'Off'),
  }));
}

export function getAiTools() {
  return aiTools;
}

export function getAiModels() {
  return aiModels;
}

export function getAiHistory(userId?: string | null): AiGeneration[] {
  return getCollection<AiGeneration>(`ai_history__${userId || 'anon'}`, []);
}

export function saveAiHistory(userId: string | null | undefined, generation: AiGeneration) {
  const key = `ai_history__${userId || 'anon'}`;
  return pushItem(key, generation, []);
}

function buildMockSections(input: AiInput): AiSection[] {
  const subject = input.subject || input.toolId || input.serviceSlug || 'DhandaBuzz task';
  const audience = input.audience || 'target audience';
  const product = input.product || 'offer';
  const businessType = input.businessType || 'business';
  const language = String(input.language || 'Banglish').toLowerCase();
  const bangla = language.includes('bangla');
  const banglish = language.includes('banglish');

  const intro = bangla
    ? `আপনার ${businessType} এর জন্য ${subject} তৈরি করা হয়েছে।`
    : banglish
      ? `${subject} er jonno tailored output ready.`
      : `A tailored ${subject} output is ready for your ${businessType}.`;

  const brand = bangla
    ? `Target audience: ${audience}. Product/service: ${product}. Tone: ${input.tone || 'premium trust-based'}.`
    : `Audience: ${audience}. Product/service: ${product}. Tone: ${input.tone || 'premium trust-based'}.`;

  const action = bangla
    ? `এখন এই output copy করে save করুন, তারপর Expert Request দিয়ে team-এর review নিন।`
    : banglish
      ? `Ekhon ei output copy kore save korun, tarpor Expert Request din.`
      : `Copy, save, and turn this into an expert request for human review.`;

  return [
    { key: 'overview', label: '1. AI Overview', text: intro },
    { key: 'positioning', label: '2. Positioning', text: brand },
    { key: 'copy', label: '3. Copy Direction', text: `${subject} → ${product} → ${audience}` },
    { key: 'creative', label: '4. Creative Brief', text: `Use a dark premium visual direction with liquid-glass surfaces and Bangladesh-first trust cues.` },
    { key: 'plan', label: '5. Action Plan', text: `1) Launch 2) Test 3) Track 4) Improve` },
    { key: 'crm', label: '6. CRM Follow-up', text: bangla ? 'ফলো-আপ: নতুন lead, follow-up date, এবং close note যোগ করুন।' : 'Add lead, follow-up date, and closing notes in CRM.' },
    { key: 'department', label: '7. Department Match', text: input.department || 'general business support' },
    { key: 'service', label: '8. Expert Service Path', text: input.serviceSlug || 'Request expert support when you want the team to finish the work.' },
    { key: 'save', label: '9. Copy / Save Tip', text: 'Keep the result saved in generation history for later reuse.' },
    { key: 'next', label: '10. Next Step', text: action },
  ];
}

function chooseProvider(toolId?: string, serviceSlug?: string) {
  const tool = aiTools.find((item) => item.id === toolId);
  if (USE_EDGE_AI && EDGE_URL) return { provider: 'edge', model: 'server-edge', fallback: false };
  if (tool?.aiTask === 'image') return { provider: 'pollinations', model: 'pollinations/image', fallback: true };
  if (tool?.aiTask === 'development') return { provider: 'gemini', model: 'gemini/gemini-2.0-flash', fallback: true };
  if (tool?.aiTask === 'crm') return { provider: 'groq', model: 'groq/llama-3.3-70b-versatile', fallback: true };
  if (serviceSlug?.includes('design')) return { provider: 'cloudflare', model: '@cf/meta/llama-3.1-8b-instruct', fallback: true };
  return { provider: 'groq', model: 'groq/llama-3.3-70b-versatile', fallback: true };
}

async function callEdgeFunction(input: AiInput) {
  if (!EDGE_URL || !USE_EDGE_AI) return null;
  try {
    const res = await fetch(EDGE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(input.sessionToken ? { Authorization: `Bearer ${input.sessionToken}` } : {}),
      },
      body: JSON.stringify(input),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function refreshProviderStatus() {
  if (!EDGE_URL || !USE_EDGE_AI) {
    providerStatusCache = null;
    return getProviderStatus();
  }
  try {
    const res = await fetch(EDGE_URL, { method: 'GET' });
    if (!res.ok) throw new Error('Provider status request failed');
    const data = await res.json();
    const liveProviders = Array.isArray(data?.providers) ? data.providers : [];
    const merged = aiProviderStatusFromEnv().map((provider) => {
      const live = liveProviders.find((item: any) => item.id === provider.id);
      if (!live) return provider;
      return {
        ...provider,
        connected: Boolean(live.connected),
        notes: String(live.notes || provider.notes),
        envKeys: Array.isArray(live.envKeys) ? live.envKeys.map(String) : provider.envKeys,
        tasks: Array.isArray(live.tasks) ? live.tasks.map(String) : provider.tasks,
      };
    });
    providerStatusCache = merged;
  } catch {
    providerStatusCache = null;
  }
  return getProviderStatus();
}

async function maybePersistGeneration(generation: AiGeneration) {
  if (!supabaseConfigured) return;
  try {
    await supabase.from('ai_generation_history').insert({
      id: generation.id,
      provider: generation.provider,
      model: generation.model,
      tool_id: generation.toolId,
      service_slug: generation.serviceSlug,
      input: generation.input,
      output: generation.sections,
      fallback: generation.fallback,
      created_at: generation.createdAt,
    });
  } catch {
    // local fallback is enough for the MVP
  }
}

export async function generateAiOutput(input: AiInput, userId?: string | null): Promise<AiGeneration> {
  const chosen = chooseProvider(input.toolId, input.serviceSlug);
  const id = genId('AI');
  const createdAt = new Date().toISOString();
  const edgePayload = await callEdgeFunction(input);
  const sections =
    edgePayload?.sections?.length && Array.isArray(edgePayload.sections)
      ? edgePayload.sections.map((section: any, idx: number) => ({
          key: String(section.key || `s${idx}`),
          label: String(section.label || `Section ${idx + 1}`),
          text: String(section.text || ''),
        }))
      : buildMockSections(input);
  const generation: AiGeneration = {
    id,
    createdAt,
    provider: edgePayload?.provider || chosen.provider,
    model: edgePayload?.model || chosen.model,
    toolId: input.toolId,
    serviceSlug: input.serviceSlug,
    input,
    sections,
    fallback: Boolean(edgePayload?.fallback ?? chosen.fallback ?? true),
    saved: false,
  };
  saveAiHistory(userId, generation);
  await maybePersistGeneration(generation);
  return generation;
}

export function aiUsageLabel(providerId: string) {
  const provider = aiProviderStatusFromEnv().find((item) => item.id === providerId);
  if (!provider) return 'Not connected';
  return provider.connected ? `Connected · ${providerDailyUsageLimit}/day` : 'Not connected';
}

export default function AiEngineRoute() {
  return null;
}
