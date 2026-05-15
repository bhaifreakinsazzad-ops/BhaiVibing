import React from 'react';
import { ScrollView, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing } from './constants/theme';
import { useAuth } from './lib/auth';
import { getDigitalProductsForOwner, getFounder50Summary, getMemberBenefitsForOwner, getServiceCreditsForOwner, getSmartCardForOwner } from './lib/smart-card-store';
import {
  AnimatedGradientButton,
  AnimatedStatusBadge,
  EmptyStatePro,
  LiquidGlassCard,
  PremiumScreen,
  SectionTitle,
  SuccessPulse,
  ux,
} from './components/ui/core';

export default function MySmartCard() {
  const { user } = useAuth();
  const card = getSmartCardForOwner(user || undefined);
  const benefits = getMemberBenefitsForOwner(user || undefined);
  const credits = getServiceCreditsForOwner(user || undefined);
  const products = getDigitalProductsForOwner(user || undefined);
  const summary = getFounder50Summary();

  if (!card) {
    return (
      <PremiumScreen>
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
          <ScrollView contentContainerStyle={styles.emptyContent}>
            <EmptyStatePro
              title="No active smart card yet"
              subtitle="Reserve Founder 50 first, then the card dashboard will appear here."
              actionLabel="Reserve Founder 50"
              onAction={() => router.push('/smart-card-reserve' as any)}
              icon="card"
            />
          </ScrollView>
        </SafeAreaView>
      </PremiumScreen>
    );
  }

  return (
    <PremiumScreen>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <LiquidGlassCard glow style={styles.cardHero}>
            <LinearGradient colors={['rgba(163,230,53,0.22)', 'rgba(20,184,166,0.10)', 'rgba(0,0,0,0.05)']} style={StyleSheet.absoluteFill} />
            <AnimatedStatusBadge label={card.status} color={card.status === 'active' ? ux.emerald : colors.yellow} icon="shield-checkmark" />
            <Text style={styles.cardTitle}>Founder 50 · {card.public_serial}</Text>
            <Text style={styles.cardSub}>{card.design_label} · {card.batch_label}</Text>
            <View style={styles.cardStats}>
              <View style={styles.statPill}>
                <Text style={styles.statLabel}>Price</Text>
                <Text style={styles.statValue}>৳{card.price.toLocaleString()}</Text>
              </View>
              <View style={styles.statPill}>
                <Text style={styles.statLabel}>Reservation</Text>
                <Text style={styles.statValue}>৳{card.reservation_amount.toLocaleString()}</Text>
              </View>
            </View>
            <Text style={styles.tapUrl}>Tap / Scan URL: /pass/{card.public_serial}</Text>
            {card.assigned_user_email ? <Text style={styles.tapUrl}>Owner: {card.assigned_user_email}</Text> : null}
          </LiquidGlassCard>

          <SectionTitle title="Quick actions" subtitle="Private dashboard shortcuts" />
          <View style={styles.actionGrid}>
            <AnimatedGradientButton label="My Benefits" icon="sparkles" onPress={() => router.push('/my-benefits' as any)} style={{ flex: 1 }} />
            <AnimatedGradientButton label="AI Agent Blueprint" icon="hardware-chip" variant="secondary" onPress={() => router.push('/agent-blueprint' as any)} style={{ flex: 1 }} />
            <AnimatedGradientButton label="Support / Security" icon="shield" variant="secondary" onPress={() => router.push('/card-security' as any)} style={{ flex: 1 }} />
            <AnimatedGradientButton label="Reserve another card" icon="card" variant="secondary" onPress={() => router.push('/smart-card-reserve' as any)} style={{ flex: 1 }} />
          </View>

          <SectionTitle title="Benefits status" subtitle={`Founder benefits available: ${summary.active} active cards`} />
          <LiquidGlassCard glow>
            <View style={{ gap: 10 }}>
              {benefits.map((benefit) => (
                <View key={benefit.id} style={styles.listRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.listTitle}>{benefit.title}</Text>
                    <Text style={styles.listSub}>
                      Limit {benefit.limit_quantity} · Used {benefit.used_quantity} · {benefit.category}
                    </Text>
                  </View>
                  <AnimatedStatusBadge label={benefit.status} color={benefit.status === 'available' ? ux.emerald : colors.yellow} icon="pricetag" />
                </View>
              ))}
              {!benefits.length ? <Text style={styles.listSub}>No benefits were assigned yet.</Text> : null}
            </View>
          </LiquidGlassCard>

          <SectionTitle title="Credits and unlocks" subtitle="Founder credits, selected products, and AI Agent blueprint access" />
          <View style={styles.splitRow}>
            <LiquidGlassCard glow style={styles.smallCard}>
              <Text style={styles.smallLabel}>Maals / Credits</Text>
              <Text style={styles.creditValue}>৳{Number(credits?.balance || 0).toLocaleString()}</Text>
              <Text style={styles.listSub}>{credits?.source || 'founder_50'} balance</Text>
            </LiquidGlassCard>
            <LiquidGlassCard glow style={styles.smallCard}>
              <Text style={styles.smallLabel}>Digital products</Text>
              <Text style={styles.creditValue}>{products.length}</Text>
              <Text style={styles.listSub}>Unlocked for this card</Text>
            </LiquidGlassCard>
          </View>

          <LiquidGlassCard glow style={{ marginBottom: 90 }}>
            <Text style={styles.smallLabel}>Unlocked assets</Text>
            <View style={{ gap: 8, marginTop: 8 }}>
              {products.map((item) => (
                <View key={item.id} style={styles.listRow}>
                  <Text style={styles.listTitle}>{item.title}</Text>
                  <AnimatedStatusBadge label={item.status} color={ux.emerald} icon="checkmark-circle" />
                </View>
              ))}
              {!products.length ? <Text style={styles.listSub}>No digital products unlocked yet.</Text> : null}
            </View>
            <View style={{ marginTop: spacing.lg }}>
              <SuccessPulse label="Lifetime dashboard access enabled" />
            </View>
          </LiquidGlassCard>
        </ScrollView>
      </SafeAreaView>
    </PremiumScreen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.xl, paddingBottom: 40 },
  emptyContent: { flexGrow: 1, justifyContent: 'center', padding: spacing.xl },
  cardHero: { minHeight: 250 },
  cardTitle: { color: colors.text, fontSize: 28, fontWeight: '900', marginTop: spacing.md },
  cardSub: { color: colors.textSecondary, fontSize: 13, lineHeight: 20, marginTop: 4 },
  cardStats: { flexDirection: 'row', gap: 10, marginTop: spacing.lg },
  statPill: { flex: 1, borderRadius: 18, padding: 12, backgroundColor: 'rgba(4,10,8,0.42)', borderWidth: 1, borderColor: colors.border },
  statLabel: { color: colors.textSecondary, fontSize: 11, fontWeight: '800' },
  statValue: { color: colors.text, fontSize: 16, fontWeight: '900', marginTop: 4 },
  tapUrl: { color: colors.textSecondary, fontSize: 12, marginTop: 8 },
  actionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  listRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingVertical: 8 },
  listTitle: { color: colors.text, fontSize: 13, fontWeight: '900' },
  listSub: { color: colors.textSecondary, fontSize: 12, lineHeight: 17, marginTop: 2 },
  splitRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  smallCard: { flex: 1 },
  smallLabel: { color: colors.textSecondary, fontSize: 11, fontWeight: '800' },
  creditValue: { color: ux.emerald, fontSize: 28, fontWeight: '900', marginTop: 8 },
});
