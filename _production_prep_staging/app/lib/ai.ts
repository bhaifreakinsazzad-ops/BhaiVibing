import { generateAiOutput } from './ai-engine';

// ============================================================
// DhandaBuzz AI generator bridge.
// The production path now routes through ai-engine.ts, which can
// use the Supabase Edge Function or safe mock fallback.
// ============================================================

export type GeneratorInput = {
  businessType: string;
  businessName?: string;
  audience: string;
  district?: string;
  product: string;
  goal: string;
  tone: string;
  language: 'Bangla' | 'Banglish' | 'English' | string;
  outputType?: string;
  sessionToken?: string | null;
  toolId?: string;
  serviceSlug?: string;
  department?: string;
};

export type GeneratorSection = {
  key: string;
  label: string;
  text: string;
};

export type GeneratorResult = {
  inputs: GeneratorInput;
  generatedAt: string;
  sections: GeneratorSection[];
};

// -------- helpers ----------
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

function nameSeeds(biz: string, product: string, lang: string) {
  const en = ['BD', 'Hub', 'Co', 'Mart', 'Spot', 'Shop', 'Lab', 'House', 'Bazaar', 'Studio'];
  const bn = ['ঘর', 'বাজার', 'হাব', 'স্টোর', 'কুটির', 'মার্ট'];
  const root = (product || biz).split(' ')[0] || 'Buzz';
  const tail = lang === 'Bangla' ? bn : en;
  return [
    `${root}${pick(tail)}`,
    `${root}${pick(tail)}${pick(['BD', '24', 'Pro', ''])}`,
    `${pick(['Glow', 'Shop', 'Smart', 'Daily', 'Fresh'])}${root}`,
    `${root}.com.bd`,
    `${pick(['Dhanda', 'Khushi', 'Asha'])}${root}`,
  ];
}

function isBangla(lang: string) {
  return lang.toLowerCase().includes('bangla') && !lang.toLowerCase().includes('banglish');
}
function isBanglish(lang: string) {
  return lang.toLowerCase().includes('banglish');
}

// -------- generators per section --------
function genTagline(i: GeneratorInput): string {
  const name = i.businessName || pick(['GlowMart', 'TaazaShop', 'AmarBazaar']);
  if (isBangla(i.language)) {
    return `${name} — ${i.product} এর জন্য বাংলাদেশের সবচেয়ে বিশ্বস্ত ঠিকানা।`;
  }
  if (isBanglish(i.language)) {
    return `${name} — apnar ${i.product} er jonno trusted Bangladeshi solution.`;
  }
  return `${name} — Bangladesh's trusted destination for ${i.product}.`;
}

function genBio(i: GeneratorInput): string {
  const name = i.businessName || 'Our brand';
  if (isBangla(i.language)) {
    return `${name} হলো ${i.businessType.toLowerCase()} নিয়ে কাজ করা একটি Bangladeshi brand। আমরা ${i.audience.toLowerCase()}-দের জন্য ${i.product} সরাসরি ${i.district || 'সারা বাংলাদেশে'} ডেলিভারি করি। লক্ষ্য: ${i.goal.toLowerCase()}।`;
  }
  if (isBanglish(i.language)) {
    return `${name} ekta Bangladeshi ${i.businessType} brand. Amra ${i.audience.toLowerCase()} der jonno best ${i.product} ${i.district || 'all over BD'}-te deliver kori. Goal: ${i.goal.toLowerCase()}.`;
  }
  return `${name} is a Bangladeshi ${i.businessType.toLowerCase()} brand offering ${i.product} for ${i.audience.toLowerCase()} across ${i.district || 'Bangladesh'}. Built around one goal — ${i.goal.toLowerCase()}.`;
}

function genFbIntro(i: GeneratorInput): string {
  const name = i.businessName || 'Page';
  if (isBangla(i.language)) {
    return `স্বাগতম ${name} পেজে! আমরা ${i.product} নিয়ে কাজ করি, লক্ষ্য — ${i.goal.toLowerCase()}। অর্ডার, প্রশ্ন বা পরামর্শের জন্য Message দিন।`;
  }
  if (isBanglish(i.language)) {
    return `Welcome to ${name}! Amra ${i.product} niye kaaj kori. Order, question ba consultation er jonno message din. Goal: ${i.goal}.`;
  }
  return `Welcome to ${name}! We offer ${i.product} for ${i.audience}. DM us for orders or questions. Mission: ${i.goal}.`;
}

