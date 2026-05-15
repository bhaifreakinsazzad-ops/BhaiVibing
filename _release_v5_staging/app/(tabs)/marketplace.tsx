import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from '../constants/theme';
import { marketplaceCategories, plans } from '../constants/data';
import { getActiveMarketplaceListings, listingStatusLabel } from '../lib/data-store';

export default function Marketplace() {
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const items = getActiveMarketplaceListings();

  const filtered = items.filter(
    (m) =>
      (cat === 'All' || m.category === cat) &&
      (q === '' || m.title.toLowerCase().includes(q.toLowerCase()) || m.titleBn.includes(q))
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Marketplace</Text>
        <TouchableOpacity onPress={() => router.push('/pricing')} style={styles.priceBtn}>
          <Ionicons name="pricetags" size={14} color={colors.primary} />
          <Text style={styles.priceBtnText}>Pricing</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.searchWrap}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            style={styles.search}
            placeholder="প্রোডাক্ট খুঁজুন..."
            placeholderTextColor={colors.textMuted}
            value={q}
            onChangeText={setQ}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catBar} contentContainerStyle={{ paddingHorizontal: spacing.xl }}>
          {marketplaceCategories.map((c) => (
            <TouchableOpacity
              key={c}
              style={[styles.catChip, cat === c && styles.catChipActive]}
              onPress={() => setCat(c)}
            >
              <Text style={[styles.catText, cat === c && styles.catTextActive]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Popular Products</Text>
          <Text style={styles.viewAll}>{filtered.length} items</Text>
        </View>

        <View style={{ paddingHorizontal: spacing.xl, gap: 12 }}>
          {filtered.map((m) => (
            <TouchableOpacity key={m.id} style={styles.card} onPress={() => router.push(`/product/${m.id}`)}>
              <View style={[styles.cardIcon, { backgroundColor: m.color + '22' }]}>
                <Ionicons name={m.icon as any} size={26} color={m.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{m.title}</Text>
                <Text style={styles.cardSub} numberOfLines={2}>{m.titleBn}</Text>
                <View style={[styles.listingBadge, { backgroundColor: listingStatusLabel(m.status, m.active).color + '22' }]}>
                  <Text style={[styles.listingBadgeText, { color: listingStatusLabel(m.status, m.active).color }]}>
                    {listingStatusLabel(m.status, m.active).label}
                  </Text>
                </View>
                <View style={styles.priceRow}>
                  <Text style={[styles.price, { color: m.color }]}>৳{m.price.toLocaleString()}</Text>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    <TouchableOpacity
                      style={[styles.buyBtn, { backgroundColor: m.color }]}
                      onPress={() => router.push({ pathname: '/payment', params: { amount: String(m.price), purpose: m.title } })}
                    >
                      <Text style={styles.buyText}>Buy Now</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.reqBtn} onPress={() => router.push('/service-request')}>
                      <Text style={styles.reqText}>Request</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Plans & Packages</Text>
          <TouchableOpacity onPress={() => router.push('/pricing')}>
            <Text style={styles.viewAll}>See all</Text>
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.xl, gap: 12, paddingBottom: 20 }}>
          {plans.map((p) => (
            <View
              key={p.name}
              style={[styles.planCard, p.recommended && { borderColor: colors.accent, borderWidth: 2 }]}
            >
              {p.recommended && (
                <View style={styles.bestBadge}>
                  <Text style={styles.bestBadgeText}>Best</Text>
                </View>
              )}
              <Text style={styles.planName}>{p.name}</Text>
              <View style={styles.planPriceRow}>
                <Text style={[styles.planPrice, { color: p.color }]}>৳{p.price.toLocaleString()}</Text>
                <Text style={styles.planSub}>/মাস</Text>
              </View>
              <View style={{ gap: 6, marginTop: 8 }}>
                {p.features.slice(0, 4).map((f, i) => (
                  <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons name="checkmark-circle" size={14} color={p.color} />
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
        </ScrollView>

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
  headerTitle: { color: colors.text, fontSize: 22, fontWeight: '800' },
  priceBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: colors.primary + '22', borderRadius: 8 },
  priceBtnText: { color: colors.primary, fontSize: 12, fontWeight: '800' },
  searchWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginHorizontal: spacing.xl, paddingHorizontal: 12, paddingVertical: 8,
    backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
  },
  search: { color: colors.text, flex: 1, fontSize: 14, paddingVertical: 4 },
  catBar: { paddingVertical: 12 },
  catChip: { paddingHorizontal: 14, paddingVertical: 8, backgroundColor: colors.card, borderRadius: 18, marginRight: 8, borderWidth: 1, borderColor: colors.border, height: 36 },
  catChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  catText: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  catTextActive: { color: '#04140C' },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.xl, marginTop: spacing.lg, marginBottom: spacing.md },
  sectionTitle: { color: colors.text, fontSize: 17, fontWeight: '800' },
  viewAll: { color: colors.primary, fontSize: 12, fontWeight: '700' },
  card: { flexDirection: 'row', gap: 12, backgroundColor: colors.card, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border },
  cardIcon: { width: 56, height: 56, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  cardTitle: { color: colors.text, fontWeight: '800', fontSize: 14 },
  cardSub: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  listingBadge: { alignSelf: 'flex-start', marginTop: 6, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  listingBadgeText: { fontSize: 10, fontWeight: '800' },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, flexWrap: 'wrap', gap: 6 },
  price: { fontSize: 15, fontWeight: '900' },
  buyBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  buyText: { color: '#04140C', fontWeight: '800', fontSize: 11 },
  reqBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  reqText: { color: colors.text, fontWeight: '700', fontSize: 11 },
  planCard: { width: 260, backgroundColor: colors.card, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, position: 'relative' },
  bestBadge: { position: 'absolute', top: -10, right: 16, backgroundColor: colors.accent, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  bestBadgeText: { color: '#04140C', fontWeight: '800', fontSize: 11 },
  planName: { color: colors.text, fontSize: 18, fontWeight: '800' },
  planPriceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4, marginTop: 6 },
  planPrice: { fontSize: 26, fontWeight: '900' },
  planSub: { color: colors.textMuted, fontSize: 13 },
  planFeat: { color: colors.textSecondary, fontSize: 12 },
  planBtn: { marginTop: spacing.md, paddingVertical: 10, borderRadius: radius.md, alignItems: 'center' },
  planBtnText: { color: '#04140C', fontWeight: '800', fontSize: 13 },
});
