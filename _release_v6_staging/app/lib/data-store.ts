import { demoPayments, demoRequests, demoTickets, marketplaceItems, paymentStatuses, requestStatuses, ticketStatuses, normalizePaymentStatus, normalizeRequestStatus, normalizeTicketStatus, normalizeListingStatus } from '../constants/data';
import { getCollection, pushItem, seedCollection, updateCollectionItem } from './store';
import { supabase, supabaseConfigured } from './supabase';

type AnyRecord = Record<string, any>;

export const DATA_KEYS = {
  paymentsAll: 'payments__all',
  requestsAll: 'requests__all',
  ticketsAll: 'tickets__all',
  listingsAll: 'marketplace__all',
};

const SEED_LISTINGS = marketplaceItems.map((item) => ({
  ...item,
  status: item.status || 'active',
  featured: Boolean((item as any).featured),
  active: true,
}));

function mergeById<T extends AnyRecord>(...lists: T[][]) {
  const map = new Map<string, T>();
  for (const list of lists) {
    for (const item of list) {
      if (!item?.id) continue;
      map.set(String(item.id), item);
    }
  }
  return [...map.values()];
}

function updateInCollections<T extends AnyRecord>(keys: string[], id: string, updater: (item: T) => T) {
  for (const key of keys) {
    updateCollectionItem<T>(key, id, updater, []);
  }
}

function getStatusLabel(list: { key: string; label: string; color: string }[], status?: string | null) {
  const key = String(status || '').toLowerCase();
  return list.find((item) => item.key === key) || list[0];
}

export function paymentStatusLabel(status?: string | null) {
  return getStatusLabel(paymentStatuses, normalizePaymentStatus(status));
}

export function requestStatusLabel(status?: string | null) {
  return getStatusLabel(requestStatuses, normalizeRequestStatus(status));
}

export function ticketStatusLabel(status?: string | null) {
  return getStatusLabel(ticketStatuses, normalizeTicketStatus(status));
}

export function listingStatusLabel(status?: string | null, activeFallback?: boolean) {
  const normalized = normalizeListingStatus(status, activeFallback);
  return normalized === 'active'
    ? { key: 'active', label: 'Active', color: '#10B981' }
    : normalized === 'pending_approval'
      ? { key: 'pending_approval', label: 'Pending Approval', color: '#FACC15' }
      : normalized === 'rejected'
        ? { key: 'rejected', label: 'Rejected', color: '#EF4444' }
        : { key: 'archived', label: 'Archived', color: '#6B8578' };
}

export function getActiveMarketplaceListings(): AnyRecord[] {
  const live = seedCollection(DATA_KEYS.listingsAll, SEED_LISTINGS);
  return live.filter((item: AnyRecord) => normalizeListingStatus(item.status, item.active) === 'active');
}

export function getMarketplaceListings(): AnyRecord[] {
  return seedCollection(DATA_KEYS.listingsAll, SEED_LISTINGS);
}

export function getUserPayments(userId?: string | null): AnyRecord[] {
  const key = `payments__${userId || 'anon'}`;
  const local = getCollection<AnyRecord>(key, []);
  const global = getCollection<AnyRecord>(DATA_KEYS.paymentsAll, []);
  const merged = mergeById(
    local,
    global.filter((item) => String(item.user_id || '') === String(userId || 'anon')),
  );
  return merged.length > 0 ? (merged as AnyRecord[]) : (demoPayments.map((item) => ({ ...item, status: normalizePaymentStatus(item.status) })) as AnyRecord[]);
}

export function getAllPayments(): AnyRecord[] {
  const global = getCollection<AnyRecord>(DATA_KEYS.paymentsAll, []);
  return global.length > 0 ? (global as AnyRecord[]) : (demoPayments.map((item) => ({ ...item, status: normalizePaymentStatus(item.status) })) as AnyRecord[]);
}

export function getUserRequests(userId?: string | null): AnyRecord[] {
  const key = `requests__${userId || 'anon'}`;
  const local = getCollection<AnyRecord>(key, []);
  const global = getCollection<AnyRecord>(DATA_KEYS.requestsAll, []);
  const merged = mergeById(
    local,
    global.filter((item) => String(item.user_id || '') === String(userId || 'anon')),
  );
  return merged.length > 0 ? (merged as AnyRecord[]) : (demoRequests.map((item) => ({ ...item, status: normalizeRequestStatus(item.status) })) as AnyRecord[]);
}