function genFbPosts(i: GeneratorInput): string {
  const name = i.businessName || 'আমরা';
  if (isBangla(i.language)) {
    return [
      `১) ${name}-এর নতুন ${i.product} এসে গেছে — সীমিত স্টক, আজই অর্ডার করুন। 🚚`,
      `২) কেন ${i.audience}-রা আমাদের ${i.product} পছন্দ করছেন? 5টি কারণ comment-এ লিখুন “চাই”। 💚`,
      `৩) আজকের অফার: প্রথম ১০০ অর্ডারে ফ্রি ডেলিভারি (${i.district || 'সারা দেশে'})।`,
    ].join('\n');
  }
  if (isBanglish(i.language)) {
    return [
      `1) ${name}-er notun ${i.product} eshe geche — limited stock, ajke order korun!`,
      `2) Keno ${i.audience} amader ${i.product} pochondo korche? Comment-e "chai" likhun.`,
      `3) Ajker offer: prothom 100 order-e free delivery (${i.district || 'whole BD'}).`,
    ].join('\n');
  }
  return [
    `1) New ${i.product} just landed at ${name} — limited stock, order today.`,
    `2) Why ${i.audience} love our ${i.product}: 5 reasons in comments.`,
    `3) Today's offer: free delivery for first 100 orders across ${i.district || 'Bangladesh'}.`,
  ].join('\n');
}

function genAdHooks(i: GeneratorInput): string {
  if (isBangla(i.language)) {
    return [
      `১) ${i.audience}রা কেন এই ${i.product} এ switch করছেন?`,
      `২) মাত্র ৭ দিনে ${i.goal} — আপনি কি এখনো অপেক্ষা করছেন?`,
      `৩) ${i.district || 'বাংলাদেশের'} smart বায়াররা যেটা ব্যবহার করছেন।`,
    ].join('\n');
  }
  if (isBanglish(i.language)) {
    return [
      `1) ${i.audience} ra keno ei ${i.product} e switch korche?`,
      `2) Matro 7 din-e ${i.goal} — apni ki ekhono wait korchen?`,
      `3) ${i.district || 'BD'}-r smart buyer ra eta-i use korche.`,
    ].join('\n');
  }
  return [
    `1) Why are ${i.audience} switching to this ${i.product}?`,
    `2) Achieve ${i.goal} in 7 days — still waiting?`,
    `3) What smart buyers in ${i.district || 'Bangladesh'} are using right now.`,
  ].join('\n');
}

function genMessengerScript(i: GeneratorInput): string {
  if (isBangla(i.language)) {
    return `স্যার/আপু, আসসালামু আলাইকুম 👋\nআপনি ${i.product} সম্পর্কে জানতে চেয়েছেন — আমাদের কাছে এখন ৩টি option আছে। আপনার বাজেট ও দরকার বলুন, আমি সঠিক option suggest করি।\nDelivery: ${i.district || 'সারা বাংলাদেশে'}, cash on delivery available।`;
  }
  if (isBanglish(i.language)) {
    return `Assalamu Alaikum 👋\nApni ${i.product} niye ask korechen — amader kache ekhon 3 ta option ache. Apnar budget r dorkar bolen, ami best option suggest kori.\nDelivery: ${i.district || 'all BD'}, COD available.`;
  }
  return `Hi! Thanks for messaging us about ${i.product}. We currently have 3 options. Could you share your budget and what you need? I'll suggest the best fit. Delivery available across ${i.district || 'Bangladesh'}, COD also.`;
}

function genOfferIdea(i: GeneratorInput): string {
  if (isBangla(i.language)) {
    return `Launch Offer: প্রথম ৫০ অর্ডারে ${i.product}-এর সাথে একটি ফ্রি gift + ফ্রি ডেলিভারি। শেষ তারিখ: এই সপ্তাহ।`;
  }
  if (isBanglish(i.language)) {
    return `Launch offer: prothom 50 order-e ${i.product}-er sathe ekta free gift + free delivery. Last date: ei week.`;
  }
  return `Launch Offer: First 50 orders of ${i.product} get a free gift + free delivery. Ends this week.`;
}

