export type AiProviderId =
  | 'mock'
  | 'edge'
  | 'gemini'
  | 'groq'
  | 'openrouter'
  | 'huggingface'
  | 'cloudflare'
  | 'openai'
  | 'pollinations';

export type AiTaskGroup = 'business' | 'marketing' | 'design' | 'video' | 'audio' | 'development' | 'crm' | 'image' | 'chat' | 'tool';

export type AiProviderStatus = {
  id: AiProviderId;
  name: string;
  labelBn: string;
  tasks: string[];
  envKeys: string[];
  color: string;
  fallback: boolean;
  freeFirst: boolean;
  notes: string;
  connected?: boolean;
  dailyUsage?: number;
  fallbackStatus?: string;
};

export type AiModel = {
  id: string;
  name: string;
  provider: AiProviderId | string;
  category: 'chat' | 'vision' | 'image' | 'tool';
  free: boolean;
  contextWindow: number;
  badge?: string;
  description: string;
};

export type AiTool = {
  id: string;
  name: string;
  category: string;
  icon: string;
  description: string;
  prompt: string;
  serviceType: string;
  aiTask: AiTaskGroup;
  freeFirst: boolean;
};

export type DepartmentService = {
  id: string;
  department: 'marketing' | 'development';
  title: string;
  titleBn: string;
  description: string;
  deliverables: string[];
  priceFrom: number;
  timeline: string;
  aiAction: string;
  serviceRequestLabel: string;
  routeSlug: string;
};

const mk = (
  id: string,
  name: string,
  provider: AiProviderId | string,
  category: AiModel['category'],
  free: boolean,
  contextWindow: number,
  description: string,
  badge?: string,
): AiModel => ({ id, name, provider, category, free, contextWindow, description, badge });

export const aiProviders: AiProviderStatus[] = [
  {
    id: 'mock',
    name: 'DhandaBuzz Mock',
    labelBn: 'Mock / Offline',
    tasks: ['all'],
    envKeys: [],
    color: '#6B8578',
    fallback: true,
    freeFirst: true,
    notes: 'Always available. Keeps the app usable without keys.',
  },
  {
    id: 'edge',
    name: 'Supabase Edge AI',
    labelBn: 'Server AI',
    tasks: ['business', 'marketing', 'development', 'crm', 'chat'],
    envKeys: ['EXPO_PUBLIC_USE_EDGE_AI', 'EXPO_PUBLIC_AI_EDGE_FUNCTION_URL'],
    color: '#14B8A6',
    fallback: true,
    freeFirst: true,
    notes: 'Recommended production path. Server-side only.',
  },
  {
    id: 'gemini',
    name: 'Gemini',
    labelBn: 'Gemini',
    tasks: ['business', 'marketing', 'development', 'chat'],
    envKeys: ['GEMINI_API_KEY'],
    color: '#3B82F6',
    fallback: true,
    freeFirst: true,
    notes: 'Fast free-tier option for text and planning.',
  },
  {
    id: 'groq',
    name: 'Groq',
    labelBn: 'Groq',
    tasks: ['business', 'marketing', 'development', 'chat'],
    envKeys: ['GROQ_API_KEY'],
    color: '#F97316',
    fallback: true,
    freeFirst: true,
    notes: 'Very fast inference path for text tasks.',
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    labelBn: 'OpenRouter',
    tasks: ['business', 'marketing', 'development', 'chat'],
    envKeys: ['OPENROUTER_API_KEY'],
    color: '#A855F7',
    fallback: true,
    freeFirst: true,
    notes: 'Useful for free-first model routing.',
  },
  {
    id: 'huggingface',
    name: 'Hugging Face',
    labelBn: 'Hugging Face',
    tasks: ['business', 'marketing', 'development', 'chat', 'image'],
    envKeys: ['HUGGINGFACE_API_KEY'],
    color: '#10B981',
    fallback: true,
    freeFirst: true,
    notes: 'Great for open models and experimental adapters.',
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare Workers AI',
    labelBn: 'Workers AI',
    tasks: ['business', 'marketing', 'development', 'image', 'chat'],
    envKeys: ['CLOUDFLARE_ACCOUNT_ID', 'CLOUDFLARE_API_TOKEN'],
    color: '#FACC15',
    fallback: true,
    freeFirst: true,
    notes: 'Low-friction server-side inference path.',
  },
  {
    id: 'openai',
    name: 'OpenAI',
    labelBn: 'OpenAI',
    tasks: ['business', 'marketing', 'development', 'chat', 'image'],
    envKeys: ['OPENAI_API_KEY'],
    color: '#E879F9',
    fallback: true,
    freeFirst: false,
    notes: 'Paid fallback only. Never expose the key to client.',
  },
  {
    id: 'pollinations',
    name: 'Pollinations',
    labelBn: 'Pollinations',
    tasks: ['image', 'design'],
    envKeys: ['POLLINATIONS_ENABLED'],
    color: '#EC4899',
    fallback: true,
    freeFirst: true,
    notes: 'Image-first adapter placeholder for quick creative tasks.',
  },
];

