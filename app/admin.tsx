import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from './constants/theme';
import {
  getAllPayments,
  getAllRequests,
  getAllTickets,
  getMarketplaceListings,
  ensureMarketplaceSeed,
  paymentStatusLabel,
  requestStatusLabel,
  listingStatusLabel,
  ticketStatusLabel,
  updatePaymentDecision,
  updateRequestStatus,
  updateListingStatus,
  updateSupportTicketStatus,
} from './lib/data-store';
import AuthGuard from './components/AuthGuard';
import { useAuth } from './lib/auth';
import { listingStatuses, requestStatuses, ticketStatuses } from './constants/data';
import { aiModelGroups } from './constants/operations';
import { getAiHistory, getProviderStatus, refreshProviderStatus } from './lib/ai-engine';
import { getAllLeads, crmLeadStatusLabel, leadSourceLabel, updateCrmLead, addCrmNote, addCrmTask } from './lib/crm-store';
import { AnimatedStatusBadge, InteractiveMetricCard, LiquidGlassCard, PremiumScreen, ux } from './components/ui/core';
import {
  activateFounderReservation,
  getAgentRequests,
  getBenefitRedemptions,
  getFounder50Summary,
  getReservations,
  getSmartCards,
  getCardStatusLabel,
  grantFounderCredits,
  markCardLost,
  replaceFounderCard,
  reviewFounderAgentRequest,
  reviewFounderBenefitClaim,
  verifyFounderReservationPayment,
} from './lib/smart-card-store';

const tabs = ['Overview', 'Payments', 'Requests', 'CRM', 'AI Usage', 'Providers', 'Listings', 'Support', 'Smart Cards'];

