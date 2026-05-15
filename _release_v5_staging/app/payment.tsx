import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Platform,
  ActivityIndicator,
  Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from './constants/theme';
import { paymentMethods } from './constants/data';
import AuthGuard from './components/AuthGuard';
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
    Alert.alert('Copied', `${method.name} number copied: ${method.number}`);
  };

  const pickScreenshot = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'Screenshot upload করার জন্য media library permission দিন।');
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
    setScreenshot({
      uri: asset.uri,
      name,
      mimeType: asset.mimeType || 'image/jpeg',
    });
    setError('');
  };

  const submit = async () => {
    const amountValue = Number(amount);
    if (!method || !sender || !txnId || !amount || Number.isNaN(amountValue) || amountValue <= 0 || !screenshot) {
      setError('Method, sender number, txn ID, amount এবং screenshot সব লাগবে।');
      return;
    }

    if (!/^01\d{9}$/.test(sender.replace(/\s+/g, ''))) {
      setError('Valid Bangladesh sender number দিন।');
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
    } catch {
      setError('Payment proof submit করা যায়নি। Screenshot ঠিক আছে কিনা দেখে আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.successWrap}>
          <View style={styles.successIcon}><Ionicons name="checkmark" size={48} color="#04140C" /></View>
          <Text style={styles.successTitle}>Payment Proof Submitted</Text>
          <Text style={styles.successDesc}>আপনার payment proof submit হয়েছে। আমাদের team verify করে dashboard status update করবে।</Text>
          <View style={styles.refCard}>
            <Text style={styles.refLabel}>Reference</Text>
            <Text style={styles.refValue}>{submitted.id}</Text>
          </View>
          <View style={styles.statusInfo}>
            <Ionicons name="time" size={16} color={colors.yellow} />
            <Text style={styles.statusInfoText}>Payment Verification Pending</Text>
          </View>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => router.push('/(tabs)/dashboard')}>
            <Text style={styles.primaryBtnText}>Go to Dashboard</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.primaryBtn, { backgroundColor: colors.accent, marginTop: 10 }]} onPress={() => router.push('/payment-history')}>
            <Text style={styles.primaryBtnText}>View Payment History</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={24} color={colors.text} /></TouchableOpacity>
        <Text style={styles.headerTitle}>Local Payment</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: 60 }}>
        <View style={styles.instructionBox}>
          <Text style={styles.instructionTitle}>Payment Complete করুন</Text>
          <Text style={styles.instructionText}>
            নিচের যেকোনো payment method দিয়ে টাকা পাঠান। তারপর Transaction ID এবং screenshot submit করুন। Payment verify হলে আপনার order/request active হবে।
          </Text>
        </View>

        {initialPurpose && (
          <View style={styles.purposeBox}>
            <Ionicons name="cart" size={16} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.purposeLabel}>Payment For</Text>
              <Text style={styles.purposeValue}>{initialPurpose}</Text>
            </View>
          </View>
        )}

        <Text style={styles.sectionLabel}>Select Payment Method</Text>
        <View style={{ gap: 10, marginBottom: spacing.lg }}>
          {paymentMethods.map((p) => (
            <TouchableOpacity key={p.id} style={[styles.methodCard, selected === p.id && { borderColor: p.color, borderWidth: 2 }]} onPress={() => setSelected(p.id)}>
              <View style={[styles.methodLogo, { backgroundColor: p.color }]}><Text style={styles.methodLogoText}>{p.logo}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.methodName}>{p.name}</Text>
                <Text style={styles.methodNum}>{p.number} · {p.type}</Text>
              </View>
              {selected === p.id && <Ionicons name="checkmark-circle" size={22} color={p.color} />}
            </TouchableOpacity>
          ))}
        </View>

        <View style={[styles.selectedCard, { borderColor: method.color }]}>
          <Text style={styles.selectedLabel}>Send Money To</Text>
          <Text style={[styles.selectedNum, { color: method.color }]}>{method.number}</Text>
          <Text style={styles.accountType}>{method.name} · Account Type: Personal</Text>
          <TouchableOpacity style={[styles.copyNumBtn, { backgroundColor: method.color }]} onPress={copyNumber}>
            <Ionicons name="copy" size={14} color="#fff" />
            <Text style={styles.copyNumBtnText}>Copy Number</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Sender Number</Text>
        <TextInput style={styles.input} value={sender} onChangeText={setSender} placeholder="যে number থেকে পাঠিয়েছেন (01XXXXXXXXX)" placeholderTextColor={colors.textMuted} keyboardType="phone-pad" />

        <Text style={styles.label}>Transaction ID</Text>
        <TextInput style={styles.input} value={txnId} onChangeText={setTxnId} placeholder="bKash/Nagad SMS থেকে Txn ID" placeholderTextColor={colors.textMuted} autoCapitalize="characters" />

        <Text style={styles.label}>Amount (BDT)</Text>
        <TextInput style={styles.input} value={amount} onChangeText={setAmount} placeholder="500" placeholderTextColor={colors.textMuted} keyboardType="numeric" />

        <Text style={styles.label}>Upload Screenshot</Text>
        <TouchableOpacity style={styles.uploadBox} onPress={pickScreenshot}>
          {screenshot ? (
            <View style={styles.previewWrap}>
              <Image source={{ uri: screenshot.uri }} style={styles.previewImage} />
              <Text style={styles.previewName}>{screenshot.name}</Text>
              <Text style={styles.uploadSub}>Screenshot attached</Text>
            </View>
          ) : (
            <>
              <Ionicons name="cloud-upload-outline" size={24} color={colors.textSecondary} />
              <Text style={styles.uploadText}>Tap to attach payment screenshot</Text>
              <Text style={styles.uploadSub}>(payment-proofs Supabase bucket এ যাবে)</Text>
            </>
          )}
        </TouchableOpacity>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <TouchableOpacity style={[styles.submitBtn, loading && { opacity: 0.7 }]} onPress={submit} disabled={loading}>
          {loading ? <ActivityIndicator color="#04140C" /> : <Text style={styles.submitText}>Payment Proof Submit করুন</Text>}
        </TouchableOpacity>
        <Text style={styles.disclaimer}>
          Note: Verification automatic না। আমাদের team manually verify করে। সাধারণত 1-3 ঘন্টা সময় নেয়।
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function Payment() {
  return <AuthGuard><PaymentInner /></AuthGuard>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  instructionBox: { backgroundColor: colors.card, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.lg },
  instructionTitle: { color: colors.text, fontWeight: '800', fontSize: 15, marginBottom: 6 },
  instructionText: { color: colors.textSecondary, fontSize: 13, lineHeight: 19 },
  purposeBox: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.primary + '15', padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.primary + '55', marginBottom: spacing.lg },
  purposeLabel: { color: colors.textMuted, fontSize: 11 },
  purposeValue: { color: colors.text, fontWeight: '700', fontSize: 14, marginTop: 2 },
  sectionLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', marginBottom: 8, letterSpacing: 1 },
  methodCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border },
  methodLogo: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  methodLogoText: { color: '#fff', fontWeight: '900', fontSize: 18 },
  methodName: { color: colors.text, fontWeight: '700', fontSize: 14 },
  methodNum: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  selectedCard: { backgroundColor: colors.card, padding: spacing.md, borderRadius: radius.md, borderWidth: 2, marginBottom: spacing.lg, alignItems: 'center' },
  selectedLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
  selectedNum: { fontSize: 24, fontWeight: '900', marginTop: 6 },
  accountType: { color: colors.textMuted, fontSize: 11, marginTop: 4 },
  copyNumBtn: { marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  copyNumBtnText: { color: '#fff', fontWeight: '800', fontSize: 12 },
  label: { color: colors.textSecondary, fontSize: 12, marginBottom: 6, marginTop: 12, fontWeight: '600' },
  input: { backgroundColor: colors.card, color: colors.text, paddingHorizontal: 14, paddingVertical: 12, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, fontSize: 14 },
  uploadBox: { backgroundColor: colors.card, paddingVertical: 24, paddingHorizontal: 14, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, borderStyle: 'dashed', alignItems: 'center' },
  previewWrap: { alignItems: 'center', gap: 8 },
  previewImage: { width: 120, height: 120, borderRadius: 14, backgroundColor: colors.bgSecondary },
  previewName: { color: colors.text, fontWeight: '700', fontSize: 13, textAlign: 'center' },
  uploadText: { color: colors.text, fontWeight: '700', fontSize: 14, marginTop: 8, textAlign: 'center' },
  uploadSub: { color: colors.textMuted, fontSize: 11, marginTop: 4, textAlign: 'center' },
  submitBtn: { backgroundColor: colors.primary, paddingVertical: 14, borderRadius: radius.md, alignItems: 'center', marginTop: spacing.xl },
  submitText: { color: '#04140C', fontWeight: '800', fontSize: 15 },
  disclaimer: { color: colors.textMuted, fontSize: 11, textAlign: 'center', marginTop: 12, lineHeight: 16 },
  successWrap: { flex: 1, padding: spacing.xl, justifyContent: 'center', alignItems: 'center' },
  successIcon: { width: 100, height: 100, borderRadius: 50, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center', marginBottom: spacing.lg },
  successTitle: { color: colors.text, fontSize: 24, fontWeight: '900', textAlign: 'center' },
  successDesc: { color: colors.textSecondary, fontSize: 14, textAlign: 'center', marginTop: 10, lineHeight: 22 },
  refCard: { backgroundColor: colors.card, paddingVertical: spacing.md, paddingHorizontal: spacing.xl, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, marginTop: spacing.xl, alignItems: 'center' },
  refLabel: { color: colors.textMuted, fontSize: 11 },
  refValue: { color: colors.primary, fontSize: 16, fontWeight: '800', marginTop: 4 },
  statusInfo: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.md, backgroundColor: colors.yellow + '22', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  statusInfoText: { color: colors.yellow, fontSize: 12, fontWeight: '700' },
  primaryBtn: { backgroundColor: colors.primary, paddingVertical: 14, paddingHorizontal: 24, borderRadius: radius.md, marginTop: spacing.xl, width: '100%', alignItems: 'center' },
  primaryBtnText: { color: '#04140C', fontWeight: '800', fontSize: 15 },
  errorText: { color: colors.red, fontSize: 12, fontWeight: '700', marginTop: 10 },
});