export const aiModels: AiModel[] = [
  mk('groq/llama-3.3-70b-versatile', 'Llama 3.3 70B Versatile', 'groq', 'chat', true, 128000, 'Strong free-first text model', 'Best Free'),
  mk('groq/llama-3.1-8b-instant', 'Llama 3.1 8B Instant', 'groq', 'chat', true, 128000, 'Very fast text generation', 'Fast'),
  mk('groq/llama-3.2-11b-vision-preview', 'Llama 3.2 11B Vision', 'groq', 'vision', true, 128000, 'Vision plus text', 'Vision'),
  mk('groq/mixtral-8x7b-32768', 'Mixtral 8x7B', 'groq', 'chat', true, 32768, 'Mixture of experts routing', 'MoE'),
  mk('groq/gemma2-9b-it', 'Gemma 2 9B', 'groq', 'chat', true, 8192, 'Compact open model', ''),
  mk('groq/llama-3.2-90b-vision-preview', 'Llama 3.2 90B Vision', 'groq', 'vision', true, 128000, 'High-capacity vision model', 'Vision'),

  mk('gemini/gemini-2.0-flash', 'Gemini 2.0 Flash', 'gemini', 'chat', true, 1048576, 'Fast Gemini text model', '1M ctx'),
  mk('gemini/gemini-1.5-flash-8b', 'Gemini 1.5 Flash 8B', 'gemini', 'chat', true, 1048576, 'Lightweight text model', ''),
  mk('gemini/gemini-1.5-pro', 'Gemini 1.5 Pro', 'gemini', 'chat', true, 2097152, 'Large context planning model', 'Pro'),
  mk('gemini/gemini-2.5-flash', 'Gemini 2.5 Flash', 'gemini', 'chat', true, 1048576, 'Updated fast Gemini model', 'New'),
  mk('gemini/gemini-2.5-pro', 'Gemini 2.5 Pro', 'gemini', 'chat', false, 2097152, 'Premium reasoning model', 'Pro'),
  mk('gemini/gemini-vision-pro', 'Gemini Vision Pro', 'gemini', 'vision', false, 1048576, 'Vision adapter', 'Vision'),

  mk('openrouter/google/gemma-3-12b-it:free', 'Gemma 3 12B', 'openrouter', 'chat', true, 131072, 'OpenRouter free model', 'Free'),
  mk('openrouter/nvidia/nemotron-3-super-120b-a12b:free', 'Nemotron 120B', 'openrouter', 'chat', true, 131072, 'Large reasoning model', 'Free'),
  mk('openrouter/nousresearch/hermes-3-llama-3.1-405b:free', 'Hermes 3 405B', 'openrouter', 'chat', true, 131072, 'Very large free route', 'Free'),
  mk('openrouter/cognitivecomputations/dolphin-mistral-24b-venice-edition:free', 'Dolphin 24B', 'openrouter', 'chat', true, 32768, 'Good instruction following', ''),
  mk('openrouter/arcee-ai/trinity-large-preview:free', 'Trinity Large', 'openrouter', 'chat', true, 131072, 'Arcee preview model', ''),
  mk('openrouter/arcee-ai/trinity-mini:free', 'Trinity Mini', 'openrouter', 'chat', true, 131072, 'Lightweight route', ''),
  mk('openrouter/z-ai/glm-4.5-air:free', 'GLM 4.5 Air', 'openrouter', 'chat', true, 131072, 'Fast open route', ''),
  mk('openrouter/qwen/qwen3-32b:free', 'Qwen 3 32B', 'openrouter', 'chat', true, 131072, 'Open multilingual route', 'Free'),

  mk('huggingface/meta-llama/Llama-3.1-70B-Instruct', 'Llama 3.1 70B', 'huggingface', 'chat', true, 128000, 'Open-weight chat model', ''),
  mk('huggingface/Qwen/Qwen2.5-72B-Instruct', 'Qwen 2.5 72B', 'huggingface', 'chat', true, 131072, 'Strong multilingual route', ''),
  mk('huggingface/mistralai/Mixtral-8x7B-Instruct-v0.1', 'Mixtral HF', 'huggingface', 'chat', true, 32768, 'Instruction model', ''),
  mk('huggingface/google/gemma-2-9b-it', 'Gemma 2 9B HF', 'huggingface', 'chat', true, 8192, 'Small fast route', ''),
  mk('huggingface/stabilityai/stable-diffusion-xl-base-1.0', 'SDXL Base', 'huggingface', 'image', true, 0, 'Image generation adapter', 'Image'),
  mk('huggingface/black-forest-labs/FLUX.1-schnell', 'FLUX Schnell', 'huggingface', 'image', false, 0, 'Fast image generation route', 'Image'),

  mk('@cf/meta/llama-3.1-8b-instruct', 'CF Llama 3.1 8B', 'cloudflare', 'chat', true, 128000, 'Workers AI chat route', ''),
  mk('@cf/meta/llama-3.1-70b-instruct', 'CF Llama 3.1 70B', 'cloudflare', 'chat', false, 128000, 'Large server-side route', ''),
  mk('@cf/google/gemma-2-9b-it', 'CF Gemma 2 9B', 'cloudflare', 'chat', true, 8192, 'Compact server-side route', ''),
  mk('@cf/mistral/mistral-small-latest', 'CF Mistral Small', 'cloudflare', 'chat', true, 32768, 'Fast instruction route', ''),
  mk('@cf/baai/bge-base-en-v1.5', 'CF Embed BGE', 'cloudflare', 'tool', true, 0, 'Embedding adapter placeholder', ''),
  mk('@cf/stabilityai/stable-diffusion-xl-base-1.0', 'CF SDXL', 'cloudflare', 'image', false, 0, 'Server-side image route', 'Image'),

  mk('openai/gpt-4o-mini', 'GPT-4o Mini', 'openai', 'chat', false, 128000, 'Fallback paid model', ''),
  mk('openai/gpt-4.1-mini', 'GPT-4.1 Mini', 'openai', 'chat', false, 128000, 'Updated paid fallback', ''),
  mk('openai/gpt-4o', 'GPT-4o', 'openai', 'chat', false, 128000, 'Premium fallback', ''),
  mk('openai/o4-mini', 'o4 Mini', 'openai', 'chat', false, 128000, 'Reasoning fallback', ''),
  mk('openai/dall-e-3', 'DALL-E 3', 'openai', 'image', false, 0, 'Image fallback', 'Image'),

  mk('pollinations/image', 'Pollinations Image', 'pollinations', 'image', true, 0, 'Fast free image placeholder', 'Image'),
  mk('mock/business-master', 'DhandaBuzz Mock Master', 'mock', 'chat', true, 0, 'Offline fallback model', 'Mock'),
];

const tool = (
  id: string,
  name: string,
  category: string,
  icon: string,
  description: string,
  prompt: string,
  serviceType: string,
  aiTask: AiTaskGroup,
): AiTool => ({
  id,
  name,
  category,
  icon,
  description,
  prompt,
  serviceType,
  aiTask,
  freeFirst: true,
});