function AdminInner() {
  const { user, isAdmin } = useAuth();
  const [tab, setTab] = useState('Overview');
  const [refresh, setRefresh] = useState(0);
  const [paymentNotes, setPaymentNotes] = useState<Record<string, string>>({});
  const [requestNotes, setRequestNotes] = useState<Record<string, string>>({});
  const [requestStatusesDraft, setRequestStatusesDraft] = useState<Record<string, string>>({});
  const [listingDrafts, setListingDrafts] = useState<Record<string, string>>({});
  const [listingFeatured, setListingFeatured] = useState<Record<string, boolean>>({});
  const [ticketNotes, setTicketNotes] = useState<Record<string, string>>({});
  const [ticketStatusesDraft, setTicketStatusesDraft] = useState<Record<string, string>>({});
  const [leadStatusDrafts, setLeadStatusDrafts] = useState<Record<string, string>>({});
  const [leadNoteDrafts, setLeadNoteDrafts] = useState<Record<string, string>>({});
  const [leadTaskDrafts, setLeadTaskDrafts] = useState<Record<string, string>>({});
  const [reservationNotes, setReservationNotes] = useState<Record<string, string>>({});
  const [reservationEmailDrafts, setReservationEmailDrafts] = useState<Record<string, string>>({});
  const [reservationNameDrafts, setReservationNameDrafts] = useState<Record<string, string>>({});
  const [reservationCardDrafts, setReservationCardDrafts] = useState<Record<string, string>>({});
  const [reservationCreditDrafts, setReservationCreditDrafts] = useState<Record<string, string>>({});
  const [benefitDrafts, setBenefitDrafts] = useState<Record<string, string>>({});
  const [agentDrafts, setAgentDrafts] = useState<Record<string, string>>({});
  const [providerStatus, setProviderStatus] = useState(getProviderStatus());

  useEffect(() => {
    ensureMarketplaceSeed();
  }, []);

  useEffect(() => {
    refreshProviderStatus().then(setProviderStatus).catch(() => setProviderStatus(getProviderStatus()));
  }, [refresh]);

  const payments = getAllPayments();
  const requests = getAllRequests();
  const listings = getMarketplaceListings();
  const tickets = getAllTickets();
  const leads = getAllLeads();
  const smartSummary = getFounder50Summary();
  const reservations = getReservations();
  const smartCards = getSmartCards();
  const agentRequests = getAgentRequests();
  const benefitClaims = getBenefitRedemptions();
  const aiHistory = getAiHistory(user?.id || 'admin');
  const adminId = user?.id || 'admin';
  const refreshNow = () => setRefresh((v) => v + 1);

  const overview = useMemo(() => {
    return {
      payments: payments.length,
      requests: requests.length,
      leads: leads.length,
      tickets: tickets.length,
      providers: providerStatus.length,
      generations: aiHistory.length,
    };
  }, [aiHistory.length, leads.length, payments.length, providerStatus.length, requests.length, tickets.length]);

  const verifyPayment = async (payment: any) => {
    try {
      await updatePaymentDecision({
        paymentId: payment.id,
        status: 'paid_verified',
        adminId,
        adminNote: paymentNotes[payment.id] || payment.admin_note || '',
      });
      Alert.alert('Payment verified', 'Payment verify হয়েছে।');
      refreshNow();
    } catch {
      Alert.alert('Error', 'Verify করা যায়নি।');
    }
  };

  const rejectPayment = async (payment: any) => {
    const note = paymentNotes[payment.id]?.trim();
    if (!note) {
      Alert.alert('Admin note required', 'Reject করার আগে admin note লিখুন।');
      return;
    }
    try {
      await updatePaymentDecision({
        paymentId: payment.id,
        status: 'rejected',
        adminId,
        adminNote: note,
      });
      Alert.alert('Payment rejected', 'Payment reject হয়েছে।');
      refreshNow();
    } catch {
      Alert.alert('Error', 'Reject করা যায়নি।');
    }
  };

  const updateRequest = async (request: any) => {
    try {
      await updateRequestStatus({
        requestId: request.id,
        status: requestStatusesDraft[request.id] || request.status,
        adminId,
        adminNote: requestNotes[request.id] || request.admin_note || '',
        paymentVerified: String(request.payment_status || '').toLowerCase() === 'paid_verified',
        paymentStatus: request.payment_status,
      });
      Alert.alert('Status update হয়েছে', 'Request status update হয়েছে।');
      refreshNow();
    } catch {
      Alert.alert('Error', 'Request update করা যায়নি।');
    }
  };

  const updateListing = async (listing: any) => {
    try {
      await updateListingStatus({
        listingId: listing.id,
        status: (listingDrafts[listing.id] || listing.status || 'pending_approval') as any,
        featured: listingFeatured[listing.id] ?? Boolean(listing.featured),
        adminId,
      });
      Alert.alert('Listing updated', 'Marketplace status update হয়েছে।');
      refreshNow();
    } catch {
      Alert.alert('Error', 'Listing update করা যায়নি।');
    }
  };

  const updateTicket = async (ticket: any) => {
    try {
      await updateSupportTicketStatus({
        ticketId: ticket.id,
        status: ticketStatusesDraft[ticket.id] || ticket.status || 'open',
        adminResponse: ticketNotes[ticket.id] || ticket.admin_response || '',
        adminId,
      });
      Alert.alert('Updated', 'Support ticket status update হয়েছে।');
      refreshNow();
    } catch {
      Alert.alert('Error', 'Ticket update করা যায়নি।');
    }
  };

  const updateLead = async (lead: any) => {
    try {
      await updateCrmLead(lead.id, { status: leadStatusDrafts[lead.id] || lead.status });
      if (leadNoteDrafts[lead.id]?.trim()) {
        await addCrmNote({ leadId: lead.id, userId: adminId, note: leadNoteDrafts[lead.id].trim() });
      }
      if (leadTaskDrafts[lead.id]?.trim()) {
        await addCrmTask({ leadId: lead.id, userId: adminId, title: leadTaskDrafts[lead.id].trim() });
      }
      Alert.alert('CRM updated', 'Lead status / note update হয়েছে।');
      refreshNow();
    } catch {
      Alert.alert('Error', 'CRM lead update করা যায়নি।');
    }
  };

  const verifyReservation = async (reservation: any, status: 'paid_verified' | 'rejected') => {
    const note = reservationNotes[reservation.id]?.trim();
    if (status === 'rejected' && !note) {
      Alert.alert('Admin note required', 'Reject করার আগে note লিখুন।');
      return;
    }
    try {
      await verifyFounderReservationPayment({
        reservationId: reservation.id,
        adminId,
        status,
        adminNote: note || undefined,
      });
      Alert.alert('Done', status === 'paid_verified' ? 'Reservation payment verified.' : 'Reservation payment rejected.');
      refreshNow();
    } catch {
      Alert.alert('Error', 'Reservation review করা যায়নি।');
    }
  };

  const activateReservation = async (reservation: any) => {
    try {
      await activateFounderReservation({
        reservationId: reservation.id,
        adminId,
        assignedUserEmail: reservationEmailDrafts[reservation.id] || reservation.email || reservation.assigned_user_email || null,
        assignedUserName: reservationNameDrafts[reservation.id] || reservation.buyer_name || null,
        assignedUserId: null,
      });
      const creditRaw = reservationCreditDrafts[reservation.id];
      const parsedCredit = Number(creditRaw || 0);
      if (Number.isFinite(parsedCredit) && parsedCredit !== 0) {
        await grantFounderCredits({
          userEmail: reservationEmailDrafts[reservation.id] || reservation.email || reservation.assigned_user_email || null,
          userId: null,
          amount: parsedCredit,
          note: `Founder 50 card activation credit for ${reservation.id}`,
          cardId: reservation.card_id || null,
        });
      }
      Alert.alert('Activated', 'Founder card activated.');
      refreshNow();
    } catch {
      Alert.alert('Error', 'Card activate করা যায়নি।');
    }
  };

  const reviewBenefit = async (claim: any, status: 'approved' | 'rejected' | 'delivered') => {
    try {
      await reviewFounderBenefitClaim({
        redemptionId: claim.id,
        adminId,
        status,
        adminNote: benefitDrafts[claim.id] || undefined,
      });
      Alert.alert('Updated', `Benefit claim ${status}.`);
      refreshNow();
    } catch {
      Alert.alert('Error', 'Benefit claim update করা যায়নি।');
    }
  };

  const reviewAgent = async (agentRequest: any, status: 'approved' | 'rejected' | 'in_review') => {
    try {
      await reviewFounderAgentRequest({
        agentRequestId: agentRequest.id,
        adminId,
        status,
      });
      Alert.alert('Updated', `Agent request ${status}.`);
      refreshNow();
    } catch {
      Alert.alert('Error', 'Agent request update করা যায়নি।');
    }
  };

  const adjustCredits = async (reservation: any) => {
    const amount = Number(reservationCreditDrafts[reservation.id] || 0);
    if (!Number.isFinite(amount) || amount === 0) {
      Alert.alert('Credit amount', 'Credit amount লিখুন। Negative value deduct করবে।');
      return;
    }
    try {
      await grantFounderCredits({
        userEmail: reservationEmailDrafts[reservation.id] || reservation.email || reservation.assigned_user_email || null,
        userId: null,
        amount,
        note: reservationNotes[reservation.id] || `Manual credit adjustment for ${reservation.id}`,
        cardId: reservation.card_id || null,
      });
      Alert.alert('Credits updated', 'Maals / service credits updated.');
      refreshNow();
    } catch {
      Alert.alert('Error', 'Credits update করা যায়নি।');
    }
  };

  return (
    <PremiumScreen>
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Admin Control Room</Text>
        <View style={{ width: 24 }} />
      </View>

      {!isAdmin && (
        <View style={styles.notice}>
          <Ionicons name="information-circle" size={16} color={colors.yellow} />
          <Text style={styles.noticeText}>Read-only mode. Sign up with admin@... email to enable admin actions.</Text>
        </View>
      )}

      <View style={{ paddingHorizontal: spacing.xl, marginTop: spacing.md }}>
        <LiquidGlassCard glow>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <AnimatedStatusBadge label={isAdmin ? 'Live command access' : 'Read-only demo'} color={isAdmin ? ux.emerald : colors.yellow} icon="shield-checkmark" />
              <Text style={{ color: colors.text, fontSize: 22, fontWeight: '900', marginTop: 10 }}>Admin Control Room</Text>
              <Text style={{ color: colors.textSecondary, marginTop: 5, lineHeight: 18 }}>
                Payment queue, requests, CRM leads, AI usage, provider health, listings, and support actions.
              </Text>
            </View>
            <Ionicons name="planet" size={38} color={ux.teal} />
          </View>
        </LiquidGlassCard>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabBar} contentContainerStyle={{ paddingHorizontal: spacing.xl }}>
        {tabs.map((t) => (
          <TouchableOpacity key={t} style={[styles.tab, tab === t && styles.tabActive]} onPress={() => setTab(t)}>
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={{ padding: spacing.xl, gap: 12, paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
        {tab === 'Overview' && (
          <View style={{ gap: 12 }}>
            <AdminMetricGrid overview={overview} />
            <AdminSection title="Quick Summary" subtitle={`AI history refresh ${refresh}`}>
              <Text style={styles.summaryText}>Payment, CRM, request, listing, support, and provider controls live in this one panel.</Text>
            </AdminSection>
          </View>
        )}

        {tab === 'Payments' && payments.map((p) => {
          const meta = paymentStatusLabel(p.status || p.payment_status);
          return (
            <View key={p.id} style={styles.card}>
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{p.purpose || 'DhandaBuzz Payment'}</Text>
                  <Text style={styles.sub}>{p.payment_method || p.method} · Txn {p.txn_id || p.transaction_id}</Text>
                  <Text style={styles.metaLine}>Sender {p.sender_number || p.payer_number || p.sender} → Receiver {p.receiver_number || p.receiver}</Text>
                  <Text style={styles.metaLine}>User: {p.user_id || '-'}</Text>
                  {p.request_id ? <Text style={styles.metaLine}>Related request: {p.request_id}</Text> : null}
                  {p.order_id ? <Text style={styles.metaLine}>Related order: {p.order_id}</Text> : null}
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.amount}>৳{Number(p.amount || 0).toLocaleString()}</Text>
                  <View style={[styles.badge, { backgroundColor: meta.color + '22' }]}>
                    <Text style={[styles.badgeText, { color: meta.color }]}>{meta.label}</Text>
                  </View>
                </View>
              </View>

              {p.screenshot_url ? (
                <Image source={{ uri: p.screenshot_url }} style={styles.screenshot} />
              ) : null}

              <TextInput
                style={styles.noteInput}
                value={paymentNotes[p.id] ?? p.admin_note ?? ''}
                onChangeText={(text) => setPaymentNotes((prev) => ({ ...prev, [p.id]: text }))}
                placeholder="Admin note লিখুন"
                placeholderTextColor={colors.textMuted}
                multiline
              />

              <View style={styles.actionRow}>
                <AdminBtn icon="checkmark-circle" label="Verify Payment" color={colors.primary} disabled={!isAdmin} onPress={() => verifyPayment(p)} />
                <AdminBtn icon="close-circle" label="Reject Payment" color={colors.red} disabled={!isAdmin} onPress={() => rejectPayment(p)} />
              </View>
            </View>
          );
        })}

        {tab === 'Requests' && requests.map((r) => {
          const status = requestStatusLabel(r.status);
          const draft = requestStatusesDraft[r.id] || r.status || 'new';
          return (
            <View key={r.id} style={styles.card}>
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{r.desired_service || r.title}</Text>
                  <Text style={styles.sub}>{r.business_name || r.business} · {r.budget_range || r.budget}</Text>
                  <Text style={styles.metaLine}>Contact: {r.contact_info || r.contact} · Deadline: {r.deadline}</Text>
                </View>
                <View style={[styles.badge, { backgroundColor: status.color + '22' }]}>
                  <Text style={[styles.badgeText, { color: status.color }]}>{status.label}</Text>
                </View>
              </View>

              <StatusSelector
                label="Update Request Status"
                value={draft}
                items={requestStatuses}
                onChange={(value) => setRequestStatusesDraft((prev) => ({ ...prev, [r.id]: value }))}
              />
              <TextInput
                style={styles.noteInput}
                value={requestNotes[r.id] ?? r.admin_note ?? ''}
                onChangeText={(text) => setRequestNotes((prev) => ({ ...prev, [r.id]: text }))}
                placeholder="Admin note লিখুন"
                placeholderTextColor={colors.textMuted}
                multiline
              />

              <View style={styles.actionRow}>
                <AdminBtn icon="refresh" label="Update Status" color={colors.accent} disabled={!isAdmin} onPress={() => updateRequest(r)} />
                <AdminBtn icon="card" label="Mark Paid/Active" color={colors.primary} disabled={!isAdmin} onPress={() => setRequestStatusesDraft((prev) => ({ ...prev, [r.id]: 'paid_active' }))} />
              </View>
            </View>
          );
        })}

        {tab === 'CRM' && leads.map((lead) => {
          const meta = crmLeadStatusLabel(lead.status);
          return (
            <View key={lead.id} style={styles.card}>
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{lead.name}</Text>
                  <Text style={styles.sub}>{lead.service} · {leadSourceLabel(lead.source)}</Text>
                  <Text style={styles.metaLine}>Phone: {lead.phone} {lead.email ? `· ${lead.email}` : ''}</Text>
                  <Text style={styles.metaLine}>Budget: {lead.budget || '-'} · Follow-up: {lead.next_follow_up_date || '-'}</Text>
                </View>
                <View style={[styles.badge, { backgroundColor: meta.color + '22' }]}>
                  <Text style={[styles.badgeText, { color: meta.color }]}>{meta.label}</Text>
                </View>
              </View>

              <StatusSelector
                label="Update Lead Status"
                value={leadStatusDrafts[lead.id] || lead.status}
                items={[
                  { key: 'new', label: 'New', color: '#3B82F6' },
                  { key: 'contacted', label: 'Contacted', color: '#14B8A6' },
                  { key: 'interested', label: 'Interested', color: '#10B981' },
                  { key: 'proposal_sent', label: 'Proposal Sent', color: '#A855F7' },
                  { key: 'awaiting_payment', label: 'Awaiting Payment', color: '#FACC15' },
                  { key: 'paid', label: 'Paid', color: '#10B981' },
                  { key: 'delivered', label: 'Delivered', color: '#14B8A6' },
                  { key: 'lost', label: 'Lost', color: '#EF4444' },
                ]}
                onChange={(value) => setLeadStatusDrafts((prev) => ({ ...prev, [lead.id]: value }))}
              />
              <TextInput
                style={styles.noteInput}
                value={leadNoteDrafts[lead.id] || ''}
                onChangeText={(text) => setLeadNoteDrafts((prev) => ({ ...prev, [lead.id]: text }))}
                placeholder="Lead note / follow-up message"
                placeholderTextColor={colors.textMuted}
                multiline
              />
              <TextInput
                style={styles.noteInput}
                value={leadTaskDrafts[lead.id] || ''}
                onChangeText={(text) => setLeadTaskDrafts((prev) => ({ ...prev, [lead.id]: text }))}
                placeholder="Follow-up task / reminder"
                placeholderTextColor={colors.textMuted}
              />
              <View style={styles.actionRow}>
                <AdminBtn icon="people" label="Save CRM Update" color={colors.accent} disabled={!isAdmin} onPress={() => updateLead(lead)} />
              </View>
            </View>
          );
        })}

        {tab === 'AI Usage' && (
          <View style={{ gap: 12 }}>
            <AdminSection title="Generation History" subtitle={`Total saved generations: ${aiHistory.length}`}>
              <View style={{ gap: 10 }}>
                {aiHistory.slice(0, 20).map((item) => (
                  <View key={item.id} style={styles.card}>
                    <Text style={styles.title}>{item.input.subject}</Text>
                    <Text style={styles.sub}>{item.provider} · {item.model}</Text>
                    <Text style={styles.metaLine}>{item.toolId || 'general'}</Text>
                  </View>
                ))}
              </View>
            </AdminSection>
          </View>
        )}

        {tab === 'Providers' && (
          <View style={{ gap: 12 }}>
            {providerStatus.map((provider) => (
              <View key={provider.id} style={styles.card}>
                <View style={styles.row}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.title}>{provider.name}</Text>
                    <Text style={styles.sub}>{provider.labelBn}</Text>
                    <Text style={styles.metaLine}>{provider.notes}</Text>
                  </View>
                  <View style={[styles.badge, { backgroundColor: (provider.connected ? '#10B981' : '#6B8578') + '22' }]}>
                    <Text style={[styles.badgeText, { color: provider.connected ? '#10B981' : '#6B8578' }]}>{provider.connected ? 'Connected' : 'Not connected'}</Text>
                  </View>
                </View>
              </View>
            ))}

            <AdminSection title="Model Catalog" subtitle={`${aiModelGroups.length} provider groups`}>
              <View style={{ gap: 10 }}>
                {aiModelGroups.map((group) => (
                  <View key={group.provider} style={styles.card}>
                    <Text style={styles.title}>{group.provider}</Text>
                    <Text style={styles.sub}>Daily usage limit: {group.dailyUsageLimit}</Text>
                    <Text style={styles.metaLine}>Models: {group.models.length}</Text>
                  </View>
                ))}
              </View>
            </AdminSection>
          </View>
        )}

        {tab === 'Listings' && listings.map((m) => {
          const status = listingStatusLabel(m.status, m.active);
          const draft = listingDrafts[m.id] || m.status || 'pending_approval';
          return (
            <View key={m.id} style={styles.card}>
              <View style={styles.row}>
                <View style={[styles.logo, { backgroundColor: m.color + '22' }]}>
                  <Ionicons name={m.icon as any} size={20} color={m.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{m.title}</Text>
                  <Text style={styles.sub}>{m.category} · ৳{m.price.toLocaleString()}</Text>
                  <Text style={styles.metaLine}>{m.titleBn}</Text>
                </View>
                <View style={[styles.badge, { backgroundColor: status.color + '22' }]}>
                  <Text style={[styles.badgeText, { color: status.color }]}>{status.label}</Text>
                </View>
              </View>

              <StatusSelector
                label="Edit Listing Status"
                value={draft}
                items={listingStatuses}
                onChange={(value) => setListingDrafts((prev) => ({ ...prev, [m.id]: value }))}
              />
              <TouchableOpacity
                style={[styles.featureToggle, listingFeatured[m.id] && { borderColor: colors.primary, backgroundColor: colors.primary + '15' }]}
                onPress={() => setListingFeatured((prev) => ({ ...prev, [m.id]: !(prev[m.id] ?? Boolean(m.featured)) }))}
                disabled={!isAdmin}
              >
                <Ionicons name={listingFeatured[m.id] ?? Boolean(m.featured) ? 'star' : 'star-outline'} size={14} color={listingFeatured[m.id] ?? Boolean(m.featured) ? colors.primary : colors.textSecondary} />
                <Text style={[styles.featureToggleText, { color: listingFeatured[m.id] ?? Boolean(m.featured) ? colors.primary : colors.textSecondary }]}>
                  Mark Featured
                </Text>
              </TouchableOpacity>

              <View style={styles.actionRow}>
                <AdminBtn icon="checkmark-circle" label="Approve Listing" color={colors.primary} disabled={!isAdmin} onPress={() => setListingDrafts((prev) => ({ ...prev, [m.id]: 'active' }))} />
                <AdminBtn icon="close-circle" label="Reject Listing" color={colors.red} disabled={!isAdmin} onPress={() => setListingDrafts((prev) => ({ ...prev, [m.id]: 'rejected' }))} />
                <AdminBtn icon="refresh" label="Save Status" color={colors.accent} disabled={!isAdmin} onPress={() => updateListing(m)} />
              </View>
            </View>
          );
        })}

        {tab === 'Support' && tickets.map((t) => {
          const status = ticketStatusLabel(t.status);
          const draft = ticketStatusesDraft[t.id] || t.status || 'open';
          return (
            <View key={t.id} style={styles.card}>
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{t.subject}</Text>
                  <Text style={styles.sub}>Priority: {t.priority} · {status.label}</Text>
                  <Text style={styles.metaLine}>User: {t.user_id || '-'}</Text>
                </View>
                <View style={[styles.badge, { backgroundColor: status.color + '22' }]}>
                  <Text style={[styles.badgeText, { color: status.color }]}>{status.label}</Text>
                </View>
              </View>

              <StatusSelector
                label="Update Ticket Status"
                value={draft}
                items={ticketStatuses}
                onChange={(value) => setTicketStatusesDraft((prev) => ({ ...prev, [t.id]: value }))}
              />
              <TextInput
                style={styles.noteInput}
                value={ticketNotes[t.id] ?? t.admin_response ?? ''}
                onChangeText={(text) => setTicketNotes((prev) => ({ ...prev, [t.id]: text }))}
                placeholder="Admin response লিখুন"
                placeholderTextColor={colors.textMuted}
                multiline
              />

              <View style={styles.actionRow}>
                <AdminBtn icon="chatbox-ellipses" label="Update Ticket" color={colors.accent} disabled={!isAdmin} onPress={() => updateTicket(t)} />
              </View>
            </View>
          );
        })}

        {tab === 'Smart Cards' && (
          <View style={{ gap: 12 }}>
            <SmartCardMetricGrid summary={smartSummary} agentCount={agentRequests.length} />

            <AdminSection title="Founder 50 summary" subtitle="Reservations, activations, and claims">
              <Text style={styles.summaryText}>
                Total cards: {smartSummary.total} · Active: {smartSummary.active} · Reserved: {smartSummary.reserved} · Lost: {smartSummary.lost}
              </Text>
            </AdminSection>

            <AdminSection title="Reservation queue" subtitle="Verify payment proof, activate cards, and assign owners">
              <View style={{ gap: 12 }}>
                {reservations.map((reservation) => {
                  const card = reservation.card_id ? smartCards.find((item) => item.id === reservation.card_id) : null;
                  const paymentState = paymentStatusLabel(reservation.payment_status || reservation.status);
                  const cardState = getCardStatusLabel(card?.status || reservation.status);
                  return (
                    <View key={reservation.id} style={styles.card}>
                      <View style={styles.row}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.title}>{reservation.buyer_name}</Text>
                          <Text style={styles.sub}>
                            {reservation.business_name} · {reservation.business_type}
                          </Text>
                          <Text style={styles.metaLine}>
                            Batch: {reservation.selected_batch} · Design: {reservation.selected_design}
                          </Text>
                          <Text style={styles.metaLine}>
                            Card: {reservation.card_code || reservation.card_id || '-'} · Phone: {reservation.phone}
                          </Text>
                          <Text style={styles.metaLine}>Receiver: {reservation.payment_method || '-'} · Admin note: {reservation.admin_note || '-'}</Text>
                        </View>
                        <View style={{ alignItems: 'flex-end', gap: 6 }}>
                          <View style={[styles.badge, { backgroundColor: paymentState.color + '22' }]}>
                            <Text style={[styles.badgeText, { color: paymentState.color }]}>{paymentState.label}</Text>
                          </View>
                          <View style={[styles.badge, { backgroundColor: cardState.color + '22' }]}>
                            <Text style={[styles.badgeText, { color: cardState.color }]}>{cardState.label}</Text>
                          </View>
                          <Text style={styles.amount}>৳{Number(reservation.reservation_amount || 0).toLocaleString()}</Text>
                        </View>
                      </View>

                      {reservation.proof_url ? <Image source={{ uri: reservation.proof_url }} style={styles.screenshot} /> : null}

                      <TextInput
                        style={styles.noteInput}
                        value={reservationNotes[reservation.id] ?? reservation.admin_note ?? ''}
                        onChangeText={(text) => setReservationNotes((prev) => ({ ...prev, [reservation.id]: text }))}
                        placeholder="Admin note / review note"
                        placeholderTextColor={colors.textMuted}
                        multiline
                      />
                      <TextInput
                        style={styles.noteInput}
                        value={reservationNameDrafts[reservation.id] ?? reservation.buyer_name ?? ''}
                        onChangeText={(text) => setReservationNameDrafts((prev) => ({ ...prev, [reservation.id]: text }))}
                        placeholder="Assigned user name"
                        placeholderTextColor={colors.textMuted}
                      />
                      <TextInput
                        style={styles.noteInput}
                        value={reservationEmailDrafts[reservation.id] ?? reservation.email ?? ''}
                        onChangeText={(text) => setReservationEmailDrafts((prev) => ({ ...prev, [reservation.id]: text }))}
                        placeholder="Assigned email"
                        placeholderTextColor={colors.textMuted}
                        autoCapitalize="none"
                      />
                      <TextInput
                        style={styles.noteInput}
                        value={reservationCardDrafts[reservation.id] ?? reservation.card_code ?? ''}
                        onChangeText={(text) => setReservationCardDrafts((prev) => ({ ...prev, [reservation.id]: text }))}
                        placeholder="Card code / serial override"
                        placeholderTextColor={colors.textMuted}
                        autoCapitalize="characters"
                      />
                      <TextInput
                        style={styles.noteInput}
                        value={reservationCreditDrafts[reservation.id] ?? ''}
                        onChangeText={(text) => setReservationCreditDrafts((prev) => ({ ...prev, [reservation.id]: text }))}
                        placeholder="Credit adjust amount (negative deducts)"
                        placeholderTextColor={colors.textMuted}
                        keyboardType="numeric"
                      />
                      <View style={styles.actionRow}>
                        <AdminBtn icon="checkmark-circle" label="Verify Payment" color={colors.primary} disabled={!isAdmin} onPress={() => verifyReservation(reservation, 'paid_verified')} />
                        <AdminBtn icon="close-circle" label="Reject Payment" color={colors.red} disabled={!isAdmin} onPress={() => verifyReservation(reservation, 'rejected')} />
                        <AdminBtn icon="sparkles" label="Activate Card" color={colors.accent} disabled={!isAdmin} onPress={() => activateReservation(reservation)} />
                        <AdminBtn icon="wallet" label="Adjust Credits" color={colors.yellow} disabled={!isAdmin} onPress={() => adjustCredits(reservation)} />
                      </View>
                    </View>
                  );
                })}
              </View>
            </AdminSection>

            <AdminSection title="Active cards" subtitle="Manage owner, lost card, and replacement state">
              <View style={{ gap: 12 }}>
                {smartCards.map((card) => {
                  const state = getCardStatusLabel(card.status);
                  return (
                    <View key={card.id} style={styles.card}>
                      <View style={styles.row}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.title}>{card.public_serial} · {card.card_type}</Text>
                          <Text style={styles.sub}>
                            {card.batch_label} · {card.design_label}
                          </Text>
                          <Text style={styles.metaLine}>Owner: {card.assigned_user_email || card.assigned_user_id || '-'}</Text>
                        </View>
                        <View style={[styles.badge, { backgroundColor: state.color + '22' }]}>
                          <Text style={[styles.badgeText, { color: state.color }]}>{state.label}</Text>
                        </View>
                      </View>
                      <View style={styles.actionRow}>
                        <AdminBtn
                          icon="warning"
                          label="Mark Lost"
                          color={colors.red}
                          disabled={!isAdmin}
                          onPress={() => markCardLost({ cardId: card.id, adminNote: `Marked lost from admin panel by ${adminId}`, userEmail: card.assigned_user_email || null, userId: card.assigned_user_id || null }).then(refreshNow)}
                        />
                        <AdminBtn
                          icon="swap-horizontal"
                          label="Replace"
                          color={colors.accent}
                          disabled={!isAdmin}
                          onPress={() =>
                            replaceFounderCard({
                              oldCardId: card.id,
                              newCardId: smartCards.find((item) => item.status === 'unassigned' && item.id !== card.id)?.id || card.id,
                              adminId,
                              userEmail: card.assigned_user_email || null,
                              userId: card.assigned_user_id || null,
                            }).then(refreshNow)
                          }
                        />
                      </View>
                    </View>
                  );
                })}
              </View>
            </AdminSection>

            <AdminSection title="Benefit claims" subtitle="Approve, reject, or mark delivered">
              <View style={{ gap: 12 }}>
                {benefitClaims.map((claim) => (
                  <View key={claim.id} style={styles.card}>
                    <View style={styles.row}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.title}>{claim.title}</Text>
                        <Text style={styles.sub}>Card: {claim.card_id} · User: {claim.user_email || claim.user_id || '-'}</Text>
                      </View>
                      <View style={[styles.badge, { backgroundColor: (claim.status === 'approved' ? '#10B981' : claim.status === 'rejected' ? '#EF4444' : '#FACC15') + '22' }]}>
                        <Text style={[styles.badgeText, { color: claim.status === 'approved' ? '#10B981' : claim.status === 'rejected' ? '#EF4444' : '#FACC15' }]}>{claim.status}</Text>
                      </View>
                    </View>
                    <TextInput
                      style={styles.noteInput}
                      value={benefitDrafts[claim.id] || claim.admin_note || ''}
                      onChangeText={(text) => setBenefitDrafts((prev) => ({ ...prev, [claim.id]: text }))}
                      placeholder="Claim admin note"
                      placeholderTextColor={colors.textMuted}
                      multiline
                    />
                    <View style={styles.actionRow}>
                      <AdminBtn icon="checkmark-circle" label="Approve" color={colors.primary} disabled={!isAdmin} onPress={() => reviewBenefit(claim, 'approved')} />
                      <AdminBtn icon="close-circle" label="Reject" color={colors.red} disabled={!isAdmin} onPress={() => reviewBenefit(claim, 'rejected')} />
                      <AdminBtn icon="rocket" label="Delivered" color={colors.accent} disabled={!isAdmin} onPress={() => reviewBenefit(claim, 'delivered')} />
                    </View>
                  </View>
                ))}
              </View>
            </AdminSection>

            <AdminSection title="AI Agent requests" subtitle="Review blueprint requests from Founder 50 users">
              <View style={{ gap: 12 }}>
                {agentRequests.map((item) => (
                  <View key={item.id} style={styles.card}>
                    <View style={styles.row}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.title}>{item.package_name}</Text>
                        <Text style={styles.sub}>{item.package_price || 'Founder benefit'} · {item.user_email || item.user_id || '-'}</Text>
                        <Text style={styles.metaLine}>{item.blueprint}</Text>
                      </View>
                      <View style={[styles.badge, { backgroundColor: (item.status === 'approved' ? '#10B981' : item.status === 'rejected' ? '#EF4444' : '#FACC15') + '22' }]}>
                        <Text style={[styles.badgeText, { color: item.status === 'approved' ? '#10B981' : item.status === 'rejected' ? '#EF4444' : '#FACC15' }]}>{item.status}</Text>
                      </View>
                    </View>
                    <View style={styles.actionRow}>
                      <AdminBtn icon="checkmark-circle" label="Approve" color={colors.primary} disabled={!isAdmin} onPress={() => reviewAgent(item, 'approved')} />
                      <AdminBtn icon="time" label="In review" color={colors.accent} disabled={!isAdmin} onPress={() => reviewAgent(item, 'in_review')} />
                      <AdminBtn icon="close-circle" label="Reject" color={colors.red} disabled={!isAdmin} onPress={() => reviewAgent(item, 'rejected')} />
                    </View>
                  </View>
                ))}
              </View>
            </AdminSection>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
    </PremiumScreen>
  );
}

function AdminMetricGrid({ overview }: { overview: Record<string, number> }) {
  const items = [
    ['Payments', overview.payments],
    ['Requests', overview.requests],
    ['CRM Leads', overview.leads],
    ['Tickets', overview.tickets],
    ['Providers', overview.providers],
    ['AI Histories', overview.generations],
  ];
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      {items.map(([label, value], index) => (
        <InteractiveMetricCard
          key={String(label)}
          icon={(['card', 'briefcase', 'people', 'chatbubbles', 'hardware-chip', 'sparkles'] as const)[index]}
          label={String(label)}
          value={Number(value)}
          color={index % 2 ? ux.teal : ux.emerald}
        />
      ))}
    </View>
  );
}

