import { founder50Benefits, founder50BatchForIndex, founder50Batches, normalizeCardIdentifier, smartCardPackages, smartCardDesigns } from '../constants/smart-card';
import { getCollection, pushItem, seedCollection, updateCollectionItem, genId } from './store';
import { supabase, supabaseConfigured } from './supabase';
import { submitPaymentProof, updatePaymentDecision } from './data-store';

type AnyRecord = Record<string, any>;

export const SMART_KEYS = {
  cards: 'smart_cards__all',
  memberships: 'smart_memberships__all',
  packages: 'smart_benefit_packages__all',
  memberBenefits: 'smart_member_benefits__all',
  redemptions: 'smart_benefit_redemptions__all',
  reservations: 'smart_card_reservations__all',
  credits: 'smart_service_credits__all',
  products: 'smart_digital_product_access__all',
  logs: 'smart_card_security_logs__all',
  agentRequests: 'smart_agent_requests__all',
  aiAgents: 'smart_ai_agents__all',
};

export type SmartCardStatus = 'unassigned' | 'reserved' | 'pending_payment' | 'verification_pending' | 'active' | 'lost' | 'deactivated' | 'replaced';

export type SmartCardRecord = {
  id: string;
  public_serial: string;
  card_code: string;
  card_type: string;
  batch_id: string;
  batch_label: string;
  price: number;
  reservation_amount: number;
  status: SmartCardStatus;
  design_id: string;
  design_label: string;
  assigned_user_id?: string | null;
  assigned_user_email?: string | null;
  assigned_user_name?: string | null;
  activation_date?: string | null;
  reservation_id?: string | null;
  replacement_of?: string | null;
  notes?: string | null;
  created_at: string;
  updated_at: string;
};

export type SmartReservation = {
  id: string;
  card_id: string | null;
  card_type: string;
  buyer_name: string;
  phone: string;
  email?: string | null;
  business_name: string;
  business_type: string;
  selected_batch: string;
  selected_design: string;
  reservation_amount: number;
  payment_method?: string | null;
  payment_status: string;
  payment_id?: string | null;
  proof_url?: string | null;
  proof_path?: string | null;
  status: string;
  admin_note?: string | null;
  assigned_user_id?: string | null;
  assigned_user_email?: string | null;
  card_code?: string | null;
  created_at: string;
  updated_at: string;
};

export type SmartBenefit = {
  id: string;
  card_type: string;
  title: string;
  description: string;
  limit_quantity: number;
  used_quantity: number;
  category: string;
  credit_amount?: number;
  status: string;
  owner_key?: string | null;
  card_id?: string | null;
  updated_at: string;
  created_at: string;
};

export type SmartRedemption = {
  id: string;
  benefit_id: string;
  card_id: string;
  card_type: string;
  user_id?: string | null;
  user_email?: string | null;
  service_request_id?: string | null;
  status: 'pending' | 'approved' | 'rejected' | 'delivered';
  title: string;
  created_at: string;
  updated_at: string;
  admin_note?: string | null;
  verified_by?: string | null;
};

export type SmartAgentRequest = {
  id: string;
  card_id?: string | null;
  user_id?: string | null;
  user_email?: string | null;
  package_name: string;
  package_price?: string;
  blueprint: string;
  status: 'pending' | 'approved' | 'rejected' | 'in_review';
  created_at: string;
  updated_at: string;
  verified_by?: string | null;
};

function now() {
  return new Date().toISOString();
}

function ownerKey(input?: { user_id?: string | null; user_email?: string | null }) {
  return input?.user_id || input?.user_email || 'guest';
}

function findCardMatch(identifier?: string | null) {
  const target = normalizeCardIdentifier(String(identifier || ''));
  if (!target) return null;
  const cards = getSmartCards();
  return cards.find((card) => {
    const ids = [card.public_serial, card.card_code, card.id].map((value) => normalizeCardIdentifier(String(value || '')));
    return ids.includes(target);
  }) || null;
}

function cardsForCategory(cardType: string) {
  return getSmartCards().filter((card) => card.card_type === cardType);
}