export function getAllRequests(): AnyRecord[] {
  const global = getCollection<AnyRecord>(DATA_KEYS.requestsAll, []);
  return global.length > 0 ? (global as AnyRecord[]) : (demoRequests.map((item) => ({ ...item, status: normalizeRequestStatus(item.status) })) as AnyRecord[]);
}

export function getUserTickets(userId?: string | null): AnyRecord[] {
  const key = `tickets__${userId || 'anon'}`;
  const local = getCollection<AnyRecord>(key, []);
  const global = getCollection<AnyRecord>(DATA_KEYS.ticketsAll, []);
  const merged = mergeById(
    local,
    global.filter((item) => String(item.user_id || '') === String(userId || 'anon')),
  );
  return merged.length > 0 ? (merged as AnyRecord[]) : (demoTickets.map((item) => ({ ...item, status: normalizeTicketStatus(item.status) })) as AnyRecord[]);
}

export function getAllTickets(): AnyRecord[] {
  const global = getCollection<AnyRecord>(DATA_KEYS.ticketsAll, []);
  return global.length > 0 ? (global as AnyRecord[]) : (demoTickets.map((item) => ({ ...item, status: normalizeTicketStatus(item.status) })) as AnyRecord[]);
}

export function getListingById(id?: string | null): AnyRecord | null {
  const listings = getMarketplaceListings();
  return listings.find((item) => item.id === id) || listings[0] || null;
}

async function maybeUploadScreenshot(userId: string, paymentId: string, screenshot: { uri: string; fileName?: string; mimeType?: string }) {
  if (!supabaseConfigured) {
    return { screenshot_path: screenshot.uri, screenshot_url: screenshot.uri };
  }
  try {
    const path = `${userId}/${paymentId}-${Date.now()}.jpg`;
    const response = await fetch(screenshot.uri);
    const blob = await response.blob();
    const { error } = await supabase.storage.from('payment-proofs').upload(path, blob, {
      contentType: screenshot.mimeType || 'image/jpeg',
      upsert: false,
    });
    if (error) throw error;
    const signed = await supabase.storage.from('payment-proofs').createSignedUrl(path, 60 * 60 * 24 * 7);
    return {
      screenshot_path: path,
      screenshot_url: signed.data?.signedUrl || path,
    };
  } catch {
    return { screenshot_path: screenshot.uri, screenshot_url: screenshot.uri };
  }
}

export async function submitPaymentProof(input: {
  userId: string;
  paymentId: string;
  methodId: string;
  methodName: string;
  receiverNumber: string;
  senderNumber: string;
  transactionId: string;
  amount: number;
  purpose: string;
  screenshot: { uri: string; fileName?: string; mimeType?: string };
  orderId?: string | null;
  requestId?: string | null;
}) {
  const now = new Date().toISOString();
  const proof = {
    id: input.paymentId,
    user_id: input.userId,
    request_id: input.requestId || null,
    order_id: input.orderId || null,
    purpose: input.purpose,
    amount: input.amount,
    method: input.methodId,
    payment_method: input.methodName,
    receiver_number: input.receiverNumber,
    sender_number: input.senderNumber,
    txn_id: input.transactionId,
    transaction_id: input.transactionId,
    status: 'verification_pending',
    payment_status: 'verification_pending',
    admin_note: null,
    verified_at: null,
    verified_by: null,
    created_at: now,
    updated_at: now,
    screenshot_path: null,
    screenshot_url: null,
  };

  const upload = await maybeUploadScreenshot(input.userId, input.paymentId, input.screenshot);
  const record = { ...proof, ...upload };

  if (supabaseConfigured) {
    try {
      await supabase.from('payments').insert({
        id: record.id,
        user_id: record.user_id,
        request_id: record.request_id,
        order_id: record.order_id,
        purpose: record.purpose,
        amount: record.amount,
        method: record.method,
        payer_number: record.sender_number,
        txn_id: record.txn_id,
        screenshot_path: record.screenshot_path,
        screenshot_url: record.screenshot_url,
        status: record.status,
        payment_status: record.payment_status,
        admin_note: record.admin_note,
        verified_at: record.verified_at,
        verified_by: record.verified_by,
        created_at: record.created_at,
        updated_at: record.updated_at,
      });
    } catch {
      // Local fallback still keeps the MVP usable.
    }
  }

  pushItem(`payments__${input.userId}`, record, []);
  pushItem(DATA_KEYS.paymentsAll, record, []);
  return record;
}

