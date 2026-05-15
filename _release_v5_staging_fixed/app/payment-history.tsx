import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from './constants/theme';
import AuthGuard from './components/AuthGuard';
import { getUserPayments, paymentStatusLabel } from './lib/data-store';
import { useAuth } from './lib/auth';

function PaymentHistoryInner() {
  const { user } = useAuth();
  const all = getUserPayments(user?.id || 'anon');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment History</Text>
        <TouchableOpacity onPress={() => router.push('/payment')}>
          <Ionicons name="add-circle" size={26} color={colors.primary} />
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={{ padding: spacing.xl, gap: 12 }}>
        {all.length === 0 && (
          <Text style={styles.empty}>এখনো কোনো payment নেই।</Text>
        )}
        {all.map((p: any, i: number) => {
          const meta = paymentStatusLabel(p.status || p.payment_status);
          return (
            <View key={p.id || i} style={styles.card}>
              <View style={styles.row}>
                <View style={[styles.logo, { backgroundColor: p.methodColor || colors.primary }]}>
                  <Text style={styles.logoText}>{(p.payment_method || p.method || 'P').slice(0, 2)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{p.purpose || 'DhandaBuzz Payment'}</Text>
                  <Text style={styles.sub}>{p.payment_method || p.method} · Txn: {p.transaction_id || p.txnId}</Text>
                  <Text style={styles.meta}>Sender: {p.sender_number || p.sender} → {p.receiver_number || p.receiver}</Text>
                  {p.admin_note ? <Text style={styles.note}>Admin note: {p.admin_note}</Text> : null}
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.amount}>৳{(p.amount || 0).toLocaleString()}</Text>
                  <View style={[styles.badge, { backgroundColor: meta.color + '22' }]}>
                    <Text style={[styles.badgeText, { color: meta.color }]}>{meta.label}</Text>
                  </View>
                </View>
              </View>
              <View style={styles.footer}>
                <Text style={styles.foot}>{(p.created_at || p.date || '').slice(0, 16).replace('T', ' ')}</Text>
                <Text style={styles.foot}>ID: {p.id}</Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

export default function PaymentHistory() {
  return <AuthGuard><PaymentHistoryInner /></AuthGuard>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  empty: { color: colors.textMuted, textAlign: 'center', marginTop: 40 },
  card: { backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.border },
  row: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  logo: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  logoText: { color: '#fff', fontWeight: '900', fontSize: 13 },
  title: { color: colors.text, fontWeight: '800', fontSize: 14 },
  sub: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  meta: { color: colors.textMuted, fontSize: 11, marginTop: 4 },
  note: { color: colors.textSecondary, fontSize: 10, marginTop: 4 },
  amount: { color: colors.text, fontWeight: '900', fontSize: 16 },
  badge: { marginTop: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeText: { fontSize: 10, fontWeight: '800' },
  footer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border },
  foot: { color: colors.textMuted, fontSize: 10 },
});