export function ensureSmartCardSeed() {
  seedCollection(SMART_KEYS.packages, smartCardPackages);

  const seededCards: SmartCardRecord[] = Array.from({ length: 50 }).map((_, index) => {
    const serial = String(index + 1).padStart(4, '0');
    const batch = founder50BatchForIndex(index + 1);
    const design = smartCardDesigns[index % smartCardDesigns.length];
    return {
      id: `F50-${serial}`,
      public_serial: serial,
      card_code: `F50-${serial}`,
      card_type: 'founder_50',
      batch_id: batch.id,
      batch_label: batch.label,
      price: batch.price,
      reservation_amount: batch.reservationAmount,
      status: index === 0 ? 'active' : index === 1 ? 'pending_payment' : index === 2 ? 'lost' : 'unassigned',
      design_id: design.id,
      design_label: design.label,
      assigned_user_id: null,
      assigned_user_email: index === 0 ? 'founder@dhandabuzz.app' : null,
      assigned_user_name: index === 0 ? 'DhandaBuzz Founder' : null,
      activation_date: index === 0 ? now() : null,
      reservation_id: index === 1 ? 'F50-RES-0002' : null,
      replacement_of: index === 2 ? null : null,
      notes: index === 2 ? 'Sample lost card for security flow' : null,
      created_at: now(),
      updated_at: now(),
    };
  });

  seedCollection(SMART_KEYS.cards, seededCards);

  const founderCard = cardsForCategory('founder_50').find((card) => card.public_serial === '0001');
  if (founderCard) {
    seedCollection(SMART_KEYS.memberships, [
      {
        id: 'M-0001',
        card_id: founderCard.id,
        card_type: 'founder_50',
        user_id: null,
        user_email: 'founder@dhandabuzz.app',
        user_name: 'DhandaBuzz Founder',
        status: 'active',
        activation_date: founderCard.activation_date || now(),
        created_at: now(),
        updated_at: now(),
      },
    ]);

    const benefitSeed = founder50Benefits.map((benefit) => ({
      id: `B-${benefit.id}`,
      card_id: founderCard.id,
      card_type: 'founder_50',
      owner_key: 'founder@dhandabuzz.app',
      title: benefit.title,
      description: benefit.description,
      limit_quantity: benefit.limitQuantity,
      used_quantity: 0,
      category: benefit.category,
      credit_amount: benefit.creditAmount || null,
      status: 'available',
      created_at: now(),
      updated_at: now(),
    }));
    seedCollection(SMART_KEYS.memberBenefits, benefitSeed);

    seedCollection(SMART_KEYS.products, [
      {
        id: 'DP-0001',
        card_id: founderCard.id,
        user_email: 'founder@dhandabuzz.app',
        title: 'Founder Launch Pack',
        status: 'unlocked',
        created_at: now(),
        updated_at: now(),
      },
    ]);

    seedCollection(SMART_KEYS.credits, [
      {
        id: 'CRED-0001',
        card_id: founderCard.id,
        user_email: 'founder@dhandabuzz.app',
        balance: 2500,
        source: 'founder_50',
        created_at: now(),
        updated_at: now(),
      },
    ]);

    seedCollection(SMART_KEYS.aiAgents, [
      {
        id: 'AGENT-0001',
        title: 'Founder AI Agent Blueprint',
        card_id: founderCard.id,
        owner_key: 'founder@dhandabuzz.app',
        status: 'ready',
        created_at: now(),
        updated_at: now(),
      },
    ]);
  }

  seedCollection(SMART_KEYS.reservations, [
    {
      id: 'F50-RES-0002',
      card_id: 'F50-0002',
      card_type: 'founder_50',
      buyer_name: 'Sample Founder',
      phone: '01710000000',
      email: 'founder@dhandabuzz.app',
      business_name: 'Sample Business',
      business_type: 'ecommerce',
      selected_batch: founder50Batches[1].id,
      selected_design: smartCardDesigns[0].id,
      reservation_amount: 999,
      payment_method: 'bkash',
      payment_status: 'verification_pending',
      payment_id: 'PAY-SAMPLE-0002',
      proof_url: null,
      proof_path: null,
      status: 'verification_pending',
      assigned_user_email: 'founder@dhandabuzz.app',
      card_code: 'F50-0002',
      created_at: now(),
      updated_at: now(),
    },
  ]);

  seedCollection(SMART_KEYS.redemptions, [
    {
      id: 'RDM-0001',
      benefit_id: 'B-starter_landing',
      card_id: founderCard?.id || 'F50-0001',
      card_type: 'founder_50',
      user_email: 'founder@dhandabuzz.app',
      status: 'approved',
      title: '1 starter landing page',
      created_at: now(),
      updated_at: now(),
    },
  ]);
}

