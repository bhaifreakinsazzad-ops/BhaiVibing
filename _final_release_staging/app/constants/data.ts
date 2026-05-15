// ============================================================
// DhandaBuzz — Seed Data
// Source of truth for services, marketplace, plans, payment methods,
// statuses, FAQ. All BDT, Bangla/Banglish where appropriate.
// ============================================================

export const services = [
  {
    id: 'sge',
    title: 'Starter Growth Engine',
    titleBn: 'স্টার্টার গ্রোথ ইঞ্জিন',
    desc: 'Small businesses ও online sellers এর জন্য complete Facebook campaign setup।',
    price: '৳14,999',
    priceLabel: '/month',
    icon: 'rocket',
    color: '#10B981',
  },
  {
    id: 'msm',
    title: 'Messenger Sales Machine',
    titleBn: 'মেসেঞ্জার সেলস মেশিন',
    desc: 'Messenger ও WhatsApp এর মাধ্যমে sale close করার complete system।',
    price: '৳12,999',
    priceLabel: '/month',
    icon: 'chatbubbles',
    color: '#3B82F6',
  },
  {
    id: 'csp',
    title: 'Creative Sprint Pack',
    titleBn: 'ক্রিয়েটিভ স্প্রিন্ট প্যাক',
    desc: 'Regular content দরকার? Hooks, captions, ad copy সব এক প্যাকেজে।',
    price: '৳7,999',
    priceLabel: 'starts from',
    icon: 'color-palette',
    color: '#A855F7',
  },
  {
    id: 'web',
    title: 'Website / Landing Page',
    titleBn: 'ওয়েবসাইট ডেভেলপমেন্ট',
    desc: 'Mobile-friendly landing page, service page এবং contact form।',
    price: '৳19,999',
    priceLabel: 'starts from',
    icon: 'globe',
    color: '#14B8A6',
  },
  {
    id: 'ls',
    title: 'Launch Stack',
    titleBn: 'লঞ্চ স্ট্যাক',
    desc: 'New business launch করছেন? Complete launch package।',
    price: '৳39,999',
    priceLabel: 'starts from',
    icon: 'flash',
    color: '#FB923C',
  },
  {
    id: 'agb',
    title: 'AI Growth Blueprint',
    titleBn: 'এআই গ্রোথ ব্লুপ্রিন্ট',
    desc: 'Strategy দরকার? Business diagnostic ও 7-day action plan।',
    price: '৳4,999',
    priceLabel: 'starts from',
    icon: 'analytics',
    color: '#EC4899',
  },
  {
    id: 'asa',
    title: 'AI Sales Assistant',
    titleBn: 'এআই সেলস অ্যাসিস্ট্যান্ট',
    desc: 'AI-powered customer reply ও lead qualification automation।',
    price: '৳24,999',
    priceLabel: 'starts from',
    icon: 'sparkles',
    color: '#FACC15',
  },
];

// Master prompt seed listings
export const marketplaceItems = [
  {
    id: 'm1',
    title: 'AI Growth Blueprint',
    titleBn: 'সম্পূর্ণ বিজনেস গ্রোথ প্ল্যান',
    price: 4999,
    icon: 'rocket',
    color: '#10B981',
    category: 'AI Business Kit',
    desc: 'AI-driven business diagnostic এবং ৭ দিনের growth action plan। নতুন brand launch করতে চাইলে এটি দিয়েই শুরু করুন।',
    deliverables: ['Full business diagnostic report', '7-day action plan', 'AI content templates', 'Recommended offer stack'],
    status: 'active',
  },
  {
    id: 'm2',
    title: 'Facebook Content Starter Pack',
    titleBn: '৩০ দিনের ফেসবুক কন্টেন্ট',
    price: 999,
    icon: 'logo-facebook',
    color: '#3B82F6',
    category: 'Content Pack',
    desc: '৩০ দিনের ready Facebook post, caption এবং hook। প্রতিদিন কী post করবেন আর ভাবতে হবে না।',
    deliverables: ['30 ready-to-post captions', '30 hook ideas', 'Bangla + Banglish versions', 'Editable Google Doc'],
    status: 'active',
  },
  {
    id: 'm3',
    title: 'Messenger Sales Script Pack',
    titleBn: '৫০+ মেসেঞ্জার স্ক্রিপ্ট',
    price: 1499,
    icon: 'chatbubbles',
    color: '#A855F7',
    category: 'Marketing Template',
    desc: '৫০+ proven Messenger ও WhatsApp sales script — greeting, objection handling, closing সব আছে।',
    deliverables: ['Welcome scripts', 'Price objection replies', 'Closing scripts', 'Follow-up flow'],
    status: 'active',
  },
  {
    id: 'm4',
    title: 'Landing Page Copy Pack',
    titleBn: 'হাই-কনভার্টিং কপি টেমপ্লেট',
    price: 1999,
    icon: 'document-text',
    color: '#14B8A6',
    category: 'Website Template',
    desc: 'High-converting landing page copy framework। Hero, problem, solution, offer, CTA সব ready।',
    deliverables: ['Hero copy framework', 'Problem-Agitate-Solution sections', 'Offer & CTA examples', 'Trust badges copy'],
    status: 'active',
  },
  {
    id: 'm5',
    title: 'Small Business Launch Kit',
    titleBn: 'নতুন বিজনেস লঞ্চ কিট',
    price: 2999,
    icon: 'briefcase',
    color: '#FB923C',
    category: 'Service Package',
    desc: 'Brand new business launch করার সব কিছু — name, logo idea, content, FB setup checklist।',
    deliverables: ['Business name ideas', 'Brand voice guide', '14-day content calendar', 'Launch checklist'],
    status: 'active',
  },
];

