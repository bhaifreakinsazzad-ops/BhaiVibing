import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing } from '../constants/theme';
import { useAuth } from '../lib/auth';
import { getUserPayments, getUserRequests, getUserTickets, paymentStatusLabel, requestStatusLabel } from '../lib/data-store';
import { getAiHistory, getProviderStatus, refreshProviderStatus } from '../lib/ai-engine';
import { getUserLeads } from '../lib/crm-store';
import {
  AnimatedGradientButton,
  AnimatedStatusBadge,
  FloatingActionOrb,
  InteractiveMetricCard,
  InteractiveTimeline,
  LiquidGlassCard,
  PremiumScreen,
  SectionTitle,
  SwipeActionCard,
  ux,
} from '../components/ui/core';

export default function Dashboard() {
  const { user } = useAuth();
  const [providers, setProviders] = useState(getProviderStatus());
  const userId = user?.id || 'anon';
  const requests = getUserRequests(userId);
  const payments = getUserPayments(userId);
  const tickets = getUserTickets(userId);
  const history = getAiHistory(userId);
  const leads = getUserLeads(userId);

  useEffect(() => {
    refreshProviderStatus().then(setProviders).catch(() => setProviders(getProviderStatus()));
  }, []);

  const metrics = useMemo(() => {
    const pendingPayments = payments.filter((item) => ['verification_pending', 'not_paid'].includes(String(item.status || item.payment_status))).length;
    const verifiedPayments = payments.filter((item) => String(item.status || item.payment_status) === 'paid_verified').length;
    const activeRequests = requests.filter((item) => ['new', 'contacted', 'qualified', 'proposal_sent', 'awaiting_payment', 'payment_verification_pending', 'paid_active', 'in_progress'].includes(String(item.status))).length;
    return [
      { label: 'AI Generations', value: history.length, icon: 'sparkles' as const, color: ux.emerald, path: '/ai-hub' },
      { label: 'Active Requests', value: activeRequests, icon: 'briefcase' as const, color: ux.teal, path: '/requests' },
      { label: 'CRM Leads', value: leads.length, icon: 'people' as const, color: colors.blue, path: '/crm' },
      { label: 'Pending Payments', value: pendingPayments, icon: 'time' as const, color: colors.yellow, path: '/payment-history' },
      { label: 'Verified Payments', value: verifiedPayments, icon: 'shield-checkmark' as const, color: ux.emerald, path: '/payment-history' },
      { label: 'Open Tickets', value: tickets.length, icon: 'chatbubbles' as const, color: colors.orange, path: '/support' },
    ];
  }, [history.length, leads.length, payments, requests, tickets.length]);

  const latestRequest = requests[0];
  const latestPayment = payments[0];
  const connected = providers.filter((provider) => provider.connected).length;

  const nextActions = [
    { title: 'Generate Business Kit', subtitle: 'Name, bio, hooks, offer', icon: 'sparkles' as const, color: ux.emerald, path: '/ai-hub' },
    { title: 'Add New Lead', subtitle: 'Customer follow-up start korun', icon: 'person-add' as const, color: ux.teal, path: '/crm' },
    { title: 'Founder 50 Smart Card', subtitle: 'Reserve, tap, claim benefits', icon: 'card' as const, color: colors.primaryLight, path: '/smart-card' },
    { title: 'Request Marketing Service', subtitle: 'Campaign, content, ads', icon: 'megaphone' as const, color: colors.orange, path: '/departments?section=marketing' },
    { title: 'Submit Payment Proof', subtitle: 'Manual verification queue', icon: 'card' as const, color: colors.yellow, path: '/payment' },
    { title: 'Check Pending Project', subtitle: 'Request timeline dekhen', icon: 'git-branch' as const, color: colors.blue, path: '/requests' },
    { title: 'Buy Growth Blueprint', subtitle: 'Marketplace package', icon: 'cart' as const, color: colors.purple, path: '/marketplace' },
  ];

  return (
    <PremiumScreen>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <LiquidGlassCard glow style={styles.hero}>
            <LinearGradient colors={['rgba(22,242,166,0.15)', 'rgba(23,216,208,0.06)', 'transparent']} style={StyleSheet.absoluteFill} />
            <View style={styles.heroTop}>
              <View>
                <Text style={styles.hello}>Assalamu Alaikum, {user?.name || 'Founder'}</Text>
                <Text style={styles.heroTitle}>Aaj apnar business kothay egobe?</Text>
              </View>
              <View style={styles.livePill}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>Live OS</Text>
              </View>
            </View>
            <Text style={styles.heroSub}>AI tools, CRM, service request, payment, marketplace - sob ek command center theke.</Text>
            <AnimatedGradientButton label="AI diye shuru korun" icon="sparkles" onPress={() => router.push('/ai-hub' as any)} style={{ marginTop: spacing.lg }} />
          </LiquidGlassCard>

          <SectionTitle title="Next Best Action" subtitle="Swipe kore ek tap e kaj start korun" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.carousel}>
            {nextActions.map((item) => (
              <SwipeActionCard key={item.title} title={item.title} subtitle={item.subtitle} icon={item.icon} color={item.color} onPress={() => router.push(item.path as any)} />
            ))}
          </ScrollView>

          <SectionTitle title="Live Metrics" subtitle="Count-up dashboard signals" />
          <View style={styles.metrics}>
            {metrics.map((metric) => (
              <InteractiveMetricCard key={metric.label} {...metric} onPress={() => router.push(metric.path as any)} />
            ))}
          </View>

          <SectionTitle title="Quick Action Grid" subtitle="High-frequency business tools" />
          <View style={styles.grid}>
            {[
              ['AI Tools', 'sparkles', ux.emerald, '/ai-hub'],
              ['CRM', 'people', ux.teal, '/crm'],
              ['Marketing', 'megaphone', colors.orange, '/departments?section=marketing'],
              ['Development', 'code-slash', colors.blue, '/departments?section=development'],
              ['Smart Card', 'card', colors.primaryLight, '/smart-card'],
              ['Marketplace', 'cart', colors.purple, '/marketplace'],
              ['Payment', 'card', colors.yellow, '/payment'],
              ['Support', 'headset', colors.pink, '/support'],
              ['Admin', 'planet', colors.red, '/admin'],
            ].map(([label, icon, color, path]) => (
              <SwipeActionCard key={String(label)} title={String(label)} icon={icon as any} color={String(color)} onPress={() => router.push(String(path) as any)} />
            ))}
          </View>

          <SectionTitle title="Project Timeline" subtitle="Manual verification stays mandatory" />
          <LiquidGlassCard glow>
            <InteractiveTimeline
              activeIndex={latestPayment ? (String(latestPayment.status).includes('paid_verified') ? 3 : 1) : 0}
              steps={[
                { title: 'AI or Expert Request', sub: latestRequest ? requestStatusLabel(latestRequest.status).label : 'Start from AI hub', icon: 'sparkles' },
                { title: 'Payment Proof', sub: latestPayment ? paymentStatusLabel(latestPayment.status || latestPayment.payment_status).label : 'Submit screenshot + txn ID', icon: 'card' },
                { title: 'Admin Verification', sub: 'Team manually checks proof', icon: 'shield-checkmark' },
                { title: 'Active Delivery', sub: 'Request becomes active after verify', icon: 'rocket' },
              ]}
            />
          </LiquidGlassCard>

          <SectionTitle title="AI Provider Mini Status" subtitle={`${connected}/${providers.length} connected or fallback ready`} action="Open" onAction={() => router.push('/provider-status' as any)} />
          <LiquidGlassCard glow style={{ marginBottom: 80 }}>
            <View style={styles.providerRow}>
              {providers.slice(0, 5).map((provider) => (
                <AnimatedStatusBadge key={provider.id} label={provider.connected ? provider.name : 'Fallback'} color={provider.connected ? ux.emerald : colors.textMuted} icon={provider.connected ? 'checkmark-circle' : 'ellipse'} />
              ))}
            </View>
            <Text style={styles.providerCopy}>Missing AI keys never crash the app. Mock fallback stays ready for demo and review.</Text>
          </LiquidGlassCard>
        </ScrollView>
        <FloatingActionOrb label="AI" icon="sparkles" onPress={() => router.push('/ai-hub' as any)} />
      </SafeAreaView>
    </PremiumScreen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.xl, paddingBottom: 90 },
  hero: { minHeight: 240 },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 },
  hello: { color: colors.textSecondary, fontSize: 12, fontWeight: '800' },
  heroTitle: { color: colors.text, fontSize: 29, lineHeight: 36, fontWeight: '900', marginTop: 6, letterSpacing: 0 },
  heroSub: { color: colors.textSecondary, fontSize: 13, lineHeight: 20, marginTop: spacing.md },
  livePill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: ux.border, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: ux.emerald },
  liveText: { color: ux.emerald, fontWeight: '900', fontSize: 11 },
  carousel: { gap: spacing.md, paddingVertical: spacing.sm },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  grid: { gap: spacing.md },
  providerRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  providerCopy: { color: colors.textSecondary, fontSize: 12, lineHeight: 18, marginTop: spacing.md },
});
