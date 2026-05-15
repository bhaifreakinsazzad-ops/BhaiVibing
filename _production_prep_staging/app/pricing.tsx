import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from './constants/theme';
import { plans, services } from './constants/data';

export default function Pricing() {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pricing</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: 60 }}>
        <Text style={styles.label}>Subscription Plans</Text>
        <Text style={styles.title}>সহজ BDT প্রাইসিং</Text>
        <Text style={styles.desc}>আপনার দরকার অনুযায়ী যেকোনো plan বেছে নিন। যেকোনো সময় cancel বা upgrade করতে পারবেন।</Text>

        <View style={{ gap: 14, marginTop: spacing.lg }}>
          {plans.map((p) => (
            <View key={p.name} style={[styles.planCard, p.recommended && { borderColor: colors.accent, borderWidth: 2 }]}>
              {p.recommended && (
                <View style={styles.bestBadge}><Text style={styles.bestBadgeText}>Recommended</Text></View>
              )}
              <Text style={styles.planName}>{p.name}</Text>
              <Text style={styles.planTagline}>{p.tagline}</Text>
              <View style={styles.planPriceRow}>
                <Text style={[styles.planPrice, { color: p.color }]}>৳{p.price.toLocaleString()}</Text>
                <Text style={styles.planSub}>/মাস</Text>
              </View>
              <View style={{ gap: 6, marginTop: 10 }}>
                {p.features.map((f, i) => (
                  <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons name="checkmark-circle" size={16} color={p.color} />
                    <Text style={styles.planFeat}>{f}</Text>
                  </View>
                ))}
              </View>
              <TouchableOpacity
                style={[styles.planBtn, { backgroundColor: p.color }]}
                onPress={() => router.push({ pathname: '/payment', params: { amount: String(p.price), purpose: `${p.name} Plan` } })}
              >
                <Text style={styles.planBtnText}>Buy Now</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <Text style={[styles.label, { marginTop: spacing.xxxl }]}>Service Packages</Text>
        <Text style={styles.title}>Custom service starting prices</Text>
        <View style={{ gap: 10, marginTop: spacing.lg }}>
          {services.map((s) => (
            <View key={s.id} style={styles.serviceCard}>
              <View style={[styles.serviceIcon, { backgroundColor: s.color + '22' }]}>
                <Ionicons name={s.icon as any} size={20} color={s.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.serviceTitle}>{s.title}</Text>
                <Text style={styles.serviceDesc} numberOfLines={2}>{s.desc}</Text>
                <Text style={[styles.servicePrice, { color: s.color }]}>{s.price} {s.priceLabel}</Text>
              </View>
              <TouchableOpacity onPress={() => router.push('/service-request')}>
                <Ionicons name="arrow-forward-circle" size={28} color={s.color} />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  label: { color: colors.textSecondary, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.4, marginBottom: 6 },
  title: { color: colors.text, fontSize: 22, fontWeight: '800' },
  desc: { color: colors.textSecondary, fontSize: 13, lineHeight: 19, marginTop: 6 },
  planCard: { backgroundColor: colors.card, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, position: 'relative' },
  bestBadge: { position: 'absolute', top: -10, right: 16, backgroundColor: colors.accent, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  bestBadgeText: { color: '#04140C', fontWeight: '800', fontSize: 11 },
  planName: { color: colors.text, fontSize: 20, fontWeight: '900' },
  planTagline: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  planPriceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4, marginTop: 10 },
  planPrice: { fontSize: 30, fontWeight: '900' },
  planSub: { color: colors.textMuted, fontSize: 13 },
  planFeat: { color: colors.textSecondary, fontSize: 13 },
  planBtn: { marginTop: spacing.md, paddingVertical: 12, borderRadius: radius.md, alignItems: 'center' },
  planBtnText: { color: '#04140C', fontWeight: '800', fontSize: 14 },
  serviceCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border },
  serviceIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  serviceTitle: { color: colors.text, fontWeight: '700', fontSize: 14 },
  serviceDesc: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  servicePrice: { fontSize: 13, fontWeight: '800', marginTop: 4 },
});