export const aiTools: AiTool[] = [
  tool('business-idea-generator', 'Business Idea Generator', 'Business Tools', 'sparkles', 'Find a Bangladesh-ready business idea', 'Generate 5 business ideas for {input}. Include target customer, offer, and quick launch angle.', 'Business Idea Pack', 'business'),
  tool('business-name-generator', 'Business Name Generator', 'Business Tools', 'text', 'Generate brandable names', 'Generate 20 Bangla/Banglish business names for {input}. Include short reasoning.', 'Business Name Pack', 'business'),
  tool('tagline-generator', 'Tagline Generator', 'Business Tools', 'megaphone', 'Write memorable taglines', 'Create 12 taglines for {input}. Make them premium and conversion-friendly.', 'Brand Copy Pack', 'business'),
  tool('bio-generator', 'Business Bio Generator', 'Business Tools', 'person', 'Write page or profile bios', 'Write social profile bios for {input}. Include Bangla and Banglish variants.', 'Brand Copy Pack', 'business'),
  tool('offer-generator', 'Offer Generator', 'Business Tools', 'pricetag', 'Create irresistible offers', 'Create an offer stack for {input}. Include bonus, urgency, and objection handling.', 'Launch Offer Pack', 'business'),
  tool('business-plan-generator', 'Business Plan Generator', 'Business Tools', 'document', 'Create simple business plans', 'Create a simple business plan for {input}. Include problem, audience, offer, pricing, and launch steps.', 'Business Plan Pack', 'business'),
  tool('pitch-generator', 'Pitch Generator', 'Business Tools', 'chatbox', 'Investor or client pitch', 'Write a polished pitch for {input}. Include hook, problem, solution, and CTA.', 'Pitch Pack', 'business'),

  tool('facebook-post-generator', 'Facebook Post Generator', 'Marketing Tools', 'logo-facebook', 'Generate posts for Facebook', 'Create 10 Facebook posts for {input}. Mix Bangla and Banglish, with CTA and hashtags.', 'Content Pack', 'marketing'),
  tool('ad-copy-generator', 'Ad Copy Generator', 'Marketing Tools', 'megaphone-outline', 'Write ad copy variations', 'Write 5 ad copy variations for {input}. Include headline, primary text, CTA.', 'Ad Pack', 'marketing'),
  tool('ad-hook-generator', 'Ad Hook Generator', 'Marketing Tools', 'flash', 'Scroll-stopping hooks', 'Generate 20 ad hooks for {input}. Make them short and high-converting.', 'Ad Pack', 'marketing'),
  tool('lead-plan-generator', 'Lead Generation Plan', 'Marketing Tools', 'people', 'Lead gen strategy', 'Create a lead generation plan for {input}. Include funnel, traffic, and follow-up.', 'Lead Pack', 'marketing'),
  tool('content-calendar-generator', 'Content Calendar Generator', 'Marketing Tools', 'calendar', 'Plan 30 days of content', 'Create a 30-day content calendar for {input}. Include post type and goal.', 'Content Pack', 'marketing'),
  tool('campaign-planner', 'Campaign Planner', 'Marketing Tools', 'stats-chart', 'Plan campaign structure', 'Create a campaign plan for {input}. Include objective, audience, budget, and creatives.', 'Campaign Pack', 'marketing'),
  tool('audience-research-generator', 'Audience Research Generator', 'Marketing Tools', 'search', 'Understand target audience', 'Research the audience for {input}. Provide pains, desires, objections, and buying triggers.', 'Research Pack', 'marketing'),
  tool('competitor-analysis-generator', 'Competitor Analysis Generator', 'Marketing Tools', 'bar-chart', 'Compare competitors', 'Analyze competitors for {input}. Include strengths, weaknesses, and opportunity gaps.', 'Research Pack', 'marketing'),
  tool('messenger-sales-script-generator', 'Messenger Sales Script', 'Marketing Tools', 'chatbubbles', 'Closing scripts for messenger', 'Write a Bangla/Banglish messenger sales script for {input}. Include greeting, questions, objection handling, and close.', 'Sales Script Pack', 'marketing'),

  tool('logo-prompt-generator', 'Logo Prompt Generator', 'Design/Image Tools', 'color-palette', 'Prompt for logo generation', 'Create logo prompts for {input}. Include style, color, and mood.', 'Design Pack', 'design'),
  tool('product-image-prompt-generator', 'Product Image Prompt', 'Design/Image Tools', 'image', 'Prompt for product renders', 'Create product image prompts for {input}. Include studio setup and lighting.', 'Design Pack', 'image'),
  tool('ad-creative-prompt-generator', 'Ad Creative Prompt', 'Design/Image Tools', 'layers', 'Prompt for ad creatives', 'Create ad creative prompts for {input}. Include scene, copy placement, and style.', 'Design Pack', 'image'),
  tool('banner-prompt-generator', 'Banner Prompt Generator', 'Design/Image Tools', 'image-outline', 'Prompt for banners', 'Create banner prompts for {input}. Include layout and CTA placement.', 'Design Pack', 'image'),
  tool('poster-prompt-generator', 'Poster Prompt Generator', 'Design/Image Tools', 'document-text', 'Prompt for posters', 'Create poster prompts for {input}. Include premium visual direction.', 'Design Pack', 'image'),
  tool('pollinations-image-generator', 'Pollinations Image Generator', 'Design/Image Tools', 'image', 'Free-first image adapter', 'Generate an image prompt for {input}. Use a direct, production-friendly prompt for Pollinations.', 'Design Pack', 'image'),

  tool('reel-script-generator', 'Reel Script Generator', 'Video Tools', 'videocam', 'Short video script', 'Write a short reel script for {input}. Include hook, shots, CTA, and caption.', 'Video Pack', 'video'),
  tool('video-ad-script-generator', 'Video Ad Script', 'Video Tools', 'play', 'Video ad script', 'Write a video ad script for {input}. Include 15s, 30s, and 60s versions.', 'Video Pack', 'video'),
  tool('storyboard-generator', 'Storyboard Generator', 'Video Tools', 'film', 'Storyboard outline', 'Create a storyboard for {input}. Include scene-by-scene direction.', 'Video Pack', 'video'),
  tool('product-video-plan-generator', 'Product Video Plan', 'Video Tools', 'television', 'Product video concept', 'Create a product video plan for {input}. Include shots, voiceover, and CTA.', 'Video Pack', 'video'),

  tool('voiceover-script-generator', 'Voiceover Script', 'Audio Tools', 'mic', 'Voiceover copy', 'Write a premium voiceover script for {input}. Include pacing and tone notes.', 'Audio Pack', 'audio'),
  tool('audio-ad-script-generator', 'Audio Ad Script', 'Audio Tools', 'volume-high', 'Radio / audio ad', 'Write an audio ad script for {input}. Include hook, offer, and CTA.', 'Audio Pack', 'audio'),
  tool('podcast-intro-script', 'Podcast Intro Script', 'Audio Tools', 'radio', 'Podcast opening script', 'Write a podcast intro for {input}. Keep it brandable and crisp.', 'Audio Pack', 'audio'),
  tool('customer-call-script', 'Customer Call Script', 'Audio Tools', 'call', 'Sales call script', 'Write a customer call script for {input}. Include rapport, questions, and close.', 'Sales Script Pack', 'audio'),

  tool('website-brief-generator', 'Website Brief Generator', 'Development Tools', 'globe', 'Create website briefs', 'Create a website brief for {input}. Include pages, sections, goals, and references.', 'Web Brief Pack', 'development'),
  tool('landing-structure-generator', 'Landing Page Structure', 'Development Tools', 'layers', 'Landing page blueprint', 'Create a landing page structure for {input}. Include sections and conversion flow.', 'Web Brief Pack', 'development'),
  tool('web-app-requirement-generator', 'Web App Requirement', 'Development Tools', 'construct', 'Web app spec', 'Create requirements for a web app for {input}. Include roles, features, and admin panels.', 'Build Brief Pack', 'development'),
  tool('mobile-app-requirement-generator', 'Mobile App Requirement', 'Development Tools', 'phone-portrait', 'Mobile app spec', 'Create mobile app requirements for {input}. Include screens, navigation, and flows.', 'Build Brief Pack', 'development'),
  tool('ecommerce-store-planner', 'Ecommerce Store Planner', 'Development Tools', 'cart', 'Store build plan', 'Create an ecommerce store plan for {input}. Include catalog, checkout, payments, and delivery.', 'Build Brief Pack', 'development'),
  tool('feature-list-generator', 'Feature List Generator', 'Development Tools', 'list', 'Prioritized features', 'Generate a product feature list for {input}. Include MVP and phase 2.', 'Build Brief Pack', 'development'),
  tool('tech-stack-recommendation', 'Tech Stack Recommendation', 'Development Tools', 'code-slash', 'Suggest tech stack', 'Recommend a tech stack for {input}. Include frontend, backend, database, and deployment.', 'Build Brief Pack', 'development'),
  tool('developer-handoff-generator', 'Developer Handoff', 'Development Tools', 'clipboard', 'Developer handoff doc', 'Write a developer handoff for {input}. Include scope, API needs, and implementation notes.', 'Build Brief Pack', 'development'),

  tool('lead-followup-generator', 'Lead Follow-up Message', 'CRM Tools', 'chatbox-ellipses', 'Follow-up DM or SMS', 'Write a follow-up message for {input}. Make it Bangla/Banglish and friendly.', 'CRM Pack', 'crm'),
  tool('sales-reply-generator', 'Sales Reply Generator', 'CRM Tools', 'chatbubble', 'Reply to sales questions', 'Write a sales reply for {input}. Handle price and trust objections.', 'CRM Pack', 'crm'),
  tool('lead-scoring-ai', 'Lead Scoring AI', 'CRM Tools', 'trophy', 'Score lead quality', 'Score this lead data for {input}. Return hot / warm / cold with reasons.', 'CRM Pack', 'crm'),
  tool('customer-note-summarizer', 'Customer Note Summarizer', 'CRM Tools', 'reader', 'Summarize customer notes', 'Summarize customer notes for {input}. Keep it brief and actionable.', 'CRM Pack', 'crm'),
  tool('proposal-message-generator', 'Proposal Message', 'CRM Tools', 'document-text', 'Write proposal messages', 'Write a proposal message for {input}. Include scope, timeline, and next step.', 'CRM Pack', 'crm'),
  tool('objection-reply-generator', 'Objection Reply Generator', 'CRM Tools', 'shield-checkmark', 'Reply to objections', 'Write replies for common objections around {input}. Keep them short and trustworthy.', 'CRM Pack', 'crm'),
];