export function getSmartCards() {
  ensureSmartCardSeed();
  return getCollection<SmartCardRecord>(SMART_KEYS.cards, []);
}

export function getFounder50Cards() {
  return getSmartCards().filter((card) => card.card_type === 'founder_50');
}

export function getSmartCardByIdentifier(identifier?: string | null) {
  ensureSmartCardSeed();
  return findCardMatch(identifier);
}

export function getSmartCardForOwner(user?: { id?: string | null; email?: string | null }) {
  ensureSmartCardSeed();
  const key = ownerKey({ user_id: user?.id || null, user_email: user?.email || null });
  const cards = getSmartCards();
  return cards.find((card) => card.assigned_user_id === key || card.assigned_user_email === key || card.assigned_user_email === user?.email || card.assigned_user_id === user?.id) || null;
}

export function getMemberBenefitsForOwner(user?: { id?: string | null; email?: string | null }) {
  ensureSmartCardSeed();
  const key = ownerKey({ user_id: user?.id || null, user_email: user?.email || null });
  return getCollection<SmartBenefit>(SMART_KEYS.memberBenefits, []).filter((benefit) => benefit.owner_key === key);
}

export function getBenefitRedemptionsForOwner(user?: { id?: string | null; email?: string | null }) {
  ensureSmartCardSeed();
  const key = ownerKey({ user_id: user?.id || null, user_email: user?.email || null });
  return getCollection<SmartRedemption>(SMART_KEYS.redemptions, []).filter((redemption) => redemption.user_id === key || redemption.user_email === key);
}

export function getBenefitRedemptions() {
  ensureSmartCardSeed();
  return getCollection<SmartRedemption>(SMART_KEYS.redemptions, []);
}

export function getReservations() {
  ensureSmartCardSeed();
  return getCollection<SmartReservation>(SMART_KEYS.reservations, []);
}

export function getReservationById(reservationId?: string | null) {
  ensureSmartCardSeed();
  return getReservations().find((item) => item.id === reservationId || item.card_code === reservationId || item.card_id === reservationId) || null;
}

export function getAgentRequests() {
  ensureSmartCardSeed();
  return getCollection<SmartAgentRequest>(SMART_KEYS.agentRequests, []);
}

export function getServiceCreditsForOwner(user?: { id?: string | null; email?: string | null }) {
  ensureSmartCardSeed();
  const key = ownerKey({ user_id: user?.id || null, user_email: user?.email || null });
  return getCollection<AnyRecord>(SMART_KEYS.credits, []).find((item) => item.user_id === key || item.user_email === key) || null;
}

export function getDigitalProductsForOwner(user?: { id?: string | null; email?: string | null }) {
  ensureSmartCardSeed();
  const key = ownerKey({ user_id: user?.id || null, user_email: user?.email || null });
  return getCollection<AnyRecord>(SMART_KEYS.products, []).filter((item) => item.user_id === key || item.user_email === key);
}

export function getSecurityLogsForOwner(user?: { id?: string | null; email?: string | null }) {
  ensureSmartCardSeed();
  const key = ownerKey({ user_id: user?.id || null, user_email: user?.email || null });
  return getCollection<AnyRecord>(SMART_KEYS.logs, []).filter((item) => item.user_id === key || item.user_email === key);
}

