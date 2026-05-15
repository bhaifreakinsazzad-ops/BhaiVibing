export type SmartCardType =
  | 'founder_50'
  | 'agent'
  | 'starter'
  | 'growth_pro'
  | 'product'
  | 'maals'
  | 'client'
  | 'elite';

export type SmartCardStatus =
  | 'unassigned'
  | 'reserved'
  | 'pending_payment'
  | 'verification_pending'
  | 'active'
  | 'lost'
  | 'deactivated'
  | 'replaced';

export type SmartCardBatch = {
  id: string;
  label: string;
  price: number;
  reservationAmount: number;
  description: string;
  limit: number;
  badge: string;
  color: string;
};

export type SmartCardBenefit = {
  id: string;
  title: string;
  description: string;
  limitQuantity: number;
  category: 'access' | 'service' | 'asset' | 'support' | 'credit' | 'ai';
  creditAmount?: number;
};

export type SmartCardPackage = {
  id: SmartCardType;
  title: string;
  subtitle: string;
  publicDescription: string;
  badge: string;
  color: string;
  placeholderPrice: string;
  visible: boolean;
};

export const founder50Batches: SmartCardBatch[] = [
  {
    id: 'super_early_founder',
    label: 'Super Early Founder',
    price: 6999,
    reservationAmount: 999,
    description: 'First 10 cards. Best public launch pricing.',
    limit: 10,
    badge: 'First 10',
    color: '#22C55E',
  },
  {
    id: 'founder_batch',
    label: 'Founder Batch',
    price: 9999,
    reservationAmount: 999,
    description: 'Next 20 cards. Founder access continues.',
    limit: 20,
    badge: 'Next 20',
    color: '#14B8A6',
  },
  {
    id: 'final_founder_batch',
    label: 'Final Founder Batch',
    price: 14999,
    reservationAmount: 999,
    description: 'Last 20 cards. Limited final batch.',
    limit: 20,
    badge: 'Last 20',
    color: '#60A5FA',
  },
];

export const smartCardPackages: SmartCardPackage[] = [
  {
    id: 'founder_50',
    title: 'Founder 50',
    subtitle: 'Physical-digital founder access card',
    publicDescription: 'Lifetime dashboard access + founder benefits + limited edition NFC/QR card.',
    badge: 'Public launch focus',
    color: '#A3E635',
    placeholderPrice: '৳999 reservation / ৳6,999-৳14,999 launch batches',
    visible: true,
  },
  {
    id: 'agent',
    title: 'Agent Card',
    subtitle: 'Internal / coming soon',
    publicDescription: 'Future agent access and automation badge.',
    badge: 'Coming soon',
    color: '#38BDF8',
    placeholderPrice: '৳4,999-৳49,999+',
    visible: false,
  },
  {
    id: 'starter',
    title: 'Starter Card',
    subtitle: 'Internal / coming soon',
    publicDescription: 'Entry-level digital access and credits.',
    badge: 'Coming soon',
    color: '#F97316',
    placeholderPrice: '৳2,999-৳4,999',
    visible: false,
  },
  {
    id: 'growth_pro',
    title: 'Growth Pro Card',
    subtitle: 'Internal / coming soon',
    publicDescription: 'Retainer bundle with growth perks.',
    badge: 'Coming soon',
    color: '#EC4899',
    placeholderPrice: '৳19,999+',
    visible: false,
  },
  {
    id: 'product',
    title: 'Product Card',
    subtitle: 'Internal / coming soon',
    publicDescription: 'Product access and small ticket bundles.',
    badge: 'Coming soon',
    color: '#FACC15',
    placeholderPrice: '৳999-৳2,999',
    visible: false,
  },
  {
    id: 'maals',
    title: 'Maals Card',
    subtitle: 'Internal / coming soon',
    publicDescription: 'Wallet / credit card future product.',
    badge: 'Coming soon',
    color: '#F59E0B',
    placeholderPrice: '৳1,000 / ৳5,000 / ৳10,000 / ৳25,000',
    visible: false,
  },
  {
    id: 'client',
    title: 'Client Card',
    subtitle: 'Internal / coming soon',
    publicDescription: 'Custom client access for agency work.',
    badge: 'Coming soon',
    color: '#14B8A6',
    placeholderPrice: 'Included / custom',
    visible: false,
  },
  {
    id: 'elite',
    title: 'Elite Card',
    subtitle: 'Internal / coming soon',
    publicDescription: 'High-ticket private access card.',
    badge: 'Coming soon',
    color: '#A855F7',
    placeholderPrice: 'Custom',
    visible: false,
  },
];

export const founder50Benefits: SmartCardBenefit[] = [
  { id: 'dashboard_access', title: 'Lifetime dashboard access', description: 'Private founder dashboard access for the card owner.', limitQuantity: 1, category: 'access' },
  { id: 'founder_badge', title: 'Founder badge', description: 'Premium founder badge on profile and smart card pages.', limitQuantity: 1, category: 'access' },
  { id: 'starter_landing', title: '1 starter landing page', description: 'One starter landing page request included.', limitQuantity: 1, category: 'service' },
  { id: 'logo_starter', title: 'Logo starter kit', description: 'Founder logo direction and starter logo concepts.', limitQuantity: 1, category: 'asset' },
  { id: 'content_pack', title: 'Content starter pack', description: 'Bangla/Banglish content pack for launch.', limitQuantity: 1, category: 'asset' },
  { id: 'audience_setup', title: 'Facebook ads audience setup', description: 'Audience structure for launch ads.', limitQuantity: 1, category: 'service' },
  { id: 'digital_products', title: 'Selected digital products', description: 'Locked/unlocked digital assets for founder members.', limitQuantity: 2, category: 'asset' },
  { id: 'service_credits', title: 'Fixed service credits', description: 'Founder-only credits for service requests.', limitQuantity: 1, category: 'credit', creditAmount: 2500 },
  { id: 'priority_support', title: 'Priority support', description: 'Founder queue priority for support requests.', limitQuantity: 10, category: 'support' },
  { id: 'founder_discount', title: 'Founder discount', description: 'Founder-only discount for future services and bundles.', limitQuantity: 1, category: 'access' },
  { id: 'ai_agent_blueprint', title: 'Free AI Agent Blueprint', description: 'AI Agent blueprint request included for Founder 50.', limitQuantity: 1, category: 'ai' },
];

export const smartCardDesigns = [
  { id: 'lime_pulse', label: 'Lime Pulse', color: '#A3E635' },
  { id: 'aqua_matrix', label: 'Aqua Matrix', color: '#14B8A6' },
  { id: 'circuit_blue', label: 'Circuit Blue', color: '#60A5FA' },
  { id: 'pearl_hologram', label: 'Pearl Hologram', color: '#E879F9' },
  { id: 'lime_storm', label: 'Lime Storm', color: '#22C55E' },
];

export const smartCardStatuses: SmartCardStatus[] = ['unassigned', 'reserved', 'pending_payment', 'verification_pending', 'active', 'lost', 'deactivated', 'replaced'];

export function normalizeCardIdentifier(value: string) {
  const raw = String(value || '').trim().toUpperCase().replace(/^\/PASS\//, '').replace(/^PASS\//, '').replace(/^PASS-/, '').replace(/\s+/g, '');
  if (!raw) return '';
  if (/^\d+$/.test(raw)) return raw.padStart(4, '0');
  return raw;
}

export function founder50BatchForIndex(index: number) {
  if (index <= 10) return founder50Batches[0];
  if (index <= 30) return founder50Batches[1];
  return founder50Batches[2];
}

export default function SmartCardConstantsRoute() {
  return null;
}