export const marketingServices: DepartmentService[] = [
  { id: 'smm', department: 'marketing', title: 'Social Media Marketing', titleBn: 'Social Media Marketing', description: 'Bangladesh-first social growth and posting system.', deliverables: ['Strategy', 'Content calendar', 'Reporting'], priceFrom: 15000, timeline: '7-14 days', aiAction: 'Generate social media strategy', serviceRequestLabel: 'Request Social Media Marketing', routeSlug: 'social-media-marketing' },
  { id: 'smmg', department: 'marketing', title: 'Social Media Management', titleBn: 'Social Media Management', description: 'Daily posting, replies, and growth execution.', deliverables: ['Posting', 'Inbox support', 'Growth plan'], priceFrom: 12000, timeline: '7 days setup', aiAction: 'Generate page management plan', serviceRequestLabel: 'Request Social Media Management', routeSlug: 'social-media-management' },
  { id: 'fb-page', department: 'marketing', title: 'Facebook Page Management', titleBn: 'Facebook Page Management', description: 'Page setup, posting, moderation and lead capture.', deliverables: ['Page audit', 'Post templates', 'Moderation guide'], priceFrom: 10000, timeline: '5-7 days', aiAction: 'Generate Facebook page plan', serviceRequestLabel: 'Request Facebook Page Management', routeSlug: 'facebook-page-management' },
  { id: 'ig', department: 'marketing', title: 'Instagram Management', titleBn: 'Instagram Management', description: 'Instagram content and growth system.', deliverables: ['Bio', 'Posts', 'Stories'], priceFrom: 10000, timeline: '5-7 days', aiAction: 'Generate Instagram strategy', serviceRequestLabel: 'Request Instagram Management', routeSlug: 'instagram-management' },
  { id: 'tiktok', department: 'marketing', title: 'TikTok Content Strategy', titleBn: 'TikTok Content Strategy', description: 'TikTok hooks, scripts and trend planning.', deliverables: ['Hooks', 'Scripts', 'Trend list'], priceFrom: 12000, timeline: '7 days', aiAction: 'Generate TikTok strategy', serviceRequestLabel: 'Request TikTok Strategy', routeSlug: 'tiktok-content-strategy' },
  { id: 'yt', department: 'marketing', title: 'YouTube Channel Strategy', titleBn: 'YouTube Channel Strategy', description: 'Channel, content and subscriber growth plan.', deliverables: ['Channel audit', 'Content pillars', 'Upload plan'], priceFrom: 15000, timeline: '7-10 days', aiAction: 'Generate YouTube strategy', serviceRequestLabel: 'Request YouTube Strategy', routeSlug: 'youtube-channel-strategy' },
  { id: 'meta-ads', department: 'marketing', title: 'Meta Ads Campaign', titleBn: 'Meta Ads Campaign', description: 'Conversion-focused Meta ad setup.', deliverables: ['Campaign structure', 'Copy', 'Creative brief'], priceFrom: 18000, timeline: '5 days', aiAction: 'Generate Meta ads plan', serviceRequestLabel: 'Request Meta Ads Campaign', routeSlug: 'meta-ads-campaign' },
  { id: 'lead-ads', department: 'marketing', title: 'Facebook Lead Ads', titleBn: 'Facebook Lead Ads', description: 'Lead capture ads for local businesses.', deliverables: ['Lead form', 'Creative brief', 'Follow-up flow'], priceFrom: 18000, timeline: '5 days', aiAction: 'Generate lead ad plan', serviceRequestLabel: 'Request Facebook Lead Ads', routeSlug: 'facebook-lead-ads' },
  { id: 'messenger-ads', department: 'marketing', title: 'Messenger Ads', titleBn: 'Messenger Ads', description: 'Conversation-starting messenger campaigns.', deliverables: ['Script', 'Audience', 'Ad setup'], priceFrom: 15000, timeline: '5 days', aiAction: 'Generate messenger ads plan', serviceRequestLabel: 'Request Messenger Ads', routeSlug: 'messenger-ads' },
  { id: 'whatsapp-funnel', department: 'marketing', title: 'WhatsApp/Messenger Sales Funnel', titleBn: 'WhatsApp/Messenger Sales Funnel', description: 'Lead-to-sale funnel for chat platforms.', deliverables: ['Funnel map', 'Replies', 'Automation notes'], priceFrom: 22000, timeline: '7 days', aiAction: 'Generate sales funnel plan', serviceRequestLabel: 'Request Sales Funnel', routeSlug: 'whatsapp-messenger-sales-funnel' },
  { id: 'google-ads', department: 'marketing', title: 'Google Ads', titleBn: 'Google Ads', description: 'Search campaigns for high intent buyers.', deliverables: ['Keyword set', 'Copy', 'Landing brief'], priceFrom: 20000, timeline: '5-7 days', aiAction: 'Generate Google Ads plan', serviceRequestLabel: 'Request Google Ads', routeSlug: 'google-ads' },
  { id: 'youtube-ads', department: 'marketing', title: 'YouTube Ads', titleBn: 'YouTube Ads', description: 'Video ad strategy and placement plan.', deliverables: ['Hook', 'Targeting', 'CTA'], priceFrom: 18000, timeline: '7 days', aiAction: 'Generate YouTube ads plan', serviceRequestLabel: 'Request YouTube Ads', routeSlug: 'youtube-ads' },
  { id: 'tiktok-ads', department: 'marketing', title: 'TikTok Ads', titleBn: 'TikTok Ads', description: 'Short-form performance ad campaigns.', deliverables: ['Creative angle', 'Copy', 'Budget plan'], priceFrom: 18000, timeline: '7 days', aiAction: 'Generate TikTok ads plan', serviceRequestLabel: 'Request TikTok Ads', routeSlug: 'tiktok-ads' },
  { id: 'retargeting', department: 'marketing', title: 'Retargeting Campaign', titleBn: 'Retargeting Campaign', description: 'Win back warm traffic and abandoned leads.', deliverables: ['Audience map', 'Offer', 'Creative brief'], priceFrom: 16000, timeline: '5 days', aiAction: 'Generate retargeting plan', serviceRequestLabel: 'Request Retargeting', routeSlug: 'retargeting-campaign' },
  { id: 'lead-campaign', department: 'marketing', title: 'Lead Generation Campaign', titleBn: 'Lead Generation Campaign', description: 'Lead generation engine for Bangladesh businesses.', deliverables: ['Audience', 'Lead magnet', 'Follow-up plan'], priceFrom: 20000, timeline: '7 days', aiAction: 'Generate lead generation plan', serviceRequestLabel: 'Request Lead Generation Campaign', routeSlug: 'lead-generation-campaign' },
  { id: 'local-promo', department: 'marketing', title: 'Local Business Promotion', titleBn: 'Local Business Promotion', description: 'Local reach and offline-to-online setup.', deliverables: ['Local targeting', 'Community plan', 'Offer'], priceFrom: 12000, timeline: '4-7 days', aiAction: 'Generate local promotion plan', serviceRequestLabel: 'Request Local Promotion', routeSlug: 'local-business-promotion' },
  { id: 'ecom-growth', department: 'marketing', title: 'Ecommerce Sales Campaign', titleBn: 'Ecommerce Sales Campaign', description: 'Sales campaign for product brands.', deliverables: ['Ad set', 'Offer', 'Creative plan'], priceFrom: 22000, timeline: '7 days', aiAction: 'Generate ecommerce campaign plan', serviceRequestLabel: 'Request Ecommerce Campaign', routeSlug: 'ecommerce-sales-campaign' },
  { id: 'content-calendar', department: 'marketing', title: 'Content Calendar', titleBn: 'Content Calendar', description: 'Monthly posting plan and themes.', deliverables: ['30-day calendar', 'Captions', 'Visual ideas'], priceFrom: 8000, timeline: '2-3 days', aiAction: 'Generate content calendar', serviceRequestLabel: 'Request Content Calendar', routeSlug: 'content-calendar' },
  { id: 'creative-direction', department: 'marketing', title: 'Creative Direction', titleBn: 'Creative Direction', description: 'Brand visual direction and campaign taste.', deliverables: ['Moodboard', 'Guidelines', 'Creative brief'], priceFrom: 15000, timeline: '5 days', aiAction: 'Generate creative direction brief', serviceRequestLabel: 'Request Creative Direction', routeSlug: 'creative-direction' },
  { id: 'ad-copy', department: 'marketing', title: 'Ad Copywriting', titleBn: 'Ad Copywriting', description: 'Conversion ad copy in Bangla/Banglish.', deliverables: ['Hooks', 'Primary text', 'CTA'], priceFrom: 7000, timeline: '2 days', aiAction: 'Generate ad copy', serviceRequestLabel: 'Request Ad Copywriting', routeSlug: 'ad-copywriting' },
  { id: 'caption', department: 'marketing', title: 'Caption Writing', titleBn: 'Caption Writing', description: 'Captions that drive saves and comments.', deliverables: ['Captions', 'Hook lines', 'Hashtags'], priceFrom: 5000, timeline: '2 days', aiAction: 'Generate captions', serviceRequestLabel: 'Request Caption Writing', routeSlug: 'caption-writing' },
  { id: 'hashtag', department: 'marketing', title: 'Hashtag Strategy', titleBn: 'Hashtag Strategy', description: 'Platform-specific hashtag planning.', deliverables: ['Hashtag sets', 'Research', 'Usage guide'], priceFrom: 3000, timeline: '1-2 days', aiAction: 'Generate hashtag strategy', serviceRequestLabel: 'Request Hashtag Strategy', routeSlug: 'hashtag-strategy' },
  { id: 'influencer', department: 'marketing', title: 'Influencer Campaign Planning', titleBn: 'Influencer Campaign Planning', description: 'Creator collaboration plan and briefs.', deliverables: ['Creator list', 'Brief', 'Collab flow'], priceFrom: 12000, timeline: '4 days', aiAction: 'Generate influencer campaign plan', serviceRequestLabel: 'Request Influencer Campaign', routeSlug: 'influencer-campaign-planning' },
  { id: 'brand-awareness', department: 'marketing', title: 'Brand Awareness Campaign', titleBn: 'Brand Awareness Campaign', description: 'Top-of-funnel awareness and reach.', deliverables: ['Messaging', 'Creative ideas', 'Placement plan'], priceFrom: 15000, timeline: '5 days', aiAction: 'Generate awareness campaign', serviceRequestLabel: 'Request Brand Awareness Campaign', routeSlug: 'brand-awareness-campaign' },
  { id: 'conversion', department: 'marketing', title: 'Conversion Campaign', titleBn: 'Conversion Campaign', description: 'Direct response campaign planning.', deliverables: ['Offer', 'Copy', 'Landing brief'], priceFrom: 18000, timeline: '5 days', aiAction: 'Generate conversion campaign', serviceRequestLabel: 'Request Conversion Campaign', routeSlug: 'conversion-campaign' },
  { id: 'landing-funnel', department: 'marketing', title: 'Landing Page Funnel Strategy', titleBn: 'Landing Page Funnel Strategy', description: 'Funnel plan for landing page conversion.', deliverables: ['Page flow', 'CTA map', 'A/B ideas'], priceFrom: 18000, timeline: '5 days', aiAction: 'Generate landing funnel strategy', serviceRequestLabel: 'Request Landing Funnel Strategy', routeSlug: 'landing-page-funnel-strategy' },
  { id: 'marketing-audit', department: 'marketing', title: 'Marketing Audit', titleBn: 'Marketing Audit', description: 'Audit your current marketing setup.', deliverables: ['Audit report', 'Fix list', 'Priorities'], priceFrom: 10000, timeline: '3 days', aiAction: 'Generate marketing audit', serviceRequestLabel: 'Request Marketing Audit', routeSlug: 'marketing-audit' },
  { id: 'competitor-analysis', department: 'marketing', title: 'Competitor Analysis', titleBn: 'Competitor Analysis', description: 'Market and competitor insights.', deliverables: ['Competitor map', 'Positioning notes', 'Opportunity gaps'], priceFrom: 9000, timeline: '3 days', aiAction: 'Generate competitor analysis', serviceRequestLabel: 'Request Competitor Analysis', routeSlug: 'competitor-analysis' },
  { id: 'offer-engineering', department: 'marketing', title: 'Offer Engineering', titleBn: 'Offer Engineering', description: 'Build irresistible offers and bonuses.', deliverables: ['Offer stack', 'Pricing logic', 'Urgency'], priceFrom: 14000, timeline: '4 days', aiAction: 'Generate offer engineering plan', serviceRequestLabel: 'Request Offer Engineering', routeSlug: 'offer-engineering' },
  { id: 'monthly-retainer', department: 'marketing', title: 'Monthly Growth Retainer', titleBn: 'Monthly Growth Retainer', description: 'Done-for-you growth retainer.', deliverables: ['Monthly plan', 'Weekly updates', 'Reporting'], priceFrom: 35000, timeline: 'Monthly', aiAction: 'Generate retainer plan', serviceRequestLabel: 'Request Monthly Retainer', routeSlug: 'monthly-growth-retainer' },
];