export async function createFounderReservation(input: {
  buyerName: string;
  phone: string;
  email?: string | null;
  businessName: string;
  businessType: string;
  selectedBatch: string;
  selectedDesign: string;
  notes?: string;
  paymentMethodId?: string;
  reservationAmount?: number;
}) {
  ensureSmartCardSeed();
  const cards = getFounder50Cards();
  const targetBatch = founder50Batches.find((batch) => batch.id === input.selectedBatch) || founder50Batches[0];
  const available = cards.find((card) => card.status === 'unassigned' && card.batch_id === targetBatch.id) || cards.find((card) => card.status === 'unassigned') || null;
  const reservationId = genId('F50RES');
  const record: SmartReservation = {
    id: reservationId,
    card_id: available?.id || null,
    card_type: 'founder_50',
    buyer_name: input.buyerName,
    phone: input.phone,
    email: input.email || null,
    business_name: input.businessName,
    business_type: input.businessType,
    selected_batch: targetBatch.id,
    selected_design: input.selectedDesign,
    reservation_amount: input.reservationAmount || targetBatch.reservationAmount,
    payment_method: input.paymentMethodId || 'bkash',
    payment_status: 'pending_payment',
    payment_id: null,
    proof_url: null,
    proof_path: null,
    status: 'pending_payment',
    admin_note: input.notes || null,
    assigned_user_id: null,
    assigned_user_email: input.email || null,
    card_code: available?.card_code || null,
    created_at: now(),
    updated_at: now(),
  };

  pushItem(SMART_KEYS.reservations, record, []);
  if (available) {
    updateCollectionItem<SmartCardRecord>(SMART_KEYS.cards, available.id, (card) => ({
      ...card,
      status: 'reserved',
      reservation_id: reservationId,
      assigned_user_email: input.email || card.assigned_user_email || null,
      updated_at: now(),
    }), []);
  }

  if (supabaseConfigured) {
    try {
      await supabase.from('card_reservations').insert(record);
    } catch {}
  }

  return { reservation: record, card: available };
}

export async function submitFounderReservationProof(input: {
  reservationId: string;
  userId?: string | null;
  userEmail?: string | null;
  amount: number;
  paymentMethodId: string;
  paymentMethodName: string;
  receiverNumber: string;
  senderNumber: string;
  transactionId: string;
  screenshot: { uri: string; fileName?: string; mimeType?: string };
}) {
  ensureSmartCardSeed();
  const reservation = getReservations().find((item) => item.id === input.reservationId);
  if (!reservation) throw new Error('Reservation not found');
  const payment = await submitPaymentProof({
    userId: input.userId || input.userEmail || 'guest',
    paymentId: genId('PAY'),
    methodId: input.paymentMethodId,
    methodName: input.paymentMethodName,
    receiverNumber: input.receiverNumber,
    senderNumber: input.senderNumber,
    transactionId: input.transactionId,
    amount: input.amount,
    purpose: 'Founder 50 Reservation',
    screenshot: input.screenshot,
    orderId: input.reservationId,
    requestId: null,
  });

  const nowTs = now();
  updateCollectionItem<SmartReservation>(SMART_KEYS.reservations, input.reservationId, (item) => ({
    ...item,
    payment_status: 'verification_pending',
    payment_id: payment.id,
    proof_path: payment.screenshot_path,
    proof_url: payment.screenshot_url,
    status: 'verification_pending',
    updated_at: nowTs,
  }), []);

  if (supabaseConfigured) {
    try {
      await supabase.from('card_reservations').update({
        payment_status: 'verification_pending',
        payment_id: payment.id,
        proof_path: payment.screenshot_path,
        proof_url: payment.screenshot_url,
        status: 'verification_pending',
        updated_at: nowTs,
      }).eq('id', input.reservationId);
    } catch {}
  }

  return { reservation: getReservations().find((item) => item.id === input.reservationId) || reservation, payment };
}