export const marketplaceCategories = [
  'All',
  'AI Business Kit',
  'Content Pack',
  'Website Template',
  'Marketing Template',
  'Funnel Blueprint',
  'Service Package',
  'Business Idea Pack',
];

// Plans from master prompt
export const plans = [
  {
    name: 'Starter',
    price: 499,
    tagline: 'নতুন entrepreneur দের জন্য',
    features: [
      'Full AI Generator access',
      'Limited saved generations',
      'Basic dashboard',
      'Marketplace browsing',
      'Service request access',
    ],
    color: '#10B981',
  },
  {
    name: 'Growth',
    price: 1499,
    recommended: true,
    tagline: 'Growing business এর জন্য',
    features: [
      'More AI generations',
      'Saved outputs',
      'Service request priority',
      'Marketplace listing access',
      'Basic CRM tracking',
      'More maals/credits',
    ],
    color: '#14B8A6',
  },
  {
    name: 'Pro',
    price: 4999,
    tagline: 'Agency ও power user দের জন্য',
    features: [
      'Higher usage limits',
      'Priority support',
      'More listings',
      'Human review discount',
      'Premium templates',
      'Agency-level workflow',
    ],
    color: '#A855F7',
  },
];

// Master prompt: exact payment numbers (do not change)
export const paymentMethods = [
  { id: 'bkash', name: 'bKash Personal', number: '01778307704', color: '#E2136E', logo: 'bK', type: 'Personal' },
  { id: 'nagad', name: 'Nagad Personal', number: '01677975845', color: '#EE3124', logo: 'N', type: 'Personal' },
  { id: 'upay', name: 'Upay Personal', number: '01677975845', color: '#F58220', logo: 'U', type: 'Personal' },
  { id: 'rocket', name: 'Rocket Personal', number: '016779758453', color: '#8B1A8A', logo: 'R', type: 'Personal' },
];

export const paymentStatuses = [
  { key: 'not_paid', label: 'Not Paid', color: '#6B8578' },
  { key: 'verification_pending', label: 'Payment Verification Pending', color: '#FACC15' },
  { key: 'paid_verified', label: 'Paid / Verified', color: '#10B981' },
  { key: 'rejected', label: 'Payment Rejected', color: '#EF4444' },
  { key: 'refund_requested', label: 'Refund Requested', color: '#FB923C' },
  { key: 'refunded', label: 'Refunded', color: '#3B82F6' },
];

export const requestStatuses = [
  { key: 'new', label: 'New', color: '#3B82F6' },
  { key: 'contacted', label: 'Contacted', color: '#14B8A6' },
  { key: 'qualified', label: 'Qualified', color: '#10B981' },
  { key: 'proposal_sent', label: 'Proposal Sent', color: '#A855F7' },
  { key: 'awaiting_payment', label: 'Awaiting Payment', color: '#FACC15' },
  { key: 'payment_verification_pending', label: 'Payment Verification Pending', color: '#FACC15' },
  { key: 'paid_active', label: 'Paid / Active', color: '#10B981' },
  { key: 'in_progress', label: 'In Progress', color: '#3B82F6' },
  { key: 'client_review', label: 'Client Review', color: '#A855F7' },
  { key: 'revision', label: 'Revision', color: '#FB923C' },
  { key: 'delivered', label: 'Delivered', color: '#10B981' },
  { key: 'support', label: 'Support / Maintenance', color: '#14B8A6' },
  { key: 'closed', label: 'Closed', color: '#6B8578' },
  { key: 'cancelled', label: 'Cancelled', color: '#EF4444' },
];