export async function submitServiceRequest(input: {
  userId: string;
  requestId: string;
  businessName: string;
  industry: string;
  currentProblem: string;
  desiredService: string;
  budgetRange: string;
  deadline: string;
  references: string;
  contactMethod: string;
  contactInfo: string;
  notes: string;
}) {
  const now = new Date().toISOString();
  const record = {
    id: input.requestId,
    user_id: input.userId,
    biz_name: input.businessName,
    business_name: input.businessName,
    industry: input.industry,
    problem: input.currentProblem,
    current_problem: input.currentProblem,
    service: input.desiredService,
    desired_service: input.desiredService,
    budget: input.budgetRange,
    budget_range: input.budgetRange,
    deadline: input.deadline,
    refs: input.references,
    references: input.references,
    contact_method: input.contactMethod,
    contact_info: input.contactInfo,
    notes: input.notes,
    status: 'new',
    payment_status: 'not_paid',
    admin_note: null,
    created_at: now,
    updated_at: now,
  };

  if (supabaseConfigured) {
    try {
      await supabase.from('service_requests').insert({
        id: record.id,
        user_id: record.user_id,
        biz_name: record.biz_name,
        industry: record.industry,
        problem: record.problem,
        service: record.service,
        budget: record.budget,
        deadline: record.deadline,
        refs: record.refs,
        contact_method: record.contact_method,
        contact_info: record.contact_info,
        notes: record.notes,
        status: record.status,
        payment_status: record.payment_status,
        admin_note: record.admin_note,
        created_at: record.created_at,
        updated_at: record.updated_at,
      });
    } catch {
      // fall back to local storage
    }
  }

  pushItem(`requests__${input.userId}`, record, []);
  pushItem(DATA_KEYS.requestsAll, record, []);
  return record;
}

export async function submitSupportTicket(input: {
  userId: string;
  ticketId: string;
  subject: string;
  message: string;
  priority: string;
}) {
  const now = new Date().toISOString();
  const record = {
    id: input.ticketId,
    user_id: input.userId,
    subject: input.subject,
    message: input.message,
    priority: input.priority.toLowerCase(),
    status: 'new',
    admin_response: null,
    last_update: now,
    created_at: now,
    updated_at: now,
  };

  if (supabaseConfigured) {
    try {
      await supabase.from('support_tickets').insert({
        id: record.id,
        user_id: record.user_id,
        subject: record.subject,
        message: record.message,
        priority: record.priority,
        status: record.status,
        admin_response: record.admin_response,
        last_update: record.last_update,
        created_at: record.created_at,
        updated_at: record.updated_at,
      });
    } catch {
      // local fallback
    }
  }

  pushItem(`tickets__${input.userId}`, record, []);
  pushItem(DATA_KEYS.ticketsAll, record, []);
  return record;
}

export async function updatePaymentDecision(input: {
  paymentId: string;
  status: 'paid_verified' | 'rejected';
  adminId: string;
  adminNote?: string;
}) {
  const now = new Date().toISOString();
  const payments = getAllPayments();
  const payment = payments.find((item) => item.id === input.paymentId) as AnyRecord | undefined;
  if (!payment) throw new Error('Payment not found');
  const relatedRequest = payment.request_id ? getAllRequests().find((item) => item.id === payment.request_id) : null;
  const updated = {
    ...payment,
    status: input.status,
    payment_status: input.status,
    admin_note: input.adminNote || payment.admin_note || null,
    verified_at: input.status === 'paid_verified' ? now : payment.verified_at || null,
    verified_by: input.status === 'paid_verified' ? input.adminId : payment.verified_by || null,
    updated_at: now,
  };

  updateInCollections<AnyRecord>([DATA_KEYS.paymentsAll, `payments__${payment.user_id || 'anon'}`], input.paymentId, () => updated);

  if (payment.request_id) {
    await updateRequestStatus({
      requestId: payment.request_id,
      status: input.status === 'paid_verified' ? 'paid_active' : String(relatedRequest?.status || 'new'),
      adminId: input.adminId,
      adminNote: input.adminNote,
      paymentVerified: input.status === 'paid_verified',
      paymentStatus: input.status === 'paid_verified' ? 'paid_verified' : 'rejected',
    });
  }

  if (payment.order_id && supabaseConfigured) {
    try {
      await supabase.from('orders').update({
        payment_status: input.status,
        status: input.status === 'paid_verified' ? 'paid' : 'pending',
        updated_at: now,
      }).eq('id', payment.order_id);
    } catch {}
  }

  if (supabaseConfigured) {
    try {
      await supabase.from('payments').update({
        status: updated.status,
        payment_status: updated.payment_status,
        admin_note: updated.admin_note,
        verified_at: updated.verified_at,
        verified_by: updated.verified_by,
        updated_at: updated.updated_at,
      }).eq('id', input.paymentId);
    } catch {
      // fallback already updated
    }
  }

  return updated;
}