function SmartCardMetricGrid({ summary, agentCount }: { summary: { total: number; active: number; reserved: number; lost: number; reservations: number; claims: number }; agentCount: number }) {
  const items = [
    { label: 'Founder Cards', value: summary.total, icon: 'card' as const, color: ux.emerald },
    { label: 'Active Cards', value: summary.active, icon: 'checkmark-circle' as const, color: ux.teal },
    { label: 'Reservations', value: summary.reservations, icon: 'time' as const, color: colors.yellow },
    { label: 'Claims', value: summary.claims, icon: 'sparkles' as const, color: colors.purple },
    { label: 'Lost Cards', value: summary.lost, icon: 'warning' as const, color: colors.red },
    { label: 'Agent Requests', value: agentCount, icon: 'hardware-chip' as const, color: colors.accent },
  ];
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      {items.map((item) => (
        <InteractiveMetricCard key={item.label} icon={item.icon} label={item.label} value={item.value} color={item.color} />
      ))}
    </View>
  );
}

function AdminSection({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle ? <Text style={styles.sectionSub}>{subtitle}</Text> : null}
      <View style={{ marginTop: spacing.md }}>{children}</View>
    </View>
  );
}

function StatusSelector({
  label,
  value,
  items,
  onChange,
}: {
  label: string;
  value: string;
  items: { key: string; label: string; color: string }[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const current = items.find((item) => item.key === value) || items[0];
  return (
    <View style={{ marginTop: 10 }}>
      <Text style={styles.selectorLabel}>{label}</Text>
      <TouchableOpacity style={styles.selector} onPress={() => setOpen((prev) => !prev)}>
        <Text style={styles.selectorText}>{current?.label || value}</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={16} color={colors.textSecondary} />
      </TouchableOpacity>
      {open && (
        <View style={styles.selectorMenu}>
          {items.map((item) => (
            <TouchableOpacity
              key={item.key}
              style={styles.selectorItem}
              onPress={() => {
                onChange(item.key);
                setOpen(false);
              }}
            >
              <Text style={[styles.selectorItemText, item.key === value && { color: item.color, fontWeight: '800' }]}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

function AdminBtn({ icon, label, color, disabled, onPress }: any) {
  return (
    <TouchableOpacity
      style={[styles.adminBtn, { borderColor: color, opacity: disabled ? 0.4 : 1 }]}
      onPress={onPress}
      disabled={disabled}
    >
      <Ionicons name={icon} size={13} color={color} />
      <Text style={[styles.adminBtnText, { color }]}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function Admin() {
  return <AuthGuard><AdminInner /></AuthGuard>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: 'transparent' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  notice: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.yellow + '15', padding: 10, marginHorizontal: spacing.xl, marginTop: 10, borderRadius: 8 },
  noticeText: { color: colors.yellow, fontSize: 11, flex: 1 },
  tabBar: { paddingHorizontal: spacing.xl, marginTop: spacing.md, maxHeight: 50 },
  tab: { paddingHorizontal: 14, paddingVertical: 8, backgroundColor: colors.card, borderRadius: 18, marginRight: 8, borderWidth: 1, borderColor: colors.border, height: 36 },
  tabActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  tabText: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  tabTextActive: { color: '#04140C' },
  sectionCard: { backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.border },
  sectionTitle: { color: colors.text, fontSize: 15, fontWeight: '800' },
  sectionSub: { color: colors.textSecondary, fontSize: 12, marginTop: 4 },
  summaryText: { color: colors.textSecondary, fontSize: 13, lineHeight: 20 },
  card: { backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.border },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  logo: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  title: { color: colors.text, fontWeight: '800', fontSize: 14 },
  sub: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  metaLine: { color: colors.textMuted, fontSize: 11, marginTop: 4 },
  amount: { color: colors.text, fontSize: 15, fontWeight: '900' },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginTop: 4 },
  badgeText: { fontSize: 10, fontWeight: '800' },
  screenshot: { width: '100%', height: 180, borderRadius: radius.md, marginTop: 10, backgroundColor: colors.bgSecondary },
  noteInput: { backgroundColor: colors.bgSecondary, color: colors.text, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, paddingVertical: 10, marginTop: 10, minHeight: 54, textAlignVertical: 'top' },
  selectorLabel: { color: colors.textSecondary, fontSize: 11, fontWeight: '700', marginBottom: 6 },
  selector: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.bgSecondary, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, paddingVertical: 10 },
  selectorText: { color: colors.text, fontSize: 12, fontWeight: '700' },
  selectorMenu: { backgroundColor: colors.bgSecondary, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, marginTop: 6, overflow: 'hidden' },
  selectorItem: { paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  selectorItemText: { color: colors.textSecondary, fontSize: 12 },
  actionRow: { flexDirection: 'row', gap: 6, marginTop: 10, flexWrap: 'wrap' },
  adminBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6, borderWidth: 1 },
  adminBtnText: { fontSize: 11, fontWeight: '700' },
  featureToggle: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', marginTop: 10, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.cardElevated },
  featureToggleText: { fontSize: 11, fontWeight: '700' },
  metricCard: { flexGrow: 1, minWidth: 110, backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.border },
  metricValue: { color: colors.text, fontSize: 22, fontWeight: '900' },
  metricLabel: { color: colors.textSecondary, fontSize: 11, marginTop: 4 },
});
