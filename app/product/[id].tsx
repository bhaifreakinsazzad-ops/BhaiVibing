import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from '../constants/theme';
import { getListingById, listingStatusLabel } from '../lib/data-store';

export default function ProductDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = getListingById(id);

  if (!item) return null;
  const status = listingStatusLabel(item.status, item.active);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Product Details</Text>
        <TouchableOpacity><Ionicons name="share-outline" size={22} color={colors.text} /></TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: 60 }}>
        <View style={[styles.hero, { borderColor: item.color + '55' }]}>
          <View style={[styles.heroIcon, { backgroundColor: item.color + '22' }]}>
            <Ionicons name={item.icon as any} size={36} color={item.color} />
          </View>
          <View style={styles.category}><Text style={styles.categoryText}>{item.category}</Text></View>
          <View style={[styles.statusBadge, { backgroundColor: status.color + '22' }]}>
            <Text style={[styles.statusBadgeText, { color: status.color }]}>{status.label}</Text>
          </View>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.titleBn}>{item.titleBn}</Text>
          <Text style={[styles.price, { color: item.color }]}>৳{item.price.toLocaleString()}</Text>
        </View>

        <Text style={styles.sectionTitle}>Description</Text>
        <Text style={styles.desc}>{item.desc}</Text>

        <Text style={styles.sectionTitle}>What you get</Text>
        <View style={{ gap: 6, marginTop: 6 }}>
          {item.deliverables?.map((d: string, i: number) => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="checkmark-circle" size={16} color={item.color} />
              <Text style={styles.deliv}>{d}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.cta, { backgroundColor: item.color, opacity: status.key === 'active' ? 1 : 0.5 }]}
          onPress={() => status.key === 'active' && router.push({ pathname: '/payment', params: { amount: String(item.price), purpose: item.title } })}
          disabled={status.key !== 'active'}
        >
          <Ionicons name="cart" size={16} color="#04140C" />
          <Text style={styles.ctaText}>{status.key === 'active' ? `Buy Now — ৳${item.price.toLocaleString()}` : 'Listing unavailable'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.ghostBtn} onPress={() => router.push('/service-request')}>
          <Text style={styles.ghostText}>Request This (Custom)</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.ghostBtn} onPress={() => router.push('/support')}>
          <Text style={styles.ghostText}>Contact DhandaBuzz</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  hero: { backgroundColor: colors.card, padding: spacing.xl, borderRadius: radius.lg, borderWidth: 1, alignItems: 'center' },
  heroIcon: { width: 80, height: 80, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: spacing.md },
  category: { backgroundColor: colors.primary + '22', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  categoryText: { color: colors.primary, fontSize: 11, fontWeight: '800' },
  statusBadge: { marginTop: 10, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  statusBadgeText: { fontSize: 11, fontWeight: '800' },
  title: { color: colors.text, fontSize: 22, fontWeight: '900', textAlign: 'center', marginTop: 8 },
  titleBn: { color: colors.textSecondary, fontSize: 13, textAlign: 'center', marginTop: 2 },
  price: { fontSize: 28, fontWeight: '900', marginTop: 12 },
  sectionTitle: { color: colors.text, fontWeight: '800', fontSize: 15, marginTop: spacing.xl },
  desc: { color: colors.textSecondary, fontSize: 13, lineHeight: 20, marginTop: 6 },
  deliv: { color: colors.textSecondary, fontSize: 13 },
  cta: { marginTop: spacing.xl, paddingVertical: 14, borderRadius: radius.md, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  ctaText: { color: '#04140C', fontWeight: '800', fontSize: 14 },
  ghostBtn: { marginTop: 10, paddingVertical: 12, borderRadius: radius.md, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, alignItems: 'center' },
  ghostText: { color: colors.text, fontWeight: '700', fontSize: 13 },
});