export async function updateRequestStatus(input: {
  requestId: string;
  status: string;
  adminId: string;
  adminNote?: string;
  paymentVerified?: boolean;
  paymentStatus?: string;
}) {
  const now = new Date().toISOString();
  const requests = getAllRequests();
  const request = requests.find((item) => item.id === input.requestId) as AnyRecord | undefined;
  if (!request) throw new Error('Request not found');
  const normalizedStatus = normalizeRequestStatus(input.status);
  const updated = {
    ...request,
    status: normalizedStatus,
    payment_status:
      input.paymentStatus ||
      (input.paymentVerified ? 'paid_verified' : request.payment_status || (normalizedStatus === 'paid_active' ? 'paid_verified' : request.payment_status || 'not_paid')),
    admin_note: input.adminNote || request.admin_note || null,
    verified_by: input.paymentVerified ? input.adminId : request.verified_by || null,
    updated_at: now,
  };

  updateInCollections<AnyRecord>([DATA_KEYS.requestsAll, `requests__${request.user_id || 'anon'}`], input.requestId, () => updated);

  if (supabaseConfigured) {
    try {
      await supabase.from('service_requests').update({
        status: updated.status,
        payment_status: updated.payment_status,
        admin_note: updated.admin_note,
        verified_by: updated.verified_by,
        updated_at: updated.updated_at,
      }).eq('id', input.requestId);
    } catch {}
  }

  return updated;
}

export async function updateListingStatus(input: {
  listingId: string;
  status: 'pending_approval' | 'active' | 'rejected' | 'archived';
  featured?: boolean;
  adminId: string;
}) {
  const now = new Date().toISOString();
  const listings = getMarketplaceListings();
  const listing = listings.find((item) => item.id === input.listingId);
  if (!listing) throw new Error('Listing not found');
  const updated = {
    ...listing,
    status: input.status,
    featured: Boolean(input.featured ?? listing.featured),
    active: input.status === 'active',
    updated_at: now,
  };

  updateInCollections<AnyRecord>([DATA_KEYS.listingsAll], input.listingId, () => updated);

  if (supabaseConfigured) {
    try {
      await supabase.from('marketplace_listings').update({
        status: updated.status,
        featured: updated.featured,
        active: updated.active,
        updated_at: updated.updated_at,
      }).eq('id', input.listingId);
    } catch {}
  }

  return updated;
}

export async function updateSupportTicketStatus(input: {
  ticketId: string;
  status: string;
  adminResponse?: string;
  adminId: string;
}) {
  const now = new Date().toISOString();
  const tickets = getAllTickets();
  const ticket = tickets.find((item) => item.id === input.ticketId) as AnyRecord | undefined;
  if (!ticket) throw new Error('Ticket not found');
  const updated = {
    ...ticket,
    status: normalizeTicketStatus(input.status),
    admin_response: input.adminResponse || ticket.admin_response || null,
    last_update: now,
    updated_at: now,
    verified_by: input.adminId,
  };

  updateInCollections<AnyRecord>([DATA_KEYS.ticketsAll, `tickets__${ticket.user_id || 'anon'}`], input.ticketId, () => updated);

  if (supabaseConfigured) {
    try {
      await supabase.from('support_tickets').update({
        status: updated.status,
        admin_response: updated.admin_response,
        last_update: updated.last_update,
        updated_at: updated.updated_at,
        verified_by: updated.verified_by,
      }).eq('id', input.ticketId);
    } catch {}
  }

  return updated;
}

export function ensureMarketplaceSeed() {
  return seedCollection(DATA_KEYS.listingsAll, SEED_LISTINGS);
}

export default function DataStoreRoute() {
  return null;
}
