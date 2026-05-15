import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from '../constants/theme';
import { demoRequests, requestStages } from '../constants/data';
import AuthGuard from '../components/AuthGuard';
import { getCollection } from '../lib/store';
import { useAuth } from '../lib/auth';
import { requestStatusLabel, paymentStatusLabel } from '../lib/data-store';

function RequestDetailsInner() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const live = getCollection<any>(`requests__${user?.id || 'anon'}`, []);
  const all = live.length > 0 ? live : demoRequests;
  const req: any = all.find((r) => r.id === id) || all[0];

  if (!req) return null;
  const status = requestStatusLabel(req.status || 'new');
  const payment = paymentStatusLabel(req.payment_status || req.payment || 'verification_pending');
  const progress = req.progress || Math.min(2, requestStages.length);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Request Details</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: 60 }}>
        <View style={styles.card}>
          <Text style={styles.title}>{req.title || req.desired_service}</Text>
          <Text style={styles.sub}>{req.business || req.business_name} · {req.industry || ''}</Text>
          <View style={styles.statusRow}>
            <View style={[styles.badge, { backgroundColor: status.color + '22' }]}>
              <Text style={[styles.badgeText, { color: status.color }]}>{req.statusLabel || status.label}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: payment.color + '22' }]}>
              <Text style={[styles.badgeText, { color: payment.color }]}>{req.paymentLabel || payment.label}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Progress</Text>
        <View style={styles.stagesRow}>
          {requestStages.map((s, i) => {
            const active = i < progress;
            return (
              <View key={i} style={styles.stageWrap}>
                <View style={[styles.dot, active && { backgroundColor: colors.primary, borderColor: colors.primary }]}>
                  {active && <Ionicons name="checkmark" size={10} color="#04140C" />}
                </View>
                {i < requestStages.length - 1 && (
                  <View style={[styles.line, active && { backgroundColor: colors.primary }]} />
                )}
              </View>
            );
          })}
        </View>
        <View style={styles.labelsRow}>
          {requestStages.map((s, i) => <Text key={i} style={styles.lbl}>{s}</Text>)}
        </View>

        <Text style={styles.sectionTitle}>Details</Text>
        <View style={styles.detailsCard}>
          <DetailRow label="Request ID" value={req.id} />
          <DetailRow label="Budget" value={req.budget || req.budget_range} />
          <DetailRow label="Deadline" value={req.deadline} />
          <DetailRow label="Problem" value={req.problem || req.current_problem || '-'} />
          <DetailRow label="Contact" value={req.contact || req.contact_info || '-'} />
          <DetailRow label="Date Created" value={(req.date || req.created_at || '').slice(0, 16).replace('T', ' ')} />
        </View>

        <TouchableOpacity style={styles.btn} onPress={() => router.push({ pathname: '/payment', params: { purpose: req.title || req.desired_service, requestId: req.id } })}>
          <Ionicons name="card" size={16} color="#04140C" />
          <Text style={styles.btnText}>Pay / Submit Payment Proof</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.btn, styles.btnGhost]} onPress={() => router.push('/support')}>
          <Ionicons name="headset" size={16} color={colors.text} />
          <Text style={[styles.btnText, { color: colors.text }]}>Contact Support</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.dRow}>
      <Text style={styles.dLabel}>{label}</Text>
      <Text style={styles.dValue}>{value}</Text>
    </View>
  );
}

export default function RequestDetails() {
  return <AuthGuard><RequestDetailsInner /></AuthGuard>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  card: { backgroundColor: colors.card, padding: spacing.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border },
  title: { color: colors.text, fontWeight: '900', fontSize: 18 },
  sub: { color: colors.textSecondary, fontSize: 13, marginTop: 4 },
  statusRow: { flexDirection: 'row', gap: 6, marginTop: 10, flexWrap: 'wrap' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  badgeText: { fontSize: 11, fontWeight: '800' },
  sectionTitle: { color: colors.text, fontWeight: '800', fontSize: 15, marginTop: spacing.xl, marginBottom: 8 },
  stagesRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  stageWrap: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.border, backgroundColor: colors.bg, justifyContent: 'center', alignItems: 'center' },
  line: { flex: 1, height: 2, backgroundColor: colors.border, marginHorizontal: 2 },
  labelsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  lbl: { color: colors.textMuted, fontSize: 9, flex: 1, textAlign: 'center' },
  detailsCard: { backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: spacing.md, gap: 8 },
  dRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  dLabel: { color: colors.textMuted, fontSize: 12, width: 110 },
  dValue: { color: colors.text, fontSize: 12, flex: 1, textAlign: 'right' },
  btn: { backgroundColor: colors.primary, paddingVertical: 12, borderRadius: radius.md, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: spacing.lg },
  btnText: { color: '#04140C', fontWeight: '800', fontSize: 13 },
  btnGhost: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, marginTop: 10 },
});