function genCTA(i: GeneratorInput): string {
  if (isBangla(i.language)) {
    return `এখনই Message করুন “${i.product} চাই” — আমরা ৩০ মিনিটের মধ্যে reply করবো।`;
  }
  if (isBanglish(i.language)) {
    return `Ekhoni message korun "${i.product} chai" — amra 30 min e reply korbo.`;
  }
  return `Message us "${i.product}" now — we reply within 30 minutes.`;
}

function genNextAction(i: GeneratorInput): string {
  return isBangla(i.language)
    ? `পরবর্তী ধাপ: এই content গুলো Save করুন, তারপর Service Request দিয়ে human review নিন অথবা Marketplace থেকে ${i.product} এর জন্য একটি content pack কিনুন।`
    : isBanglish(i.language)
    ? `Next step: Ei content gulo Save korun, tarpor Service Request diye human review nin or Marketplace theke ${i.product}-er jonno content pack kinun.`
    : `Next action: Save these outputs, then request a human review or buy a matching content pack from the Marketplace.`;
}

// -------- main mock generator ----------
export function mockGenerate(input: GeneratorInput): GeneratorResult {
  const names = nameSeeds(input.businessType, input.product, input.language);
  const sections: GeneratorSection[] = [
    { key: 'names', label: '1. Business Name Ideas', text: names.join(', ') },
    { key: 'tagline', label: '2. Tagline', text: genTagline(input) },
    { key: 'bio', label: '3. Short Bio', text: genBio(input) },
    { key: 'fb_intro', label: '4. Facebook Page Intro', text: genFbIntro(input) },
    { key: 'fb_posts', label: '5. Facebook Post Ideas (x3)', text: genFbPosts(input) },
    { key: 'ad_hooks', label: '6. Ad Hooks (x3)', text: genAdHooks(input) },
    { key: 'messenger', label: '7. Messenger Reply Script', text: genMessengerScript(input) },
    { key: 'offer', label: '8. Offer Idea', text: genOfferIdea(input) },
    { key: 'cta', label: '9. Call To Action', text: genCTA(input) },
    { key: 'next', label: '10. Next Action Recommendation', text: genNextAction(input) },
  ];
  return {
    inputs: input,
    generatedAt: new Date().toISOString(),
    sections,
  };
}

// -------- API-ready entry point ----------
// WARNING: client-side OpenAI is kept only as a legacy fallback.
// Production should use the Supabase Edge Function path below.
// We keep the surface async so the screen code never changes.
export async function generateContent(input: GeneratorInput): Promise<GeneratorResult> {
  try {
    const output = await generateAiOutput({
      subject: input.outputType || input.product || input.businessType || 'DhandaBuzz task',
      businessType: input.businessType,
      audience: input.audience,
      district: input.district,
      product: input.product,
      goal: input.goal,
      tone: input.tone,
      language: input.language,
      toolId: input.toolId,
      serviceSlug: input.serviceSlug,
      department: input.department,
      sessionToken: input.sessionToken,
    });
    return {
      inputs: input,
      generatedAt: output.createdAt,
      sections: output.sections,
    };
  } catch {
    // Keep the old local mock as the last fallback.
  }

  try {
    const prompt = `Generate the 10 standard DhandaBuzz business content sections in ${input.language} for a ${input.businessType} called ${
      input.businessName || 'Untitled'
    } targeting ${input.audience} selling ${input.product} in ${input.district || 'Bangladesh'} with goal "${input.goal}" and tone "${input.tone}". Respond as a JSON array of {label, text}.`;
    const openAiKey =
      (typeof process !== 'undefined' && (process.env as any)?.EXPO_PUBLIC_OPENAI_API_KEY) || '';
    if (!openAiKey) return mockGenerate(input);

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${openAiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are DhandaBuzz, a Bangla/Banglish business content assistant.' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.8,
      }),
    });
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content || '';
    // Try to parse JSON; fall back to mock if anything fails
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) {
      return {
        inputs: input,
        generatedAt: new Date().toISOString(),
        sections: parsed.map((s: any, idx: number) => ({
          key: `s${idx}`,
          label: String(s.label || `Section ${idx + 1}`),
          text: String(s.text || ''),
        })),
      };
    }
  } catch {
    // fall through
  }
  return mockGenerate(input);
}

export default function AiRoute() {
  return null;
}