export async function verifyFounderReservationPayment(input: {
  reservationId: string;
  adminId: string;
  status: 'paid_verified' | 'rejected';
  adminNote?: string;
}) {
  ensureSmartCardSeed();
  const reservation = getReservationById(input.reservationId);
  if (!reservation) throw new Error('Reservation not found');
  const payment = getCollection<AnyRecord>('payments__all', []).find((item) => String(item.order_id || '') === String(input.reservationId) || String(item.request_id || '') === String(input.reservationId));
  if (payment) {
    await updatePaymentDecision({
      paymentId: payment.id,
      status: input.status,
      adminId: input.adminId,
      adminNote: input.adminNote,
    });
  }
  const nowTs = now();
  updateCollectionItem<SmartReservation>(SMART_KEYS.reservations, input.reservationId, (item) => ({
    ...item,
    status: input.status === 'paid_verified' ? 'paid_verified' : 'rejected',
    payment_status: input.status,
    admin_note: input.adminNote || item.admin_note || null,
    updated_at: nowTs,
  }), []);
  if (supabaseConfigured) {
    try {
      await supabase.from('card_reservations').update({
        status: input.status === 'paid_verified' ? 'paid_verified' : 'rejected',
        payment_status: input.status,
        admin_note: input.adminNote || null,
        updated_at: nowTs,
      }).eq('id', input.reservationId);
    } catch {}
  }
  return getReservationById(input.reservationId);
}

export async function activateFounderReservation(input: {
  reservationId: string;
  adminId: string;
  assignedUserId?: string | null;
  assignedUserEmail?: string | null;
  assignedUserName?: string | null;
}) {
  ensureSmartCardSeed();
  const reservation = getReservations().find((item) => item.id === input.reservationId);
  if (!reservation) throw new Error('Reservation not found');
  const card = reservation.card_id ? getSmartCards().find((item) => item.id === reservation.card_id) : null;
  const cardId = card?.id || `F50-${String(getReservations().length + 1).padStart(4, '0')}`;
  const nowTs = now();
  if (card) {
    updateCollectionItem<SmartCardRecord>(SMART_KEYS.cards, card.id, (item) => ({
      ...item,
      status: 'active',
      assigned_user_id: input.assignedUserId || reservation.assigned_user_id || null,
      assigned_user_email: input.assignedUserEmail || reservation.assigned_user_email || null,
      assigned_user_name: input.assignedUserName || reservation.buyer_name,
      activation_date: nowTs,
      updated_at: nowTs,
    }), []);
  }
  updateCollectionItem<SmartReservation>(SMART_KEYS.reservations, input.reservationId, (item) => ({
    ...item,
    status: 'active',
    payment_status: 'paid_verified',
    assigned_user_id: input.assignedUserId || item.assigned_user_id || null,
    assigned_user_email: input.assignedUserEmail || item.assigned_user_email || null,
    updated_at: nowTs,
  }), []);
  const packageBenefits = founder50Benefits.map((benefit) => ({
    id: `B-${benefit.id}-${cardId}`,
    card_id: cardId,
    card_type: 'founder_50',
    owner_key: input.assignedUserEmail || input.assignedUserId || reservation.email || reservation.buyer_name,
    title: benefit.title,
    description: benefit.description,
    limit_quantity: benefit.limitQuantity,
    used_quantity: 0,
    category: benefit.category,
    credit_amount: benefit.creditAmount || null,
    status: 'available',
    created_at: nowTs,
    updated_at: nowTs,
  }));
  const existing = getMemberBenefitsForOwner({ id: input.assignedUserId || null, email: input.assignedUserEmail || reservation.email || null });
  if (existing.length === 0) {
    packageBenefits.forEach((benefit) => pushItem(SMART_KEYS.memberBenefits, benefit, []));
  }
  pushItem(SMART_KEYS.memberships, {
    id: genId('MEM'),
    card_id: cardId,
    card_type: 'founder_50',
    user_id: input.assignedUserId || null,
    user_email: input.assignedUserEmail || reservation.email || null,
    user_name: input.assignedUserName || reservation.buyer_name,
    status: 'active',
    activation_date: nowTs,
    created_at: nowTs,
    updated_at: nowTs,
  }, []);
  if (supabaseConfigured) {
    try {
      await supabase.from('nfc_cards').update({
        status: 'active',
        assigned_user_id: input.assignedUserId || null,
        assigned_user_email: input.assignedUserEmail || null,
        assigned_user_name: input.assignedUserName || null,
        activation_date: nowTs,
        updated_at: nowTs,
      }).eq('id', card?.id || cardId);
    } catch {}
  }
  return getSmartCardByIdentifier(card?.public_serial || cardId);
}

