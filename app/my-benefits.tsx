import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from './constants/theme';
import { useAuth } from './lib/auth';
import { claimFounderBenefit, getMemberBenefitsForOwner, getBenefitRedemptionsForOwner } from './lib/smart-card-store';
import { AnimatedGradientButton, AnimatedStatusBadge, LiquidGlassCard, PremiumScreen, SectionTitle, ux } from './components/ui/core';

export default function MyBenefits() {
  const { user } = useAuth();
  const benefits = getMemberBenefitsForOwner(user || undefined);
  const redemptions = getBenefitRedemptionsForOwner(user || undefined);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const claim = async (benefitId: string, title: string) => {
    const benefit = benefits.find((item) => item.id === benefitId);
    if (!benefit) return;
    if (benefit.used_quantity >= benefit.limit_quantity) {
      Alert.alert('Limit reached', 'এই benefit already use হয়েছে।');
      return;
    }
    setLoadingId(benefitId);
    try {
      await claimFounderBenefit({
        userId: user?.id || null,
        userEmail: user?.email || null,
        benefitId,
        businessName: user?.name || 'Founder 50 Member',
        businessType: 'Founder 50',
        notes: `${title} claim from My Benefits page`,
      });
      Alert.alert('Claim submitted', 'Benefit claim created. Admin queue updated.');
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Claim করা যায়নি');
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <PremiumScreen>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <LiquidGlassCard glow style={styles.hero}>
            <AnimatedStatusBadge label="My Benefits" color={ux.emerald} icon="sparkles" />
            <Text style={styles.title}>Founder-only benefits</Text>
            <Text style={styles.sub}>Each benefit has an exact limit. When you claim, a service request is created with source = nfc_benefit.</Text>
          </LiquidGlassCard>

          <SectionTitle title="Available benefits" subtitle="Tap claim to create a service request" />
          <View style={{ gap: 10 }}>
            {benefits.map((benefit) => {
              const used = benefit.used_quantity >= benefit.limit_quantity;
              const redeemed = redemptions.find((redemption) => redemption.benefit_id === benefit.id);
              return (
                <LiquidGlassCard key={benefit.id} glow>
                  <View style={styles.row}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemTitle}>{benefit.title}</Text>
                      <Text style={styles.itemSub}>
                        Limit {benefit.limit_quantity} · Used {benefit.used_quantity} · {benefit.category}
                      </Text>
                      <Text style={styles.itemSub}>{benefit.description}</Text>
                    </View>
                    <AnimatedStatusBadge label={used ? 'Used' : benefit.status} color={used ? colors.yellow : ux.emerald} icon={used ? 'time' : 'checkmark-circle'} />
                  </View>
                  {redeemed ? <Text style={styles.claimText}>Latest claim status: {redeemed.status}</Text> : null}
                  <View style={styles.actionRow}>
                    <AnimatedGradientButton
                      label={loadingId === benefit.id ? 'Claiming...' : used ? 'Limit reached' : 'Claim Service'}
                      icon="briefcase"
                      disabled={used || loadingId === benefit.id}
                      onPress={() => claim(benefit.id, benefit.title)}
                      style={{ flex: 1 }}
                    />
                    <AnimatedGradientButton
                      label="Request Expert"
                      icon="people"
                      variant="secondary"
                      onPress={() => router.push('/smart-card-reserve' as any)}
                      style={{ flex: 1 }}
                    />
                  </View>
                </LiquidGlassCard>
              );
            })}
          </View>

          <SectionTitle title="Claim history" subtitle="Recent benefit redemptions" />
          <LiquidGlassCard glow style={{ marginBottom: 90 }}>
            <View style={{ gap: 10 }}>
              {redemptions.map((item) => (
                <View key={item.id} style={styles.historyRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{item.title}</Text>
                    <Text style={styles.itemSub}>Request ID: {item.service_request_id || '-'}</Text>
                  </View>
                  <AnimatedStatusBadge label={item.status} color={item.status === 'approved' ? ux.emerald : colors.yellow} icon="shield-checkmark" />
                </View>
              ))}
              {!redemptions.length ? <Text style={styles.itemSub}>No claim history yet.</Text> : null}
            </View>
          </LiquidGlassCard>
        </ScrollView>
      </SafeAreaView>
    </PremiumScreen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.xl, paddingBottom: 40 },
  hero: { minHeight: 170 },
  title: { color: colors.text, fontSize: 26, fontWeight: '900', marginTop: spacing.md },
  sub: { color: colors.textSecondary, fontSize: 13, lineHeight: 20, marginTop: 6 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  itemTitle: { color: colors.text, fontSize: 14, fontWeight: '900' },
  itemSub: { color: colors.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 4 },
  actionRow: { flexDirection: 'row', gap: 10, marginTop: spacing.md, flexWrap: 'wrap' },
  claimText: { color: ux.emerald, fontSize: 12, fontWeight: '700', marginTop: 8 },
  historyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingVertical: 6 },
});
