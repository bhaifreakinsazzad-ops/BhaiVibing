import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from '../constants/theme';
import { useAuth } from '../lib/auth';
import { getSmartCardByIdentifier, getSmartCardForOwner, getCardStatusLabel } from '../lib/smart-card-store';
import { AnimatedGradientButton, AnimatedStatusBadge, EmptyStatePro, LiquidGlassCard, PremiumScreen, SuccessPulse, ux } from '../components/ui/core';

export default function SmartPass() {
  const params = useLocalSearchParams<{ card_id?: string }>();
  const { user } = useAuth();
  const cardId = useMemo(() => {
    const raw = Array.isArray(params.card_id) ? params.card_id[0] : params.card_id;
    return raw || '';
  }, [params.card_id]);
  const card = getSmartCardByIdentifier(cardId);
  const myCard = getSmartCardForOwner(user || undefined);
  const [mode, setMode] = useState<'loading' | 'invalid' | 'pending' | 'security' | 'restricted' | 'assigned'>('loading');

  useEffect(() => {
    if (!card) {
      setMode('invalid');
      return;
    }
    const status = String(card.status || '').toLowerCase();
    const owned = Boolean(myCard && (myCard.id === card.id || myCard.public_serial === card.public_serial || myCard.card_code === card.card_code));
    if (status === 'active' && owned) {
      router.replace('/my-smart-card' as any);
      return;
    }
    if (status === 'active' && !user) {
      router.replace(`/login?redirect=${encodeURIComponent(`/pass/${cardId}`)}` as any);
      return;
    }
    if (status === 'active') {
      setMode('restricted');
      return;
    }
    if (status === 'reserved' || status === 'pending_payment' || status === 'verification_pending') {
      setMode('pending');
      return;
    }
    if (status === 'lost' || status === 'deactivated' || status === 'replaced') {
      setMode('security');
      return;
    }
    setMode('invalid');
  }, [card, cardId, myCard, user]);

  if (mode === 'loading') {
    return (
      <PremiumScreen>
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
          <ScrollView contentContainerStyle={styles.content}>
            <LiquidGlassCard glow>
              <Text style={styles.title}>Checking card access...</Text>
            </LiquidGlassCard>
          </ScrollView>
        </SafeAreaView>
      </PremiumScreen>
    );
  }

  if (mode === 'invalid') {
    return (
      <PremiumScreen>
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
          <ScrollView contentContainerStyle={styles.content}>
            <EmptyStatePro
              title="Invalid card"
              subtitle="এই card serial এখন পাওয়া যায়নি. Support team এর সাথে যোগাযোগ করুন."
              actionLabel="Open Support"
              onAction={() => router.push('/support' as any)}
              icon="alert-circle"
            />
          </ScrollView>
        </SafeAreaView>
      </PremiumScreen>
    );
  }

  if (mode === 'security') {
    return (
      <PremiumScreen>
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
          <ScrollView contentContainerStyle={styles.content}>
            <LiquidGlassCard glow>
              <AnimatedStatusBadge label="Security notice" color={colors.red} icon="shield" />
              <Text style={styles.title}>This card is {getCardStatusLabel(card?.status).label}</Text>
              <Text style={styles.sub}>
                Lost, deactivated, or replaced cards cannot open the private dashboard. Please contact support for replacement or manual review.
              </Text>
              <View style={{ marginTop: spacing.lg }}>
                <AnimatedGradientButton label="Open Support" icon="headset" onPress={() => router.push('/card-security' as any)} />
              </View>
            </LiquidGlassCard>
          </ScrollView>
        </SafeAreaView>
      </PremiumScreen>
    );
  }

  if (mode === 'pending') {
    return (
      <PremiumScreen>
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
          <ScrollView contentContainerStyle={styles.content}>
            <LiquidGlassCard glow>
              <AnimatedStatusBadge label="Reservation pending" color={colors.yellow} icon="time" />
              <Text style={styles.title}>Reservation received</Text>
              <Text style={styles.sub}>
                Your Founder 50 card is waiting for payment verification. After admin verifies the proof, the card can be activated.
              </Text>
              <View style={styles.flowBox}>
                <Text style={styles.flowText}>Reserve → Payment Proof → Admin Verification → Card Activation</Text>
              </View>
              <View style={{ marginTop: spacing.lg, gap: 10 }}>
                <AnimatedGradientButton label="Submit / Review Reservation" icon="card" onPress={() => router.push('/smart-card-reserve' as any)} />
                <AnimatedGradientButton label="Support" icon="headset" variant="secondary" onPress={() => router.push('/support' as any)} />
              </View>
            </LiquidGlassCard>
          </ScrollView>
        </SafeAreaView>
      </PremiumScreen>
    );
  }

  if (mode === 'restricted') {
    return (
      <PremiumScreen>
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
          <ScrollView contentContainerStyle={styles.content}>
            <LiquidGlassCard glow>
              <AnimatedStatusBadge label="Private access" color={ux.emerald} icon="lock-closed" />
              <Text style={styles.title}>This card is active but private</Text>
              <Text style={styles.sub}>
                Please login with the assigned founder account to open the dashboard, or contact support if this is your card.
              </Text>
              <View style={{ marginTop: spacing.lg, gap: 10 }}>
                <AnimatedGradientButton label="Login" icon="log-in" onPress={() => router.push(`/login?redirect=${encodeURIComponent(`/pass/${cardId}`)}` as any)} />
                <AnimatedGradientButton label="Signup" icon="person-add" variant="secondary" onPress={() => router.push(`/signup?redirect=${encodeURIComponent(`/pass/${cardId}`)}` as any)} />
              </View>
            </LiquidGlassCard>
          </ScrollView>
        </SafeAreaView>
      </PremiumScreen>
    );
  }

  return (
    <PremiumScreen>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView contentContainerStyle={styles.content}>
          <LiquidGlassCard glow>
            <AnimatedStatusBadge label="Card active" color={ux.emerald} icon="shield-checkmark" />
            <Text style={styles.title}>Loading private dashboard...</Text>
            <Text style={styles.sub}>Founder dashboard is opening. If it does not move automatically, tap below.</Text>
            <SuccessPulse label={`Card ${card?.public_serial || ''} is active`} />
            <View style={{ marginTop: spacing.lg, gap: 10 }}>
              <AnimatedGradientButton label="Open My Smart Card" icon="card" onPress={() => router.replace('/my-smart-card' as any)} />
              <AnimatedGradientButton label="My Benefits" icon="sparkles" variant="secondary" onPress={() => router.replace('/my-benefits' as any)} />
            </View>
          </LiquidGlassCard>
        </ScrollView>
      </SafeAreaView>
    </PremiumScreen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.xl, flexGrow: 1, justifyContent: 'center' },
  title: { color: colors.text, fontSize: 26, fontWeight: '900', marginTop: spacing.md },
  sub: { color: colors.textSecondary, fontSize: 13, lineHeight: 20, marginTop: 6 },
  flowBox: { marginTop: spacing.lg, padding: 12, borderRadius: 16, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  flowText: { color: colors.textSecondary, fontSize: 12, lineHeight: 18, fontWeight: '700' },
});
