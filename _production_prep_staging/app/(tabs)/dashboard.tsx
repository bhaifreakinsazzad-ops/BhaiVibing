import React, { useMemo } from 'react';
import { ScrollView, Text, View, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from '../constants/theme';
import { useAuth } from '../lib/auth';
import { getUserPayments, getUserRequests, getUserTickets, paymentStatusLabel, requestStatusLabel, ticketStatusLabel } from '../lib/data-store';
import { getAiHistory } from '../lib/ai-engine';
import { GlassCard, PremiumButton, PremiumHeader, QuickActionCard, SectionHeader, StatusBadge, TrustNoticeCard } from '../components/premium';

export default function Dashboard() {
  const { user } = useAuth();
  const requests = getUserRequests(user?.id || 'anon');
  const payments = getUserPayments(user?.id || 'anon');
  const tickets = getUserTickets(user?.id || 'anon');
  const history = getAiHistory(user?.id || 'anon');

  const metrics = useMemo(() => {
    const pendingPayments = payments.filter((item) => ['verification_pending', 'not_paid'].includes(String(item.status || item.payment_status))).length;
    const verifiedPayments = payments.filter((item) => String(item.status || item.payment_status) === 'paid_verified').length;
    const activeRequests = requests.filter((item) => ['new', 'contacted', 'qualified', 'proposal_sent', 'awaiting_payment', 'payment_verification_pending', 'paid_active', 'in_progress'].includes(String(item.status))).length;
    return [
      { label: 'AI Generations', value: history.length, sub: 'Saved history' },
      { label: 'Active Requests', value: activeRequests, sub: 'Live pipeline' },
      { label: 'Pending Payments', value: pendingPayments, sub: 'Verification queue' },
      { label: 'Verified Payments', value: verifiedPayments, sub: 'Approved orders' },
      { label: 'Support Tickets', value: tickets.length, sub: 'Open conversations' },
      { label: 'Maals Balance', value: user?.maals_balance || 0, sub: 'Wallet credits' },
    ];
  }, [history.length, payments, requests, tickets.length, user?.maals_balance]);

  const latestRequest = requests[0];
  const latestPayment = payments[0];
  const latestTicket = tickets[0];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: spacing.xl, paddingBottom: 60 }}>
        <PremiumHeader
          title={`Assalamu Alaikum, ${user?.name || 'Founder'}`}
          subtitle="Bangladesh-first AI Business OS command center."
        />

        <TrustNoticeCard text="CRM, AI launch studio, service departments, and payment verification live in one premium panel." />

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: spacing.lg }}>
          {metrics.map((metric) => (
            <GlassCard key={metric.label} style={{ flexGrow: 1, minWidth: '47%' }}>
              <Text style={{ color: colors.text, fontSize: 22, fontWeight: '900' }}>{metric.value}</Text>
              <Text style={{ color: colors.textSecondary, fontSize: 12, fontWeight: '700', marginTop: 8 }}>{metric.label}</Text>
              <Text style={{ color: colors.textMuted, fontSize: 10, marginTop: 2 }}>{metric.sub}</Text>
            </GlassCard>
          ))}
        </View>

        <SectionHeader title="Quick Actions" subtitle="Go straight to the business tools." />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          <QuickActionCard icon="sparkles" title="AI Launch Studio" sub="Generate content and briefs" color={colors.primary} onPress={() => router.push('/ai-hub' as any)} />
          <QuickActionCard icon="briefcase" title="Customer Follow-up" sub="Lead list and follow-up" color={colors.accent} onPress={() => router.push('/crm' as any)} />
          <QuickActionCard icon="megaphone" title="Departments" sub="Marketing and development" color={colors.orange} onPress={() => router.push('/departments' as any)} />
          <QuickActionCard icon="bar-chart" title="Provider Status" sub="AI providers and fallback" color={colors.purple} onPress={() => router.push('/provider-status' as any)} />
          <QuickActionCard icon="cart" title="Marketplace" sub="Ready-to-buy assets" color={colors.blue} onPress={() => router.push('/(tabs)/marketplace')} />
          <QuickActionCard icon="cash" title="Payment Proof" sub="Manual payment verify flow" color={colors.yellow} onPress={() => router.push('/payment')} />
        </View>

        <View style={{ marginTop: spacing.lg }}>
          <SectionHeader title="Latest Activity" subtitle="Most recent user data from your workspace." />
          <View style={{ gap: 10 }}>
            {latestRequest ? (
              <GlassCard>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontWeight: '800' }}>{latestRequest.desired_service || latestRequest.title}</Text>
                    <Text style={{ color: colors.textSecondary, marginTop: 4, fontSize: 12 }}>{latestRequest.business_name || latestRequest.business} · {latestRequest.budget_range || latestRequest.budget}</Text>
                    <Text style={{ color: colors.textMuted, marginTop: 4, fontSize: 11 }}>Request ID: {latestRequest.id}</Text>
                  </View>
                  <StatusBadge label={requestStatusLabel(latestRequest.status).label} color={requestStatusLabel(latestRequest.status).color} />
                </View>
                <PremiumButton label="Open Request" variant="secondary" onPress={() => router.push(`/request/${latestRequest.id}` as any)} style={{ marginTop: spacing.md }} />
              </GlassCard>
            ) : null}

            {latestPayment ? (
              <GlassCard>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontWeight: '800' }}>{latestPayment.purpose || 'Payment proof'}</Text>
                    <Text style={{ color: colors.textSecondary, marginTop: 4, fontSize: 12 }}>{latestPayment.payment_method || latestPayment.method} · Txn {latestPayment.txn_id || latestPayment.transaction_id}</Text>
                    <Text style={{ color: colors.textMuted, marginTop: 4, fontSize: 11 }}>Receiver: {latestPayment.receiver_number}</Text>
                  </View>
                  <StatusBadge label={paymentStatusLabel(latestPayment.status || latestPayment.payment_status).label} color={paymentStatusLabel(latestPayment.status || latestPayment.payment_status).color} />
                </View>
                <PremiumButton label="Open Payment History" variant="secondary" onPress={() => router.push('/payment-history' as any)} style={{ marginTop: spacing.md }} />
              </GlassCard>
            ) : null}

            {latestTicket ? (
              <GlassCard>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontWeight: '800' }}>{latestTicket.subject}</Text>
                    <Text style={{ color: colors.textSecondary, marginTop: 4, fontSize: 12 }}>{latestTicket.message || 'Support conversation'}</Text>
                  </View>
                  <StatusBadge label={ticketStatusLabel(latestTicket.status).label} color={ticketStatusLabel(latestTicket.status).color} />
                </View>
                <PremiumButton label="Open Support" variant="secondary" onPress={() => router.push('/support' as any)} style={{ marginTop: spacing.md }} />
              </GlassCard>
            ) : null}
          </View>
        </View>

        <View style={{ marginTop: spacing.lg, gap: 10 }}>
          <SectionHeader title="Bangladesh Business Journey" subtitle="AI → Expert request → payment verification → active delivery" />
          <GlassCard>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <StatusBadge label="Free-first AI" color={colors.primary} />
              <StatusBadge label="CRM follow-up" color={colors.accent} />
              <StatusBadge label="Digital Marketing" color={colors.orange} />
              <StatusBadge label="Development" color={colors.blue} />
              <StatusBadge label="Manual payment" color={colors.yellow} />
            </View>
            <Text style={{ color: colors.textSecondary, marginTop: 10, fontSize: 12, lineHeight: 18 }}>
              Use the AI Launch Studio to create content or briefs, move them into the Customer Follow-up Center, request an expert from the Marketing or Development departments, then complete payment verification before delivery starts.
            </Text>
          </GlassCard>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
