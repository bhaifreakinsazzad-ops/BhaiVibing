import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from './constants/theme';
import { useAuth } from './lib/auth';
import { getSmartCardForOwner } from './lib/smart-card-store';
import { AnimatedGradientButton, AnimatedStatusBadge, EmptyStatePro, LiquidGlassCard, PremiumScreen, SectionTitle, ux } from './components/ui/core';

export default function CardSecurity() {
  const { user } = useAuth();
  const card = getSmartCardForOwner(user || undefined);

  return (
    <PremiumScreen>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <LiquidGlassCard glow style={styles.hero}>
            <AnimatedStatusBadge label="Card Security" color={ux.emerald} icon="shield-checkmark" />
            <Text style={styles.title}>Lost / replaced / support flow</Text>
            <Text style={styles.sub}>
              If a card is lost, deactivated, or replaced, the system shows a security notice and sends the case through support. No automatic card recovery.
            </Text>
          </LiquidGlassCard>

          {card ? (
            <LiquidGlassCard glow>
              <View style={styles.row}>
                <Ionicons name="card" size={22} color={ux.emerald} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle}>Current card: {card.public_serial}</Text>
                  <Text style={styles.itemSub}>Status: {card.status}</Text>
                </View>
              </View>
            </LiquidGlassCard>
          ) : (
            <EmptyStatePro
              title="No smart card linked"
              subtitle="Reserve Founder 50 first, then security and support details will show here."
              actionLabel="Reserve Founder 50"
              onAction={() => router.push('/smart-card-reserve' as any)}
              icon="shield"
            />
          )}

          <SectionTitle title="What to do" subtitle="Simple support-first instruction" />
          <LiquidGlassCard glow>
            <View style={{ gap: 10 }}>
              {[
                'Card lost? Immediately open support and report the card code or serial.',
                'Card deactivated? Wait for admin review or request a replacement.',
                'Replacement? The old card becomes inactive and a new serial is assigned by admin.',
                'Security logs are kept for admin review and audit.',
              ].map((item) => (
                <View key={item} style={styles.bulletRow}>
                  <View style={styles.dot} />
                  <Text style={styles.itemSub}>{item}</Text>
                </View>
              ))}
            </View>
          </LiquidGlassCard>

          <View style={{ marginTop: spacing.lg, gap: 10 }}>
            <AnimatedGradientButton label="Open Support" icon="headset" onPress={() => router.push('/support' as any)} />
            <AnimatedGradientButton label="Back to Smart Card" icon="card" variant="secondary" onPress={() => router.push('/smart-card' as any)} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </PremiumScreen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.xl, paddingBottom: 40 },
  hero: { minHeight: 170 },
  title: { color: colors.text, fontSize: 24, fontWeight: '900', marginTop: spacing.md },
  sub: { color: colors.textSecondary, fontSize: 13, lineHeight: 20, marginTop: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  itemTitle: { color: colors.text, fontSize: 14, fontWeight: '900' },
  itemSub: { color: colors.textSecondary, fontSize: 12, lineHeight: 18 },
  bulletRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: ux.emerald, marginTop: 6 },
});