export async function claimFounderBenefit(input: {
  userId?: string | null;
  userEmail?: string | null;
  benefitId: string;
  businessName?: string;
  businessType?: string;
  notes?: string;
}) {
  ensureSmartCardSeed();
  const owner = ownerKey({ user_id: input.userId || null, user_email: input.userEmail || null });
  const card = getSmartCardForOwner({ id: input.userId || null, email: input.userEmail || null });
  if (!card) throw new Error('Card not assigned');
  const benefit = getMemberBenefitsForOwner({ id: input.userId || null, email: input.userEmail || null }).find((item) => item.id === input.benefitId || item.title === input.benefitId);
  if (!benefit) throw new Error('Benefit not found');
  if (benefit.used_quantity >= benefit.limit_quantity) throw new Error('Benefit limit reached');
  const nowTs = now();
  const redemption: SmartRedemption = {
    id: genId('RDM'),
    benefit_id: benefit.id,
    card_id: card.id,
    card_type: card.card_type,
    user_id: input.userId || null,
    user_email: input.userEmail || null,
    service_request_id: null,
    status: 'pending',
    title: benefit.title,
    created_at: nowTs,
    updated_at: nowTs,
  };

  pushItem(SMART_KEYS.redemptions, redemption, []);
  updateCollectionItem<SmartBenefit>(SMART_KEYS.memberBenefits, benefit.id, (item) => ({
    ...item,
    status: 'pending',
    updated_at: nowTs,
  }), []);

  const requestId = genId('SRV');
  const request = {
    id: requestId,
    user_id: input.userId || owner,
    biz_name: input.businessName || 'Founder 50 Member',
    business_name: input.businessName || 'Founder 50 Member',
    industry: input.businessType || 'Founder Benefit',
    problem: input.notes || `Benefit claim: ${benefit.title}`,
    current_problem: input.notes || `Benefit claim: ${benefit.title}`,
    service: benefit.title,
    desired_service: benefit.title,
    budget: 'Included',
    budget_range: 'Included',
    deadline: 'Founder queue',
    refs: 'NFC/QR benefit claim',
    contact_method: 'In-app',
    contact_info: input.userEmail || input.userId || 'guest',
    notes: `${benefit.description}\n\nFounder benefit claim via smart card.`,
    source: 'nfc_benefit',
    card_id: card.id,
    benefit_id: benefit.id,
    status: 'new',
    payment_status: 'included',
    admin_note: null,
    created_at: nowTs,
    updated_at: nowTs,
  };
  pushItem(`requests__${input.userId || input.userEmail || 'guest'}`, request, []);
  pushItem('requests__all', request, []);

  if (supabaseConfigured) {
    try {
      await supabase.from('benefit_redemptions').insert(redemption);
    } catch {}
    try {
      await supabase.from('service_requests').insert(request);
    } catch {}
  }

  return { redemption, request };
}

export async function reviewFounderBenefitClaim(input: {
  redemptionId: string;
  adminId: string;
  status: 'approved' | 'rejected' | 'delivered';
  adminNote?: string;
}) {
  ensureSmartCardSeed();
  const nowTs = now();
  updateCollectionItem<SmartRedemption>(SMART_KEYS.redemptions, input.redemptionId, (item) => ({
    ...item,
    status: input.status,
    admin_note: input.adminNote || item.admin_note || null,
    verified_by: input.adminId,
    updated_at: nowTs,
  }), []);
  if (supabaseConfigured) {
    try {
      await supabase.from('benefit_redemptions').update({
        status: input.status,
        admin_note: input.adminNote || null,
        verified_by: input.adminId,
        updated_at: nowTs,
      }).eq('id', input.redemptionId);
    } catch {}
  }
}