export const developmentServices: DepartmentService[] = [
  { id: 'website-dev', department: 'development', title: 'Business Website Development', titleBn: 'Business Website Development', description: 'Premium business website with fast load and clear CTA.', deliverables: ['Home', 'About', 'Contact'], priceFrom: 25000, timeline: '7-14 days', aiAction: 'Generate website brief', serviceRequestLabel: 'Request Website Development', routeSlug: 'business-website-development' },
  { id: 'landing-dev', department: 'development', title: 'Landing Page Development', titleBn: 'Landing Page Development', description: 'High-converting landing pages.', deliverables: ['Section map', 'Responsive UI', 'Contact CTA'], priceFrom: 18000, timeline: '5-7 days', aiAction: 'Generate landing page brief', serviceRequestLabel: 'Request Landing Page Development', routeSlug: 'landing-page-development' },
  { id: 'ecom-dev', department: 'development', title: 'Ecommerce Store Development', titleBn: 'Ecommerce Store Development', description: 'Bangladesh-ready ecommerce system.', deliverables: ['Catalog', 'Checkout', 'Delivery logic'], priceFrom: 40000, timeline: '14-21 days', aiAction: 'Generate ecommerce brief', serviceRequestLabel: 'Request Ecommerce Development', routeSlug: 'ecommerce-store-development' },
  { id: 'shopify', department: 'development', title: 'Shopify Store Setup', titleBn: 'Shopify Store Setup', description: 'Store setup for Shopify merchants.', deliverables: ['Theme setup', 'Products', 'Policies'], priceFrom: 30000, timeline: '7-10 days', aiAction: 'Generate Shopify brief', serviceRequestLabel: 'Request Shopify Setup', routeSlug: 'shopify-store-setup' },
  { id: 'woocommerce', department: 'development', title: 'WooCommerce Store Setup', titleBn: 'WooCommerce Store Setup', description: 'WordPress store setup and launch.', deliverables: ['Theme', 'Products', 'Payments'], priceFrom: 28000, timeline: '7-10 days', aiAction: 'Generate WooCommerce brief', serviceRequestLabel: 'Request WooCommerce Setup', routeSlug: 'woocommerce-store-setup' },
  { id: 'custom-web', department: 'development', title: 'Custom Web Application', titleBn: 'Custom Web Application', description: 'Custom business web app.', deliverables: ['UI', 'API', 'Admin'], priceFrom: 60000, timeline: '2-4 weeks', aiAction: 'Generate web app brief', serviceRequestLabel: 'Request Custom Web App', routeSlug: 'custom-web-application' },
  { id: 'saas-mvp', department: 'development', title: 'SaaS MVP Development', titleBn: 'SaaS MVP Development', description: 'Launch-ready SaaS MVP', deliverables: ['Core flows', 'Auth', 'Billing'], priceFrom: 90000, timeline: '3-6 weeks', aiAction: 'Generate SaaS brief', serviceRequestLabel: 'Request SaaS MVP', routeSlug: 'saas-mvp-development' },
  { id: 'mobile-app', department: 'development', title: 'Mobile App Development', titleBn: 'Mobile App Development', description: 'Mobile-first product builds.', deliverables: ['Screens', 'Navigation', 'Store build prep'], priceFrom: 70000, timeline: '3-6 weeks', aiAction: 'Generate mobile app brief', serviceRequestLabel: 'Request Mobile App', routeSlug: 'mobile-app-development' },
  { id: 'android-app', department: 'development', title: 'Android App Development', titleBn: 'Android App Development', description: 'Android focused native app.', deliverables: ['APK', 'Play Store prep', 'QA'], priceFrom: 50000, timeline: '3-5 weeks', aiAction: 'Generate Android app brief', serviceRequestLabel: 'Request Android App', routeSlug: 'android-app-development' },
  { id: 'ios-app', department: 'development', title: 'iOS App Development', titleBn: 'iOS App Development', description: 'iPhone-ready app builds.', deliverables: ['Screens', 'Build config', 'App Store prep'], priceFrom: 60000, timeline: '3-5 weeks', aiAction: 'Generate iOS app brief', serviceRequestLabel: 'Request iOS App', routeSlug: 'ios-app-development' },
  { id: 'expo-app', department: 'development', title: 'Cross-platform Expo App', titleBn: 'Cross-platform Expo App', description: 'Expo / React Native delivery.', deliverables: ['iOS + Android', 'OTA-ready setup', 'QA'], priceFrom: 65000, timeline: '3-6 weeks', aiAction: 'Generate Expo app brief', serviceRequestLabel: 'Request Expo App', routeSlug: 'expo-react-native-app' },
  { id: 'desktop', department: 'development', title: 'Desktop Software', titleBn: 'Desktop Software', description: 'Desktop workflow tools.', deliverables: ['UI', 'Installer', 'Core flows'], priceFrom: 60000, timeline: '3-6 weeks', aiAction: 'Generate desktop brief', serviceRequestLabel: 'Request Desktop Software', routeSlug: 'desktop-software' },
  { id: 'admin-dashboard', department: 'development', title: 'Admin Dashboard', titleBn: 'Admin Dashboard', description: 'Back-office dashboard and control room.', deliverables: ['Overview', 'Table views', 'Actions'], priceFrom: 35000, timeline: '1-3 weeks', aiAction: 'Generate admin dashboard brief', serviceRequestLabel: 'Request Admin Dashboard', routeSlug: 'admin-dashboard' },
  { id: 'client-portal', department: 'development', title: 'Client Portal', titleBn: 'Client Portal', description: 'Client-facing portal for updates.', deliverables: ['Login', 'Status', 'Uploads'], priceFrom: 35000, timeline: '1-3 weeks', aiAction: 'Generate client portal brief', serviceRequestLabel: 'Request Client Portal', routeSlug: 'client-portal' },
  { id: 'crm-dev', department: 'development', title: 'CRM Development', titleBn: 'CRM Development', description: 'Lead tracking and follow-up system.', deliverables: ['Lead table', 'Pipeline', 'Tasks'], priceFrom: 45000, timeline: '2-4 weeks', aiAction: 'Generate CRM brief', serviceRequestLabel: 'Request CRM Development', routeSlug: 'crm-development' },
  { id: 'booking', department: 'development', title: 'Booking System', titleBn: 'Booking System', description: 'Schedule-based booking flow.', deliverables: ['Calendar', 'Slot logic', 'Notifications'], priceFrom: 40000, timeline: '2-3 weeks', aiAction: 'Generate booking system brief', serviceRequestLabel: 'Request Booking System', routeSlug: 'booking-system' },
  { id: 'inventory', department: 'development', title: 'Inventory System', titleBn: 'Inventory System', description: 'Stock and inventory management.', deliverables: ['Stock list', 'Adjustments', 'Alerts'], priceFrom: 45000, timeline: '2-4 weeks', aiAction: 'Generate inventory brief', serviceRequestLabel: 'Request Inventory System', routeSlug: 'inventory-system' },
  { id: 'pos', department: 'development', title: 'POS System', titleBn: 'POS System', description: 'Retail POS for small businesses.', deliverables: ['Sales screen', 'Receipt', 'Cash flow'], priceFrom: 50000, timeline: '2-4 weeks', aiAction: 'Generate POS brief', serviceRequestLabel: 'Request POS System', routeSlug: 'pos-system' },
  { id: 'payment-proof', department: 'development', title: 'Payment Proof System', titleBn: 'Payment Proof System', description: 'Manual payment verification workflow.', deliverables: ['Upload flow', 'Admin verify', 'Status sync'], priceFrom: 25000, timeline: '1-2 weeks', aiAction: 'Generate payment proof brief', serviceRequestLabel: 'Request Payment Proof System', routeSlug: 'payment-proof-system' },
  { id: 'marketplace-platform', department: 'development', title: 'Marketplace Platform', titleBn: 'Marketplace Platform', description: 'Listing and purchase platform.', deliverables: ['Listings', 'Orders', 'Payments'], priceFrom: 70000, timeline: '3-6 weeks', aiAction: 'Generate marketplace brief', serviceRequestLabel: 'Request Marketplace Platform', routeSlug: 'marketplace-platform' },
  { id: 'ai-integration', department: 'development', title: 'AI Tool Integration', titleBn: 'AI Tool Integration', description: 'AI engine and provider integration.', deliverables: ['Router', 'Tool catalog', 'History'], priceFrom: 50000, timeline: '2-4 weeks', aiAction: 'Generate AI integration brief', serviceRequestLabel: 'Request AI Tool Integration', routeSlug: 'ai-tool-integration' },
  { id: 'chatbot', department: 'development', title: 'Chatbot Integration', titleBn: 'Chatbot Integration', description: 'Website and messenger chatbot setup.', deliverables: ['Bot flow', 'Fallbacks', 'Lead capture'], priceFrom: 30000, timeline: '1-3 weeks', aiAction: 'Generate chatbot brief', serviceRequestLabel: 'Request Chatbot Integration', routeSlug: 'chatbot-integration' },
  { id: 'api-integration', department: 'development', title: 'API Integration', titleBn: 'API Integration', description: 'Connect third-party APIs.', deliverables: ['API map', 'Endpoints', 'Testing'], priceFrom: 25000, timeline: '1-3 weeks', aiAction: 'Generate API brief', serviceRequestLabel: 'Request API Integration', routeSlug: 'api-integration' },
  { id: 'automation', department: 'development', title: 'Automation System', titleBn: 'Automation System', description: 'Simple workflow automations.', deliverables: ['Triggers', 'Actions', 'Rules'], priceFrom: 35000, timeline: '1-3 weeks', aiAction: 'Generate automation brief', serviceRequestLabel: 'Request Automation System', routeSlug: 'automation-system' },
  { id: 'database', department: 'development', title: 'Database Setup', titleBn: 'Database Setup', description: 'Schema and data setup.', deliverables: ['Schema', 'Seeds', 'Policies'], priceFrom: 20000, timeline: '3-7 days', aiAction: 'Generate database brief', serviceRequestLabel: 'Request Database Setup', routeSlug: 'database-setup' },
  { id: 'supabase-firebase', department: 'development', title: 'Supabase/Firebase Setup', titleBn: 'Supabase/Firebase Setup', description: 'Backend and auth setup.', deliverables: ['Auth', 'Schema', 'Storage'], priceFrom: 25000, timeline: '4-7 days', aiAction: 'Generate backend setup brief', serviceRequestLabel: 'Request Supabase/Firebase Setup', routeSlug: 'supabase-firebase-setup' },
  { id: 'backend-api', department: 'development', title: 'Backend API Development', titleBn: 'Backend API Development', description: 'API development and integration.', deliverables: ['Routes', 'Auth', 'Testing'], priceFrom: 50000, timeline: '2-4 weeks', aiAction: 'Generate backend API brief', serviceRequestLabel: 'Request Backend API Development', routeSlug: 'backend-api-development' },
  { id: 'uiux', department: 'development', title: 'UI/UX Design', titleBn: 'UI/UX Design', description: 'Premium screen and flow design.', deliverables: ['Wireframe', 'Visual system', 'Prototype'], priceFrom: 25000, timeline: '5-10 days', aiAction: 'Generate UI/UX brief', serviceRequestLabel: 'Request UI/UX Design', routeSlug: 'ui-ux-design' },
  { id: 'redesign', department: 'development', title: 'App Redesign', titleBn: 'App Redesign', description: 'Make the current product feel premium.', deliverables: ['Audit', 'New UI', 'Refactor plan'], priceFrom: 35000, timeline: '1-3 weeks', aiAction: 'Generate app redesign brief', serviceRequestLabel: 'Request App Redesign', routeSlug: 'app-redesign' },
  { id: 'maintenance', department: 'development', title: 'Maintenance & Support', titleBn: 'Maintenance & Support', description: 'Ongoing fixes and small updates.', deliverables: ['Bug fixes', 'Updates', 'Support'], priceFrom: 15000, timeline: 'Monthly', aiAction: 'Generate maintenance brief', serviceRequestLabel: 'Request Maintenance & Support', routeSlug: 'maintenance-and-support' },
];

