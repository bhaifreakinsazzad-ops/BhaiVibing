import { supabase, supabaseConfigured } from './supabase';
import { genId, getCollection, pushItem, updateCollectionItem } from './store';
import { crmLeadStatuses, leadSources } from '../constants/operations';
import { generateContent } from './ai';

export type CrmLeadStatus = (typeof crmLeadStatuses)[number];
export type CrmLeadSource = (typeof leadSources)[number];

export type CrmLead = {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  email?: string;
  source: string;
  service: string;
  budget?: string;
  status: CrmLeadStatus;
  next_follow_up_date?: string;
  notes?: string;
  ai_note?: string;
  owner_name?: string;
  created_at: string;
  updated_at: string;
};

export type CrmNote = {
  id: string;
  lead_id: string;
  user_id: string;
  note: string;
  created_at: string;
};

export type CrmTask = {
  id: string;
  lead_id: string;
  user_id: string;
  title: string;
  due_date?: string;
  status: 'open' | 'done' | 'overdue';
  created_at: string;
};

export type CrmActivity = {
  id: string;
  lead_id: string;
  user_id: string;
  type: string;
  message: string;
  created_at: string;
};

const CRM_KEYS = {
  leads: 'crm_leads__all',
  notes: 'crm_notes__all',
  tasks: 'crm_tasks__all',
  activities: 'crm_activities__all',
};

