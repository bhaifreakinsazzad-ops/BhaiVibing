import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, TouchableOpacity, Image, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { founder50Batches, smartCardDesigns } from './constants/smart-card';
import { paymentMethods } from './constants/data';
import { colors, spacing } from './constants/theme';
import { useAuth } from './lib/auth';
import { createFounderReservation, submitFounderReservationProof } from './lib/smart-card-store';
import {
  AnimatedGradientButton,
  AnimatedStatusBadge,
  LiquidGlassCard,
  PaymentMethodCard,
  PremiumInput,
  PremiumScreen,
  SectionTitle,
  SuccessPulse,
  ux,
} from './components/ui/core';

export default function SmartCardReserve() {
  const { user } = useAuth();
  const params = useLocalSearchParams<{ batch?: string }>();
  const defaultBatch = useMemo(() => {
    const batch = Array.isArray(params.batch) ? params.batch[0] : params.batch;
    return founder50Batches.find((item) => item.id === batch) || founder50Batches[0];
  }, [params.batch]);

  const [buyerName, setBuyerName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState('ecommerce');
  const [selectedBatch, setSelectedBatch] = useState(defaultBatch.id);
  const [selectedDesign, setSelectedDesign] = useState(smartCardDesigns[0].id);
  const [paymentMethodId, setPaymentMethodId] = useState(paymentMethods[0].id);
  const [transactionId, setTransactionId] = useState('');
  const [proof, setProof] = useState<{ uri: string; fileName?: string; mimeType?: string } | null>(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const batch = useMemo(() => founder50Batches.find((item) => item.id === selectedBatch) || founder50Batches[0], [selectedBatch]);
  const paymentMethod = paymentMethods.find((item) => item.id === paymentMethodId) || paymentMethods[0];

  const pickProof = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Payment proof upload er jonno photo library access lagbe.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.82,
    });
    if (!result.canceled && result.assets?.[0]) {
      const asset = result.assets[0];
      setProof({ uri: asset.uri, fileName: asset.fileName || 'payment-proof.jpg', mimeType: asset.mimeType || 'image/jpeg' });
    }
  };

  const submit = async () => {
    setError('');
    setSuccess('');
    if (!buyerName.trim() || !phone.trim() || !businessName.trim()) {
      setError('Buyer name, phone, business name পূরণ করুন');
      return;
    }
    if (!email.trim() && !user?.email) {
      setError('Login করুন অথবা email দিন');
      return;
    }
    if (!transactionId.trim()) {
      setError('Transaction ID দিন');
      return;
    }
    if (!proof) {
      setError('Payment screenshot upload করুন');
      return;
    }

    setLoading(true);
    try {
      const reservation = await createFounderReservation({
        buyerName: buyerName.trim(),
        phone: phone.trim(),
        email: (email || user?.email || '').trim() || null,
        businessName: businessName.trim(),
        businessType: businessType.trim(),
        selectedBatch: selectedBatch,
        selectedDesign: selectedDesign,
        notes: notes.trim(),
        paymentMethodId: paymentMethodId,
        reservationAmount: batch.reservationAmount,
      });

      await submitFounderReservationProof({
        reservationId: reservation.reservation.id,
        userId: user?.id || email.trim() || user?.email || 'guest',
        userEmail: (email || user?.email || '').trim() || null,
        amount: batch.reservationAmount,
        paymentMethodId: paymentMethod.id,
        paymentMethodName: paymentMethod.name,
        receiverNumber: paymentMethod.number,
        senderNumber: phone.trim(),
        transactionId: transactionId.trim(),
        screenshot: proof,
      });

      setSuccess('আপনার payment proof submit হয়েছে। আমাদের team verify করে dashboard status update করবে।');
      Alert.alert('Submitted', 'Founder 50 reservation request received.');
      router.push('/my-smart-card' as any);
    } catch (err: any) {
      setError(err?.message || 'Reservation submit করতে সমস্যা হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PremiumScreen>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <LiquidGlassCard glow style={styles.hero}>
            <AnimatedStatusBadge label="Founder 50 Reservation" color={ux.emerald} icon="card" />
            <Text style={styles.heroTitle}>Reserve your physical card for ৳999</Text>
            <Text style={styles.heroSub}>
              Submit proof once, then admin manually verifies and activates your founder card. Lifetime dashboard access plus founder-only benefits included.
            </Text>
          </LiquidGlassCard>

          <SectionTitle title="Pricing batch" subtitle="Public launch price changes by batch" />
          <View style={{ gap: 10 }}>
            {founder50Batches.map((item) => (
              <TouchableOpacity key={item.id} onPress={() => setSelectedBatch(item.id)}>
                <LiquidGlassCard glow={selectedBatch === item.id}>
                  <View style={styles.rowSpace}>
                    <View>
                      <Text style={styles.batchTitle}>{item.label}</Text>
                      <Text style={styles.batchSub}>{item.description}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={styles.batchPrice}>৳{item.price.toLocaleString()}</Text>
                      <Text style={styles.batchSub}>Reserve ৳{item.reservationAmount.toLocaleString()}</Text>
                    </View>
                  </View>
                </LiquidGlassCard>
              </TouchableOpacity>
            ))}
          </View>

          <SectionTitle title="Buyer details" subtitle="Founder card buyer information" />
          <LiquidGlassCard glow>
            <View style={{ gap: 10 }}>
              <PremiumInput value={buyerName} onChangeText={setBuyerName} placeholder="Buyer name" />
              <PremiumInput value={phone} onChangeText={setPhone} placeholder="Phone number" keyboardType="phone-pad" />
              <PremiumInput value={email} onChangeText={setEmail} placeholder="Email (optional if logged in)" autoCapitalize="none" keyboardType="email-address" />
              <PremiumInput value={businessName} onChangeText={setBusinessName} placeholder="Business name" />
              <PremiumInput value={businessType} onChangeText={setBusinessType} placeholder="Business type" />
              <PremiumInput value={notes} onChangeText={setNotes} placeholder="Notes for founder card team" multiline numberOfLines={3} style={{ minHeight: 84, textAlignVertical: 'top' }} />
            </View>
          </LiquidGlassCard>

          <SectionTitle title="Design variant" subtitle="Choose your Founder 50 card visual style" />
          <View style={styles.designGrid}>
            {smartCardDesigns.map((design) => (
              <TouchableOpacity key={design.id} onPress={() => setSelectedDesign(design.id)} style={[styles.designChip, selectedDesign === design.id && { borderColor: design.color, backgroundColor: design.color + '14' }]}>
                <Text style={styles.designText}>{design.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <SectionTitle title="Payment method" subtitle="Exact local numbers stay unchanged" />
          <View style={{ gap: 10 }}>
            {paymentMethods.map((method) => (
              <PaymentMethodCard
                key={method.id}
                name={method.name}
                number={method.number}
                logo={method.logo}
                color={method.color}
                selected={paymentMethodId === method.id}
                onPress={() => setPaymentMethodId(method.id)}
              />
            ))}
          </View>

          <SectionTitle title="Payment proof" subtitle="Screenshot + transaction ID are required for manual verification" />
          <LiquidGlassCard glow>
            <View style={{ gap: 10 }}>
              <TouchableOpacity style={styles.uploadBox} onPress={pickProof}>
                <Ionicons name="cloud-upload" size={20} color={ux.emerald} />
                <Text style={styles.uploadText}>{proof ? 'Screenshot selected' : 'Tap to upload screenshot'}</Text>
              </TouchableOpacity>
              {proof ? <Image source={{ uri: proof.uri }} style={styles.preview} /> : null}
              <PremiumInput value={transactionId} onChangeText={setTransactionId} placeholder="Transaction ID" autoCapitalize="characters" />
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Selected receiver</Text>
                <Text style={styles.summaryValue}>{paymentMethod.name} · {paymentMethod.number}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Reservation amount</Text>
                <Text style={styles.summaryValue}>৳{batch.reservationAmount.toLocaleString()}</Text>
              </View>
            </View>
          </LiquidGlassCard>

          {error ? (
            <LiquidGlassCard glow style={{ marginTop: spacing.md }}>
              <Text style={styles.errorText}>{error}</Text>
            </LiquidGlassCard>
          ) : null}
          {success ? (
            <LiquidGlassCard glow style={{ marginTop: spacing.md }}>
              <SuccessPulse label={success} />
            </LiquidGlassCard>
          ) : null}

          <View style={{ marginTop: spacing.lg, gap: 10 }}>
            <AnimatedGradientButton label={loading ? 'Submitting...' : 'Submit Reservation + Proof'} icon="card" onPress={submit} disabled={loading} />
            <AnimatedGradientButton label="View My Smart Card" icon="shield-checkmark" variant="secondary" onPress={() => router.push('/my-smart-card' as any)} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </PremiumScreen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.xl, paddingBottom: 40 },
  hero: { minHeight: 210 },
  heroTitle: { color: colors.text, fontSize: 28, fontWeight: '900', lineHeight: 34, marginTop: spacing.md },
  heroSub: { color: colors.textSecondary, fontSize: 13, lineHeight: 20, marginTop: spacing.sm },
  rowSpace: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 },
  batchTitle: { color: colors.text, fontSize: 15, fontWeight: '900' },
  batchSub: { color: colors.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 4 },
  batchPrice: { color: ux.emerald, fontSize: 15, fontWeight: '900' },
  designGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  designChip: { minWidth: '48%', flexGrow: 1, borderRadius: 18, paddingVertical: 12, paddingHorizontal: 14, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  designText: { color: colors.text, fontSize: 12, fontWeight: '800' },
  uploadBox: { borderRadius: 18, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, minHeight: 70, alignItems: 'center', justifyContent: 'center', gap: 6, padding: 14 },
  uploadText: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  preview: { width: '100%', height: 220, borderRadius: 18, marginTop: 8 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 4 },
  summaryLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  summaryValue: { color: colors.text, fontSize: 12, fontWeight: '800', flex: 1, textAlign: 'right' },
  errorText: { color: colors.red, fontWeight: '800', fontSize: 13, lineHeight: 18 },
});
