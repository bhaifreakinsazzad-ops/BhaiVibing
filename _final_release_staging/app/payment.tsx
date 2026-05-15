import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, Platform, ScrollView, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from './constants/theme';
import { paymentMethods } from './constants/data';
import AuthGuard from './components/AuthGuard';
import {
  AnimatedGradientButton,
  AnimatedStatusBadge,
  InteractiveTimeline,
  LiquidGlassCard,
  PaymentMethodCard,
  PremiumInput,
  PremiumScreen,
  SectionTitle,
  SuccessPulse,
  tapHaptic,
  ux,
} from './components/ui/core';
import { genId } from './lib/store';
import { useAuth } from './lib/auth';
import { submitPaymentProof } from './lib/data-store';

type SelectedImage = {
  uri: string;
  name: string;
  mimeType?: string;
};

function PaymentInner() {
  const params = useLocalSearchParams<{ amount?: string; purpose?: string; requestId?: string; orderId?: string }>();
  const initialAmount = (params?.amount as string) || '';
  const initialPurpose = (params?.purpose as string) || 'DhandaBuzz purchase';
  const { user } = useAuth();
  const [selected, setSelected] = useState('bkash');
  const [sender, setSender] = useState('');
  const [txnId, setTxnId] = useState('');
  const [amount, setAmount] = useState(initialAmount);
  const [screenshot, setScreenshot] = useState<SelectedImage | null>(null);
  const [submitted, setSubmitted] = useState<{ id: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const method = paymentMethods.find((p) => p.id === selected) || paymentMethods[0];

  const copyNumber = () => {
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(method.number).catch(() => {});
    }
    tapHaptic('success');
    Alert.alert('Number copied', `${method.name}: ${method.number}`);
  };

  const pickScreenshot = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'Screenshot upload korar jonno media library permission din.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      allowsEditing: false,
    });
    if (result.canceled || !result.assets?.[0]) return;
    const asset = result.assets[0];
    const name = asset.fileName || asset.uri.split('/').pop() || `screenshot-${Date.now()}.jpg`;
    setScreenshot({ uri: asset.uri, name, mimeType: asset.mimeType || 'image/jpeg' });
    setError('');
    tapHaptic('success');
  };

  const submit = async () => {
    const amountValue = Number(amount);
    if (!method || !sender || !txnId || !amount || Number.isNaN(amountValue) || amountValue <= 0 || !screenshot) {
      setError('Payment method, sender number, txn ID, amount, and screenshot sob lagbe.');
      tapHaptic('warning');
      return;
    }
    if (!/^01\d{9}$/.test(sender.replace(/\s+/g, ''))) {
      setError('Valid Bangladesh sender number din.');
      tapHaptic('warning');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const record = await submitPaymentProof({
        userId: user?.id || 'anon',
        paymentId: genId('PAY'),
        methodId: method.id,
        methodName: method.name,
        receiverNumber: method.number,
        senderNumber: sender,
        transactionId: txnId,
        amount: amountValue,
        purpose: initialPurpose,
        screenshot,
        requestId: params.requestId || null,
        orderId: params.orderId || null,
      });
      setSubmitted({ id: record.id });
      tapHaptic('success');
    } catch {
      setError('Payment proof submit kora jayni. Screenshot thik ache kina dekhe abar try korun.');
      tapHaptic('warning');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <PremiumScreen>
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
          <View style={{ flex: 1, justifyContent: 'center', padding: spacing.xl }}>
            <LiquidGlassCard glow style={{ alignItems: 'center' }}>
              <SuccessPulse label="Proof submitted" />
              <Text style={{ color: colors.text, fontSize: 25, fontWeight: '900', textAlign: 'center', marginTop: spacing.lg }}>
                Payment Verification চলছে
              </Text>
              <Text style={{ color: colors.textSecondary, textAlign: 'center', lineHeight: 21, marginTop: 10 }}>
                আপনার payment proof submit হয়েছে। আমাদের team verify করে dashboard status update করবে।
              </Text>
              <LiquidGlassCard style={{ marginTop: spacing.lg, width: '100%' }}>
                <Text style={{ color: colors.textMuted, fontSize: 11 }}>Reference</Text>
                <Text style={{ color: ux.emerald, fontWeight: '900', marginTop: 4 }}>{submitted.id}</Text>
              </LiquidGlassCard>
              <View style={{ marginTop: spacing.lg, width: '100%' }}>
                <InteractiveTimeline
                  activeIndex={1}
                  steps={[
                    { title: 'Payment Sent', sub: 'Manual local payment complete', icon: 'cash' },
                    { title: 'Proof Submitted', sub: 'verification_pending', icon: 'cloud-upload' },
                    { title: 'Admin Verification', sub: 'DhandaBuzz team verify korbe', icon: 'shield-checkmark' },
                    { title: 'Project Active', sub: 'Verify hole request active hobe', icon: 'rocket' },
                  ]}
                />
              </View>
              <AnimatedGradientButton label="View Payment History" icon="receipt" onPress={() => router.push('/payment-history')} style={{ marginTop: spacing.lg, width: '100%' }} />
              <AnimatedGradientButton label="Go Dashboard" icon="grid" variant="secondary" onPress={() => router.push('/(tabs)/dashboard')} style={{ marginTop: spacing.sm, width: '100%' }} />
            </LiquidGlassCard>
          </View>
        </SafeAreaView>
      </PremiumScreen>
    );
  }

  return (
    <PremiumScreen>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: 90 }} showsVerticalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <AnimatedGradientButton label="" icon="arrow-back" variant="secondary" onPress={() => router.back()} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontSize: 26, fontWeight: '900' }}>Local Payment</Text>
              <Text style={{ color: colors.textSecondary, marginTop: 4 }}>Manual payment proof, admin verification mandatory.</Text>
            </View>
          </View>

          <LiquidGlassCard glow style={{ marginTop: spacing.lg }}>
            <AnimatedStatusBadge label="No auto verification" color={ux.gold} icon="shield-checkmark" />
            <Text style={{ color: colors.text, fontSize: 22, fontWeight: '900', marginTop: spacing.sm }}>
              Send payment, then upload proof
            </Text>
            <Text style={{ color: colors.textSecondary, lineHeight: 20, marginTop: 6 }}>
              Payment verify hole order/request active hobe. Instant paid claim kora hobe na.
            </Text>
            <View style={{ marginTop: spacing.md }}>
              <InteractiveTimeline
                activeIndex={screenshot ? 1 : 0}
                steps={[
                  { title: 'Payment Sent', sub: 'Use selected local wallet', icon: 'cash' },
                  { title: 'Proof Submitted', sub: 'Screenshot + Txn ID', icon: 'image' },
                  { title: 'Admin Verification', sub: 'Team manually checks', icon: 'shield' },
                  { title: 'Active', sub: 'Project unlocks after verification', icon: 'checkmark-circle' },
                ]}
              />
            </View>
          </LiquidGlassCard>

          {initialPurpose ? (
            <LiquidGlassCard style={{ marginTop: spacing.md }}>
              <Text style={{ color: colors.textMuted, fontSize: 11 }}>Payment For</Text>
              <Text style={{ color: colors.text, fontWeight: '900', marginTop: 4 }}>{initialPurpose}</Text>
              {amount ? <Text style={{ color: ux.emerald, fontSize: 24, fontWeight: '900', marginTop: spacing.sm }}>৳{Number(amount || 0).toLocaleString()}</Text> : null}
            </LiquidGlassCard>
          ) : null}

          <SectionTitle title="Select Payment Method" subtitle="Tap card, copy number, send money manually." />
          <View style={{ gap: 10 }}>
            {paymentMethods.map((p) => (
              <PaymentMethodCard
                key={p.id}
                name={p.name}
                number={p.number}
                logo={p.logo}
                color={p.color}
                selected={selected === p.id}
                onPress={() => {
                  setSelected(p.id);
                  tapHaptic('light');
                }}
              />
            ))}
          </View>

          <LiquidGlassCard glow style={{ marginTop: spacing.lg }}>
            <Text style={{ color: colors.textMuted, fontSize: 11 }}>Send Money To</Text>
            <Text style={{ color: method.color, fontSize: 30, fontWeight: '900', marginTop: 4 }}>{method.number}</Text>
            <Text style={{ color: colors.textSecondary, marginTop: 4 }}>{method.name} - Personal account</Text>
            <AnimatedGradientButton label="Copy Number" icon="copy" onPress={copyNumber} style={{ marginTop: spacing.md }} />
          </LiquidGlassCard>

          <SectionTitle title="Proof Details" subtitle="সব তথ্য দিলে status হবে verification_pending." />
          <View style={{ gap: 10 }}>
            <PremiumInput value={sender} onChangeText={setSender} placeholder="Sender number (01XXXXXXXXX)" keyboardType="phone-pad" />
            <PremiumInput value={txnId} onChangeText={setTxnId} placeholder="Transaction ID from SMS" autoCapitalize="characters" />
            <PremiumInput value={amount} onChangeText={setAmount} placeholder="Amount (BDT)" keyboardType="numeric" />
          </View>

          <SectionTitle title="Payment Screenshot" subtitle="Screenshot preview animated hobe after upload." />
          <LiquidGlassCard glow>
            {screenshot ? (
              <View style={{ alignItems: 'center' }}>
                <Image source={{ uri: screenshot.uri }} style={{ width: 170, height: 170, borderRadius: 22, backgroundColor: colors.bgSecondary }} />
                <Text style={{ color: colors.text, fontWeight: '900', marginTop: spacing.sm }}>{screenshot.name}</Text>
                <SuccessPulse label="Screenshot attached" />
              </View>
            ) : (
              <View style={{ alignItems: 'center', gap: 8 }}>
                <Ionicons name="cloud-upload-outline" size={34} color={ux.emerald} />
                <Text style={{ color: colors.text, fontWeight: '900' }}>Tap to attach payment screenshot</Text>
                <Text style={{ color: colors.textMuted }}>Supabase payment-proofs bucket e upload hobe when configured.</Text>
              </View>
            )}
            <AnimatedGradientButton label={screenshot ? 'Change Screenshot' : 'Upload Screenshot'} icon="image" onPress={pickScreenshot} style={{ marginTop: spacing.lg }} />
          </LiquidGlassCard>

          {error ? <Text style={{ color: colors.red, fontWeight: '800', marginTop: spacing.md }}>{error}</Text> : null}
          <AnimatedGradientButton
            label={loading ? 'Submitting...' : 'Submit Payment Proof'}
            icon="shield-checkmark"
            onPress={submit}
            disabled={loading}
            style={{ marginTop: spacing.lg }}
          />
          {loading ? <ActivityIndicator color={ux.emerald} style={{ marginTop: spacing.md }} /> : null}
          <Text style={{ color: colors.textMuted, textAlign: 'center', marginTop: spacing.md, lineHeight: 17 }}>
            Verification automatic na. Admin verify/reject korbe, then request or order active hobe.
          </Text>
        </ScrollView>
      </SafeAreaView>
    </PremiumScreen>
  );
}

export default function Payment() {
  return <AuthGuard><PaymentInner /></AuthGuard>;
}