export const ticketStatuses = [
  { key: 'new', label: 'New', color: '#3B82F6' },
  { key: 'open', label: 'Open', color: '#14B8A6' },
  { key: 'waiting', label: 'Waiting', color: '#FACC15' },
  { key: 'resolved', label: 'Resolved', color: '#10B981' },
  { key: 'closed', label: 'Closed', color: '#6B8578' },
];

export const listingStatuses = [
  { key: 'pending_approval', label: 'Pending Approval', color: '#FACC15' },
  { key: 'active', label: 'Active', color: '#10B981' },
  { key: 'rejected', label: 'Rejected', color: '#EF4444' },
  { key: 'archived', label: 'Archived', color: '#6B8578' },
];

export function normalizePaymentStatus(status?: string | null) {
  const value = String(status || 'verification_pending').toLowerCase();
  if (value === 'pending') return 'verification_pending';
  if (value === 'verified') return 'paid_verified';
  if (value === 'paid') return 'paid_verified';
  if (value === 'paid_verified') return 'paid_verified';
  if (value === 'verification_pending') return 'verification_pending';
  if (value === 'not_paid') return 'not_paid';
  if (value === 'rejected') return 'rejected';
  if (value === 'refund_requested') return 'refund_requested';
  if (value === 'refunded') return 'refunded';
  return value;
}

export function normalizeRequestStatus(status?: string | null) {
  const value = String(status || 'new').toLowerCase();
  if (value === 'payment_pending') return 'payment_verification_pending';
  if (value === 'pending') return 'payment_verification_pending';
  if (value === 'verified') return 'paid_active';
  if (value === 'support_maintenance') return 'support';
  return value;
}

export function normalizeTicketStatus(status?: string | null) {
  const value = String(status || 'new').toLowerCase();
  if (value === 'replied') return 'waiting';
  if (value === 'in_progress') return 'open';
  return value;
}

export function normalizeListingStatus(status?: string | null, activeFallback?: boolean) {
  const value = String(status || '').toLowerCase();
  if (value) return value;
  return activeFallback === false ? 'archived' : 'active';
}

function metaByKey(list: { key: string; label: string; color: string }[], status?: string | null) {
  const key = String(status || '').toLowerCase();
  return list.find((item) => item.key === key) || { key, label: status || key, color: '#6B8578' };
}

export function paymentStatusMeta(status?: string | null) {
  return metaByKey(paymentStatuses, normalizePaymentStatus(status));
}

export function requestStatusMeta(status?: string | null) {
  return metaByKey(requestStatuses, normalizeRequestStatus(status));
}

export function ticketStatusMeta(status?: string | null) {
  return metaByKey(ticketStatuses, normalizeTicketStatus(status));
}

export function listingStatusMeta(status?: string | null, activeFallback?: boolean) {
  return metaByKey(listingStatuses, normalizeListingStatus(status, activeFallback));
}

export const requestStages = ['New', 'Qualified', 'Awaiting Payment', 'In Progress', 'Delivered'];

export const faqs = [
  { q: 'DhandaBuzz কী?', a: 'DhandaBuzz হলো Bangladesh-first AI business platform যেখানে আপনি content generate, service request, এবং digital product কিনতে পারবেন।' },
  { q: 'Signup করলে কী পাবো?', a: 'Free signup করলেই full AI Business Content Generator access পাবেন। Business name, ad copy, Facebook post সব generate করতে পারবেন।' },
  { q: 'AI Generator free নাকি paid?', a: 'Basic AI Generator free। বেশি usage এর জন্য Starter (৳499), Growth (৳1,499), Pro (৳4,999) plan আছে।' },
  { q: 'Payment কিভাবে করবো?', a: 'bKash, Nagad, Upay বা Rocket Personal এ Send Money করে Transaction ID ও screenshot submit করুন।' },
  { q: 'Payment verify হতে কত সময় লাগবে?', a: 'সাধারণত 1-3 ঘন্টার মধ্যে verify হয়। Office hour এ সবচেয়ে দ্রুত।' },
  { q: 'Service delivery track করবো কিভাবে?', a: 'Dashboard এ গিয়ে My Requests থেকে real-time status দেখতে পারবেন।' },
];