export async function requestFounderAgentBlueprint(input: {
  userId?: string | null;
  userEmail?: string | null;
  packageName: string;
  packagePrice?: string;
  blueprint: string;
  businessName?: string;
}) {
  ensureSmartCardSeed();
  const card = getSmartCardForOwner({ id: input.userId || null, email: input.userEmail || null });
  const nowTs = now();
  const agentRequest: SmartAgentRequest = {
    id: genId('AGREQ'),
    card_id: card?.id || null,
    user_id: input.userId || null,
    user_email: input.userEmail || null,
    package_name: input.packageName,
    package_price: input.packagePrice || undefined,
    blueprint: input.blueprint,
    status: 'pending',
    created_at: nowTs,
    updated_at: nowTs,
  };
  pushItem(SMART_KEYS.agentRequests, agentRequest, []);
  if (supabaseConfigured) {
    try {
      await supabase.from('agent_requests').insert(agentRequest);
    } catch {}
  }

  const requestId = genId('SRV');
  const request = {
    id: requestId,
    user_id: input.userId || input.userEmail || 'guest',
    biz_name: input.businessName || 'Founder 50 Member',
    business_name: input.businessName || 'Founder 50 Member',
    industry: 'AI Agent Blueprint',
    problem: input.blueprint,
    current_problem: input.blueprint,
    service: input.packageName,
    desired_service: input.packageName,
    budget: input.packagePrice || 'Included',
    budget_range: input.packagePrice || 'Included',
    deadline: 'Founder queue',
    refs: 'Smart Card AI Agent',
    contact_method: 'In-app',
    contact_info: input.userEmail || input.userId || 'guest',
    notes: input.blueprint,
    source: 'nfc_agent',
    card_id: card?.id || null,
    status: 'new',
    payment_status: 'included',
    admin_note: null,
    created_at: nowTs,
    updated_at: nowTs,
  };
  pushItem(`requests__${input.userId || input.userEmail || 'guest'}`, request, []);
  pushItem('requests__all', request, []);
  if (supabaseConfigured) {
    try {
      await supabase.from('service_requests').insert(request);
    } catch {}
  }
  return { agentRequest, request };
}

export async function reviewFounderAgentRequest(input: {
  agentRequestId: string;
  adminId: string;
  status: 'approved' | 'rejected' | 'in_review';
}) {
  ensureSmartCardSeed();
  const nowTs = now();
  updateCollectionItem<SmartAgentRequest>(SMART_KEYS.agentRequests, input.agentRequestId, (item) => ({
    ...item,
    status: input.status,
    verified_by: input.adminId,
    updated_at: nowTs,
  }), []);
  if (supabaseConfigured) {
    try {
      await supabase.from('agent_requests').update({
        status: input.status,
        verified_by: input.adminId,
        updated_at: nowTs,
      }).eq('id', input.agentRequestId);
    } catch {}
  }
}

export async function markCardLost(input: { cardId: string; adminNote?: string; userId?: string | null; userEmail?: string | null }) {
  const nowTs = now();
  updateCollectionItem<SmartCardRecord>(SMART_KEYS.cards, input.cardId, (card) => ({
    ...card,
    status: 'lost',
    notes: input.adminNote || card.notes || null,
    updated_at: nowTs,
  }), []);
  pushItem(SMART_KEYS.logs, {
    id: genId('LOG'),
    card_id: input.cardId,
    type: 'lost',
    note: input.adminNote || 'Marked lost',
    user_id: input.userId || null,
    user_email: input.userEmail || null,
    created_at: nowTs,
  }, []);
  if (supabaseConfigured) {
    try {
      await supabase.from('nfc_cards').update({
        status: 'lost',
        notes: input.adminNote || null,
        updated_at: nowTs,
      }).eq('id', input.cardId);
    } catch {}
    try {
      await supabase.from('card_security_logs').insert({
        card_id: input.cardId,
        user_id: input.userId || null,
        user_email: input.userEmail || null,
        type: 'lost',
        note: input.adminNote || 'Marked lost',
        severity: 'high',
        created_at: nowTs,
      });
    } catch {}
  }
}