const demoLeads: CrmLead[] = [
  {
    id: 'CRM-LEAD-001',
    user_id: 'admin',
    name: 'GlowMart BD',
    phone: '01711223344',
    email: 'hello@glowmartbd.com',
    source: 'Facebook',
    service: 'Facebook Marketing & Content',
    budget: '৳15,000',
    status: 'contacted',
    next_follow_up_date: new Date(Date.now() + 86400000).toISOString(),
    notes: 'Interested in launch ads and content support.',
    ai_note: 'Send warm Banglish follow-up and ask for target audience.',
    owner_name: 'DhandaBuzz Team',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'CRM-LEAD-002',
    user_id: 'admin',
    name: 'TechZone',
    phone: '01899887766',
    source: 'Website',
    service: 'Landing Page Development',
    budget: '৳30,000',
    status: 'proposal_sent',
    next_follow_up_date: new Date(Date.now() + 172800000).toISOString(),
    notes: 'Needs design and checkout support.',
    owner_name: 'DhandaBuzz Team',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

function normalizeStatus(status?: string | null): CrmLeadStatus {
  const value = String(status || 'new').toLowerCase();
  if ((crmLeadStatuses as readonly string[]).includes(value)) return value as CrmLeadStatus;
  if (value === 'follow_up') return 'contacted';
  if (value === 'qualified') return 'interested';
  if (value === 'payment_pending') return 'awaiting_payment';
  return 'new';
}

function getLeadList(userId?: string | null) {
  const local = getCollection<CrmLead>(CRM_KEYS.leads, []);
  if (local.length > 0) return local;
  if (!userId) return demoLeads;
  return demoLeads.filter((lead) => lead.user_id === userId || lead.user_id === 'admin');
}

async function persistLead(lead: CrmLead) {
  if (!supabaseConfigured) return;
  try {
    await supabase.from('crm_leads').upsert({
      id: lead.id,
      user_id: lead.user_id,
      name: lead.name,
      phone: lead.phone,
      email: lead.email || null,
      source: lead.source,
      service: lead.service,
      budget: lead.budget || null,
      status: lead.status,
      next_follow_up_date: lead.next_follow_up_date || null,
      notes: lead.notes || null,
      ai_note: lead.ai_note || null,
      owner_name: lead.owner_name || null,
      created_at: lead.created_at,
      updated_at: lead.updated_at,
    });
  } catch {
    // local store stays authoritative in mock mode
  }
}

async function persistNote(note: CrmNote) {
  if (!supabaseConfigured) return;
  try {
    await supabase.from('crm_notes').insert(note);
  } catch {}
}

async function persistTask(task: CrmTask) {
  if (!supabaseConfigured) return;
  try {
    await supabase.from('crm_tasks').insert(task);
  } catch {}
}

async function persistActivity(activity: CrmActivity) {
  if (!supabaseConfigured) return;
  try {
    await supabase.from('crm_activities').insert(activity);
  } catch {}
}

export function getAllLeads() {
  const local = getCollection<CrmLead>(CRM_KEYS.leads, []);
  return local.length > 0 ? local : demoLeads;
}

export function getUserLeads(userId?: string | null) {
  const all = getAllLeads();
  if (!userId) return all;
  const isAdmin = String(userId).toLowerCase().startsWith('admin');
  return all.filter((lead) => isAdmin || lead.user_id === userId);
}

export function getLeadById(leadId: string) {
  return getAllLeads().find((lead) => lead.id === leadId) || null;
}

export function getLeadNotes(leadId: string) {
  return getCollection<CrmNote>(CRM_KEYS.notes, []).filter((note) => note.lead_id === leadId);
}

export function getLeadTasks(leadId: string) {
  return getCollection<CrmTask>(CRM_KEYS.tasks, []).filter((task) => task.lead_id === leadId);
}

export function getLeadActivities(leadId: string) {
  return getCollection<CrmActivity>(CRM_KEYS.activities, []).filter((activity) => activity.lead_id === leadId);
}

export async function addCrmLead(input: {
  userId: string;
  name: string;
  phone: string;
  email?: string;
  source: string;
  service: string;
  budget?: string;
  nextFollowUpDate?: string;
  notes?: string;
}) {
  const now = new Date().toISOString();
  const lead: CrmLead = {
    id: genId('CRM'),
    user_id: input.userId,
    name: input.name,
    phone: input.phone,
    email: input.email,
    source: input.source,
    service: input.service,
    budget: input.budget,
    status: 'new',
    next_follow_up_date: input.nextFollowUpDate,
    notes: input.notes,
    owner_name: undefined,
    created_at: now,
    updated_at: now,
  };

  pushItem(CRM_KEYS.leads, lead, []);
  await persistLead(lead);
  await addCrmActivity({
    leadId: lead.id,
    userId: input.userId,
    type: 'created',
    message: `Lead created for ${lead.name}`,
  });
  return lead;
}

export async function updateCrmLead(leadId: string, patch: Partial<CrmLead>) {
  const now = new Date().toISOString();
  const updated = updateCollectionItem<CrmLead>(CRM_KEYS.leads, leadId, (lead) => ({
    ...lead,
    ...patch,
    status: normalizeStatus(patch.status || lead.status),
    updated_at: now,
  }));
  const lead = updated.find((item) => item.id === leadId);
  if (lead) await persistLead(lead);
  return lead || null;
}

export async function addCrmNote(input: { leadId: string; userId: string; note: string }) {
  const now = new Date().toISOString();
  const note: CrmNote = { id: genId('NOTE'), lead_id: input.leadId, user_id: input.userId, note: input.note, created_at: now };
  pushItem(CRM_KEYS.notes, note, []);
  await persistNote(note);
  await addCrmActivity({ leadId: input.leadId, userId: input.userId, type: 'note', message: input.note });
  return note;
}

export async function addCrmTask(input: { leadId: string; userId: string; title: string; dueDate?: string }) {
  const now = new Date().toISOString();
  const task: CrmTask = {
    id: genId('TASK'),
    lead_id: input.leadId,
    user_id: input.userId,
    title: input.title,
    due_date: input.dueDate,
    status: 'open',
    created_at: now,
  };
  pushItem(CRM_KEYS.tasks, task, []);
  await persistTask(task);
  await addCrmActivity({ leadId: input.leadId, userId: input.userId, type: 'task', message: input.title });
  return task;
}

export async function addCrmActivity(input: { leadId: string; userId: string; type: string; message: string }) {
  const now = new Date().toISOString();
  const activity: CrmActivity = {
    id: genId('ACT'),
    lead_id: input.leadId,
    user_id: input.userId,
    type: input.type,
    message: input.message,
    created_at: now,
  };
  pushItem(CRM_KEYS.activities, activity, []);
  await persistActivity(activity);
  return activity;
}

export async function generateFollowUpMessage(input: {
  leadName: string;
  service: string;
  language?: string;
  stage?: string;
  tone?: string;
}) {
  try {
    const result = await generateContent({
      businessType: 'CRM Follow-up',
      businessName: input.leadName,
      audience: input.leadName,
      district: '',
      product: input.service,
      goal: input.stage || 'lead follow-up',
      tone: input.tone || 'friendly and premium',
      language: input.language || 'Banglish',
      outputType: 'CRM follow-up message',
      toolId: 'lead-followup-generator',
      serviceSlug: 'customer-follow-up-center',
      department: 'crm',
    });
    return result.sections.map((section) => `${section.label}\n${section.text}`).join('\n\n');
  } catch {
    const lang = String(input.language || 'Banglish').toLowerCase();
    if (lang.includes('bangla')) {
      return `Assalamu Alaikum ${input.leadName}, ${input.service} er update diyechi. Apni chaile ami next step ar plan ta share korte pari.`;
    }
    if (lang.includes('banglish')) {
      return `Assalamu Alaikum ${input.leadName}, ${input.service} er update ready. Chaile ami next step ta share kori.`;
    }
    return `Hi ${input.leadName}, your ${input.service} follow-up is ready. We can share the next step whenever you want.`;
  }
}

export function crmLeadStatusLabel(status?: string | null) {
  const normalized = normalizeStatus(status);
  switch (normalized) {
    case 'new':
      return { key: 'new', label: 'New', color: '#3B82F6' };
    case 'contacted':
      return { key: 'contacted', label: 'Contacted', color: '#14B8A6' };
    case 'interested':
      return { key: 'interested', label: 'Interested', color: '#10B981' };
    case 'proposal_sent':
      return { key: 'proposal_sent', label: 'Proposal Sent', color: '#A855F7' };
    case 'awaiting_payment':
      return { key: 'awaiting_payment', label: 'Awaiting Payment', color: '#FACC15' };
    case 'paid':
      return { key: 'paid', label: 'Paid', color: '#10B981' };
    case 'delivered':
      return { key: 'delivered', label: 'Delivered', color: '#14B8A6' };
    default:
      return { key: 'lost', label: 'Lost', color: '#EF4444' };
  }
}

export function leadSourceLabel(source?: string | null) {
  return leadSources.find((item) => item.toLowerCase() === String(source || '').toLowerCase()) || 'Other';
}

export default function CrmStoreRoute() {
  return null;
}

