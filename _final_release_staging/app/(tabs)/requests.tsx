import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from '../constants/theme';
import { demoRequests, requestStages } from '../constants/data';
import { useAuth } from '../lib/auth';
import { getUserRequests, requestStatusLabel, paymentStatusLabel } from '../lib/data-store';

const filters = ['All', 'Active', 'Pending', 'Delivered'];

export default function Requests() {
  const { user } = useAuth();
  const [filter, setFilter] = useState('All');
  const [_, setRefresh] = useState(0);

  // Refresh on focus
  useFocusEffect(
    React.useCallback(() => {
      setRefresh((n) => n + 1);
    }, [])
  );

  const live = getUserRequests(user?.id || 'anon');
  const liveAdapted = live.map((r) => {
    const sm = requestStatusLabel(r.status);
    return {
      ...r,
      status: r.status,
      title: r.desired_service || r.title,
      business: r.business_name || r.business,
      budget: r.budget_range || r.budget,
      statusLabel: sm.label,
      statusColor: sm.color,
      paymentLabel: paymentStatusLabel(r.payment_status || r.payment).label,
      paymentColor: paymentStatusLabel(r.payment_status || r.payment).color,
      date: (r.created_at || '').slice(0, 10),
      progress: 1,
    };
  });
  const all = liveAdapted.length > 0 ? liveAdapted : demoRequests;
  const filtered = all.filter((r) => {
    if (filter === 'All') return true;
    if (filter === 'Active') return ['in_progress', 'paid_active', 'qualified', 'contacted', 'new'].includes(r.status);
    if (filter === 'Pending') return ['awaiting_payment', 'payment_verification_pending'].includes(r.status);
    if (filter === 'Delivered') return r.status === 'delivered';
    return true;
  });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Requests</Text>
        <TouchableOpacity style={styles.newBtn} onPress={() => router.push('/service-request')}>
          <Ionicons name="add" size={16} color="#04140C" />
          <Text style={styles.newBtnText}>New</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterBar} contentContainerStyle={{ paddingHorizontal: spacing.xl }}>
        {filters.map((f) => (
          <TouchableOpacity key={f} style={[styles.filterChip, filter === f && styles.filterChipActive]} onPress={() => setFilter(f)}>
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={{ padding: spacing.xl, gap: 14 }} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 && (
          <Text style={styles.empty}>কোনো request নেই।</Text>
        )}
        {filtered.map((r: any) => (
          <TouchableOpacity key={r.id} style={styles.card} onPress={() => router.push(`/request/${r.id}`)}>
            <View style={styles.cardHead}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{r.title}</Text>
                <Text style={styles.cardBiz}>{r.business} · {r.budget}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: r.statusColor + '22' }]}>
                <Text style={[styles.statusText, { color: r.statusColor }]}>{r.statusLabel}</Text>
              </View>
            </View>
            <View style={styles.stagesRow}>
              {requestStages.map((s, i) => {
                const active = i < (r.progress || 1);
                return (
                  <View key={i} style={styles.stageWrap}>
                    <View style={[styles.stageDot, active && { backgroundColor: colors.primary, borderColor: colors.primary }]}>
                      {active && <Ionicons name="checkmark" size={10} color="#04140C" />}
                    </View>
                    {i < requestStages.length - 1 && (
                      <View style={[styles.stageLine, active && { backgroundColor: colors.primary }]} />
                    )}
                  </View>
                );
              })}
            </View>
            <View style={styles.stageLabels}>
              {requestStages.map((s, i) => <Text key={i} style={styles.stageLabel} numberOfLines={2}>{s}</Text>)}
            </View>
            <View style={styles.cardFooter}>
              <View>
                <Text style={styles.cardMetaLabel}>Request ID</Text>
                <Text style={styles.cardMetaValue}>{r.id}</Text>
              </View>
              <View style={[styles.payBadge, { backgroundColor: r.paymentColor + '22' }]}>
                <Ionicons name="card" size={11} color={r.paymentColor} />
                <Text style={[styles.payBadgeText, { color: r.paymentColor }]}>{r.paymentLabel}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
  headerTitle: { color: colors.text, fontSize: 22, fontWeight: '800' },
  newBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.primary, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  newBtnText: { color: '#04140C', fontWeight: '800', fontSize: 13 },
  empty: { color: colors.textMuted, textAlign: 'center', marginTop: 40 },
  filterBar: { maxHeight: 50 },
  filterChip: { backgroundColor: colors.card, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginRight: 8, borderWidth: 1, borderColor: colors.border, height: 36 },
  filterChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
  filterTextActive: { color: '#04140C' },
  card: { backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.border },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginBottom: 12 },
  cardTitle: { color: colors.text, fontWeight: '800', fontSize: 15 },
  cardBiz: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, alignSelf: 'flex-start' },
  statusText: { fontSize: 11, fontWeight: '700' },
  stagesRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  stageWrap: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  stageDot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.border, backgroundColor: colors.bg, justifyContent: 'center', alignItems: 'center' },
  stageLine: { flex: 1, height: 2, backgroundColor: colors.border, marginHorizontal: 2 },
  stageLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6, marginBottom: 12 },
  stageLabel: { color: colors.textMuted, fontSize: 9, flex: 1, textAlign: 'center' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.border },
  cardMetaLabel: { color: colors.textMuted, fontSize: 10 },
  cardMetaValue: { color: colors.text, fontSize: 12, fontWeight: '700', marginTop: 2 },
  payBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  payBadgeText: { fontSize: 11, fontWeight: '700' },
});