export async function replaceFounderCard(input: { oldCardId: string; newCardId: string; adminId: string; userEmail?: string | null; userId?: string | null }) {
  const nowTs = now();
  updateCollectionItem<SmartCardRecord>(SMART_KEYS.cards, input.oldCardId, (card) => ({ ...card, status: 'replaced', updated_at: nowTs }), []);
  updateCollectionItem<SmartCardRecord>(SMART_KEYS.cards, input.newCardId, (card) => ({
    ...card,
    status: 'active',
    assigned_user_id: input.userId || card.assigned_user_id || null,
    assigned_user_email: input.userEmail || card.assigned_user_email || null,
    activation_date: nowTs,
    updated_at: nowTs,
  }), []);
  pushItem(SMART_KEYS.logs, { id: genId('LOG'), card_id: input.oldCardId, type: 'replaced', note: `Replaced with ${input.newCardId}`, created_at: nowTs }, []);
  if (supabaseConfigured) {
    try {
      await supabase.from('nfc_cards').update({ status: 'replaced', updated_at: nowTs }).eq('id', input.oldCardId);
    } catch {}
    try {
      await supabase.from('nfc_cards').update({
        status: 'active',
        assigned_user_id: input.userId || null,
        assigned_user_email: input.userEmail || null,
        activation_date: nowTs,
        updated_at: nowTs,
      }).eq('id', input.newCardId);
    } catch {}
  }
}

export async function grantFounderCredits(input: { userId?: string | null; userEmail?: string | null; amount: number; note: string; cardId?: string | null }) {
  const key = ownerKey({ user_id: input.userId || null, user_email: input.userEmail || null });
  const existing = getCollection<AnyRecord>(SMART_KEYS.credits, []).find((item) => item.user_id === key || item.user_email === key);
  const nowTs = now();
  const record = existing
    ? { ...existing, balance: Number(existing.balance || 0) + input.amount, note: input.note, updated_at: nowTs }
    : { id: genId('CRED'), card_id: input.cardId || null, user_id: input.userId || null, user_email: input.userEmail || null, balance: input.amount, source: 'admin', note: input.note, created_at: nowTs, updated_at: nowTs };
  if (existing) {
    updateCollectionItem(SMART_KEYS.credits, existing.id, () => record, []);
  } else {
    pushItem(SMART_KEYS.credits, record, []);
  }
  if (supabaseConfigured) {
    try {
      await supabase.from('service_credits').upsert({
        id: (record as AnyRecord).id,
        card_id: input.cardId || null,
        user_id: input.userId || null,
        user_email: input.userEmail || null,
        balance: (record as AnyRecord).balance,
        source: 'admin',
        note: input.note,
        updated_at: nowTs,
      });
    } catch {}
  }
  return record;
}

export function getFounder50Summary() {
  ensureSmartCardSeed();
  const cards = getFounder50Cards();
  const reservations = getReservations();
  const claims = getCollection<SmartRedemption>(SMART_KEYS.redemptions, []);
  return {
    total: cards.length,
    active: cards.filter((card) => card.status === 'active').length,
    reserved: cards.filter((card) => ['reserved', 'pending_payment', 'verification_pending'].includes(card.status)).length,
    lost: cards.filter((card) => card.status === 'lost').length,
    reservations: reservations.length,
    claims: claims.length,
  };
}

export function getCardStatusLabel(status?: string | null) {
  const key = String(status || 'unassigned').toLowerCase();
  if (key === 'active') return { key, label: 'Active', color: '#10B981' };
  if (key === 'reserved') return { key, label: 'Reserved', color: '#14B8A6' };
  if (key === 'pending_payment' || key === 'verification_pending') return { key, label: 'Payment Pending', color: '#FACC15' };
  if (key === 'lost') return { key, label: 'Lost', color: '#EF4444' };
  if (key === 'deactivated') return { key, label: 'Deactivated', color: '#6B8578' };
  if (key === 'replaced') return { key, label: 'Replaced', color: '#FB923C' };
  return { key: 'unassigned', label: 'Unassigned', color: '#6B8578' };
}

export default function SmartCardStoreRoute() {
  return null;
}