export const crmLeadStatuses = ['new', 'contacted', 'interested', 'proposal_sent', 'awaiting_payment', 'paid', 'delivered', 'lost'] as const;
export const leadSources = ['Facebook', 'Instagram', 'TikTok', 'Website', 'Referral', 'WhatsApp', 'Manual', 'Other'] as const;
export const providerDailyUsageLimit = 80;

export function aiProviderStatusFromEnv(): AiProviderStatus[] {
  const useEdge = String(process.env.EXPO_PUBLIC_USE_EDGE_AI || '').toLowerCase() === 'true';
  const edgeUrl = process.env.EXPO_PUBLIC_AI_EDGE_FUNCTION_URL;
  return aiProviders.map((provider) => {
    if (provider.id === 'mock') return provider;
    if (provider.id === 'edge') {
      return {
        ...provider,
        notes: useEdge && edgeUrl ? 'Edge function configured in client env.' : 'Set EXPO_PUBLIC_USE_EDGE_AI and EXPO_PUBLIC_AI_EDGE_FUNCTION_URL.',
      };
    }
    return {
      ...provider,
      notes: `${provider.notes} ${provider.envKeys.length ? `Need ${provider.envKeys.join(', ')}` : ''}`.trim(),
    };
  });
}

export const aiModelGroups = Object.entries(modelCatalogByProvider()).map(([provider, models]) => ({
  provider,
  models,
  dailyUsageLimit: providerDailyUsageLimit,
}));

export function modelCatalogByProvider() {
  return aiModels.reduce<Record<string, AiModel[]>>((acc, model) => {
    acc[model.provider] = acc[model.provider] || [];
    acc[model.provider].push(model);
    return acc;
  }, {});
}

export function toolsByCategory() {
  return aiTools.reduce<Record<string, AiTool[]>>((acc, toolItem) => {
    acc[toolItem.category] = acc[toolItem.category] || [];
    acc[toolItem.category].push(toolItem);
    return acc;
  }, {});
}

export function departmentServicesByRoute(routeSlug: string) {
  return [...marketingServices, ...developmentServices].find((service) => service.routeSlug === routeSlug) || null;
}