// Service request enums
export const industries = [
  'Beauty & Skincare',
  'Fashion & Clothing',
  'Food & Restaurant',
  'Tech & Software',
  'Education',
  'E-commerce',
  'Health & Fitness',
  'Other',
];
export const servicesOpts = [
  'Facebook Marketing & Content',
  'Website Development',
  'Messenger Sales Setup',
  'Landing Page Design',
  'AI Sales Assistant',
  'Brand Identity',
  'Full Launch Stack',
];
export const budgets = [
  '৳5,000 - ৳10,000',
  '৳10,000 - ৳25,000',
  '৳25,000 - ৳50,000',
  '৳50,000 - ৳1,00,000',
  '৳1,00,000+',
];

// Demo mock data used when Supabase is not configured
export const demoRequests = [
  {
    id: 'REQ-2025-0512-0012',
    title: 'Facebook Marketing & Content',
    business: 'GlowMart BD',
    industry: 'Beauty & Skincare',
    problem: 'Sales কম, post এ engagement নেই',
    budget: '৳5,000 - ৳10,000',
    status: 'in_progress',
    statusLabel: 'In Progress',
    statusColor: '#3B82F6',
    payment: 'paid_verified',
    paymentLabel: 'Verified',
    paymentColor: '#10B981',
    date: '24 May 2025',
    deadline: '15 June 2025',
    progress: 3,
    contact: '01778307704',
  },
  {
    id: 'REQ-2025-0509-0011',
    title: 'Landing Page Development',
    business: 'TechZone',
    industry: 'Tech & Software',
    problem: 'Conversion rate low',
    budget: '৳15,000 - ৳25,000',
    status: 'awaiting_payment',
    statusLabel: 'Awaiting Payment',
    statusColor: '#FACC15',
    payment: 'verification_pending',
    paymentLabel: 'Pending',
    paymentColor: '#FACC15',
    date: '20 May 2025',
    deadline: '10 June 2025',
    progress: 2,
    contact: '01677975845',
  },
  {
    id: 'REQ-2025-0505-0010',
    title: 'Messenger Sales Setup',
    business: 'FreshFace BD',
    industry: 'Beauty & Skincare',
    problem: 'Lead miss হয়ে যাচ্ছে',
    budget: '৳12,000',
    status: 'delivered',
    statusLabel: 'Delivered',
    statusColor: '#10B981',
    payment: 'paid_verified',
    paymentLabel: 'Verified',
    paymentColor: '#10B981',
    date: '15 May 2025',
    deadline: '28 May 2025',
    progress: 5,
    contact: '01778307704',
  },
];

export default function DataConstantsRoute() {
  return null;
}

export const demoPayments = [
  {
    id: 'PAY-001',
    method: 'bKash',
    methodColor: '#E2136E',
    amount: 4999,
    txnId: 'TXN8GH3F7K9',
    sender: '01711223344',
    receiver: '01778307704',
    status: 'paid_verified',
    statusLabel: 'Verified',
    statusColor: '#10B981',
    date: '12 May 2025',
    purpose: 'AI Growth Blueprint',
  },
  {
    id: 'PAY-002',
    method: 'Nagad',
    methodColor: '#EE3124',
    amount: 1499,
    txnId: 'NAG2K9F4LP',
    sender: '01911223344',
    receiver: '01677975845',
    status: 'verification_pending',
    statusLabel: 'Verification Pending',
    statusColor: '#FACC15',
    date: '20 May 2025',
    purpose: 'Messenger Sales Script Pack',
  },
  {
    id: 'PAY-003',
    method: 'Rocket',
    methodColor: '#8B1A8A',
    amount: 999,
    txnId: 'RKT77F9X3M',
    sender: '01811223344',
    receiver: '016779758453',
    status: 'rejected',
    statusLabel: 'Rejected',
    statusColor: '#EF4444',
    date: '8 May 2025',
    purpose: 'Facebook Content Starter Pack',
  },
];

export const demoTickets = [
  { id: 'TKT-001', subject: 'Payment verify হচ্ছে না', priority: 'High', status: 'open', date: '২ ঘন্টা আগে', last_update: '2026-05-13T10:00:00Z' },
  { id: 'TKT-002', subject: 'AI output আবার generate চাই', priority: 'Normal', status: 'waiting', date: 'গতকাল', last_update: '2026-05-12T14:00:00Z' },
];
