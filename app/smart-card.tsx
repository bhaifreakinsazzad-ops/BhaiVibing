import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { founder50Batches, founder50Benefits, smartCardPackages } from './constants/smart-card';
import { colors, spacing } from './constants/theme';
import { useAuth } from './lib/auth';
import { getFounder50Summary, getSmartCardForOwner } from './lib/smart-card-store';
import {
  AnimatedGradientButton,
  AnimatedStatusBadge,
  EmptyStatePro,
  LiquidGlassCard,
  PremiumScreen,
  SectionTitle,
  SwipeActionCard,
  ux,
} from './components/ui/core';

export default function SmartCardLanding() {
  const { user } = useAuth();
  const summary = useMemo(() => getFounder50Summary(), []);
  const myCard = getSmartCardForOwner(user || undefined);

  return (
    <PremiumScreen>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <LiquidGlassCard glow style={styles.hero}>
            <LinearGradient colors={['rgba(163,230,53,0.18)', 'rgba(20,184,166,0.08)', 'transparent']} style={StyleSheet.absoluteFill} />
            <AnimatedStatusBadge label="Founder 50 Smart Card" color={ux.emerald} icon="card" />
            <Text style={styles.heroTitle}>Physical card. Private dashboard. Founder-only benefits.</Text>
            <Text style={styles.heroSub}>
              Reserve a limited Founder 50 NFC/QR card, tap or scan it, open your private DhandaBuzz dashboard, claim benefits, request services, and submit payment proof in one flow.
            </Text>
            <View style={styles.heroActions}>
              <AnimatedGradientButton label="Reserve Founder 50" icon="card" onPress={() => router.push('/smart-card-reserve' as any)} />
              <AnimatedGradientButton label="How tap works" icon="phone-portrait" variant="secondary" onPress={() => router.push('/pass/0001' as any)} />
            </View>
            {myCard ? (
              <View style={styles.heroCardRow}>
                <Ionicons name="shield-checkmark" size={16} color={ux.emerald} />
                <Text style={styles.heroCardText}>
                  Your card is {myCard.status}. Serial {myCard.public_serial} · {myCard.design_label}
                </Text>
              </View>
            ) : null}
          </LiquidGlassCard>

          <SectionTitle title="Founder 50 overview" subtitle="Only 50 cards. Lifetime access + one-time founder benefits." />
          <View style={styles.metricRow}>
            {[
              { label: 'Total', value: summary.total, icon: 'pricetag' as const, color: ux.emerald },
              { label: 'Active', value: summary.active, icon: 'checkmark-circle' as const, color: colors.primaryLight },
              { label: 'Reserved', value: summary.reserved, icon: 'time' as const, color: colors.yellow },
              { label: 'Lost', value: summary.lost, icon: 'warning' as const, color: colors.red },
            ].map((item) => (
              <LiquidGlassCard key={item.label} glow style={styles.metricCard}>
                <View style={[styles.metricIcon, { backgroundColor: item.color + '20' }]}>
                  <Ionicons name={item.icon} size={18} color={item.color} />
                </View>
                <Text style={styles.metricValue}>{item.value}</Text>
                <Text style={styles.metricLabel}>{item.label}</Text>
              </LiquidGlassCard>
            ))}
          </View>

          <SectionTitle title="Founder pricing batches" subtitle="Reservation amount is ৳999. Batch price changes as cards sell." />
          <View style={{ gap: spacing.md }}>
            {founder50Batches.map((batch, index) => (
              <SwipeActionCard
                key={batch.id}
                title={`${index + 1}. ${batch.label}`}
                subtitle={`${batch.description} · ${batch.badge}`}
                icon="diamond"
                color={batch.color}
                rightLabel={`৳${batch.price.toLocaleString()}`}
                onPress={() => router.push({ pathname: '/smart-card-reserve', params: { batch: batch.id } } as any)}
              />
            ))}
          </View>

          <SectionTitle title="Founder benefits" subtitle="Exact limits are visible before you reserve." />
          <LiquidGlassCard glow>
            <View style={{ gap: 10 }}>
              {founder50Benefits.map((benefit) => (
                <View key={benefit.id} style={styles.benefitRow}>
                  <View style={[styles.benefitDot, { backgroundColor: ux.emerald }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.benefitTitle}>{benefit.title}</Text>
                    <Text style={styles.benefitSub}>
                      Limit {benefit.limitQuantity} · {benefit.description}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </LiquidGlassCard>

          <SectionTitle title="How it works" subtitle="Bangladesh-first flow from reserve to private access." />
          <LiquidGlassCard glow>
            <View style={{ gap: 8 }}>
              {[
                'Reserve Founder 50 card for ৳999',
                'Submit payment proof and transaction ID',
                'Admin verifies manually',
                'Card gets activated and serial ID assigned',
                'Tap/scan the card to open /pass/[card_id]',
                'Claim benefits or request AI Agent Blueprint',
              ].map((step, index) => (
                <View key={step} style={styles.stepRow}>
                  <Text style={styles.stepIndex}>{index + 1}</Text>
                  <Text style={styles.stepText}>{step}</Text>
                </View>
              ))}
            </View>
          </LiquidGlassCard>

          <SectionTitle title="What you get" subtitle="Lifetime dashboard access + founder-only priority." />
          <View style={{ gap: spacing.md }}>
            {smartCardPackages
              .filter((pkg) => pkg.visible)
              .map((pkg) => (
                <LiquidGlassCard key={pkg.id} glow style={styles.packageCard}>
                  <AnimatedStatusBadge label={pkg.badge} color={ux.emerald} icon="sparkles" />
                  <Text style={styles.packageTitle}>{pkg.title}</Text>
                  <Text style={styles.packageSub}>{pkg.publicDescription}</Text>
                  <Text style={styles.packagePrice}>{pkg.placeholderPrice}</Text>
                </LiquidGlassCard>
              ))}
          </View>

          <SectionTitle title="FAQ" subtitle="Clear answers for first-time buyers." />
          <LiquidGlassCard glow style={{ marginBottom: 90 }}>
            <Text style={styles.faqQ}>Is this a lifetime services card?</Text>
            <Text style={styles.faqA}>No. It gives lifetime dashboard access plus one-time founder benefits, founder-only discounts, and priority support.</Text>
            <Text style={styles.faqQ}>Is payment automatic?</Text>
            <Text style={styles.faqA}>No. You submit proof, then the DhandaBuzz team verifies it manually.</Text>
            <Text style={styles.faqQ}>What if I already own a card?</Text>
            <Text style={styles.faqA}>Open My Smart Card to view status, benefits, and tap URL. Unknown cards can still be checked through /pass/[card_id].</Text>
          </LiquidGlassCard>

          {!user ? (
            <EmptyStatePro
              title="Want founder access?"
              subtitle="Login or create an account first, then reserve your card and submit proof."
              actionLabel="Login / Signup"
              onAction={() => router.push('/login' as any)}
              icon="shield-checkmark"
            />
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </PremiumScreen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.xl, paddingBottom: 36 },
  hero: { minHeight: 280 },
  heroTitle: { color: colors.text, fontSize: 30, fontWeight: '900', lineHeight: 36, marginTop: spacing.md },
  heroSub: { color: colors.textSecondary, fontSize: 13, lineHeight: 20, marginTop: spacing.sm },
  heroActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: spacing.lg },
  heroCardRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: spacing.lg, paddingTop: spacing.sm },
  heroCardText: { color: colors.textSecondary, fontSize: 12, flex: 1 },
  metricRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  metricCard: { width: '48%' },
  metricIcon: { width: 36, height: 36, borderRadius: 13, justifyContent: 'center', alignItems: 'center' },
  metricValue: { color: colors.text, fontSize: 26, fontWeight: '900', marginTop: 10 },
  metricLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '800' },
  benefitRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 5 },
  benefitDot: { width: 9, height: 9, borderRadius: 5, marginTop: 6 },
  benefitTitle: { color: colors.text, fontSize: 13, fontWeight: '900' },
  benefitSub: { color: colors.textSecondary, fontSize: 12, lineHeight: 17, marginTop: 2 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 },
  stepIndex: { width: 24, height: 24, borderRadius: 12, backgroundColor: ux.emerald + '22', color: ux.emerald, textAlign: 'center', textAlignVertical: 'center', fontWeight: '900' },
  stepText: { flex: 1, color: colors.textSecondary, fontSize: 12, lineHeight: 18 },
  packageCard: { marginBottom: 0 },
  packageTitle: { color: colors.text, fontSize: 18, fontWeight: '900', marginTop: 10 },
  packageSub: { color: colors.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 4 },
  packagePrice: { color: ux.emerald, fontWeight: '900', fontSize: 13, marginTop: 8 },
  faqQ: { color: colors.text, fontWeight: '900', fontSize: 13, marginTop: 10 },
  faqA: { color: colors.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 4 },
});
