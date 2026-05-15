import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from '../constants/theme';
import { marketplaceCategories, plans } from '../constants/data';
import { getActiveMarketplaceListings, listingStatusLabel } from '../lib/data-store';
import {
  AnimatedGradientButton,
  AnimatedStatusBadge,
  CategoryChips,
  EmptyStatePro,
  FloatingActionOrb,
  LiquidGlassCard,
  PremiumInput,
  PremiumScreen,
  SectionTitle,
  SwipeActionCard,
  tapHaptic,
  ux,
} from '../components/ui/core';

export default function Marketplace() {
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const items = getActiveMarketplaceListings();
  const filtered = items.filter((m) => (cat === 'All' || m.category === cat) && (q === '' || m.title.toLowerCase().includes(q.toLowerCase()) || m.titleBn.includes(q)));
  const featured = filtered.filter((m) => m.featured).concat(filtered).slice(0, 5);

  return (
    <PremiumScreen>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontSize: 29, fontWeight: '900' }}>Marketplace</Text>
              <Text style={{ color: colors.textSecondary, marginTop: 6 }}>Growth products, blueprints, and expert-ready packages.</Text>
            </View>
            <AnimatedGradientButton label="Pricing" icon="pricetags" variant="secondary" onPress={() => router.push('/pricing')} />
          </View>

          <LiquidGlassCard glow style={{ marginTop: spacing.lg }}>
            <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <AnimatedStatusBadge label="BDT Marketplace" color={ux.gold} icon="storefront" />
                <Text style={{ color: colors.text, fontSize: 23, fontWeight: '900', marginTop: spacing.sm }}>
                  Buy growth assets or request a custom expert version.
                </Text>
              </View>
              <Ionicons name="bag-handle" size={40} color={ux.emerald} />
            </View>
          </LiquidGlassCard>

          <View style={{ marginTop: spacing.lg }}>
            <PremiumInput value={q} onChangeText={setQ} placeholder="Search product, blueprint, service..." />
            <CategoryChips items={marketplaceCategories} active={cat} onChange={setCat} />
          </View>

          <SectionTitle title="Featured Storefront" subtitle="Swipeable premium buyer cards." />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
            {featured.map((m) => (
              <SwipeActionCard
                key={`${m.id}-featured`}
                title={m.title}
                subtitle={`৳${m.price.toLocaleString()} - ${m.category}`}
                icon={m.icon as any}
                color={m.color}
                rightLabel="Buy"
                onPress={() => router.push(`/product/${m.id}` as any)}
              />
            ))}
          </ScrollView>

          <SectionTitle title="Popular Products" subtitle={`${filtered.length} active listings only.`} />
          <View style={{ gap: 12 }}>
            {filtered.length ? filtered.map((m) => {
              const status = listingStatusLabel(m.status, m.active);
              return (
                <LiquidGlassCard key={m.id} glow>
                  <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
                    <View style={{ width: 58, height: 58, borderRadius: 22, backgroundColor: m.color + '22', alignItems: 'center', justifyContent: 'center' }}>
                      <Ionicons name={m.icon as any} size={27} color={m.color} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: colors.text, fontSize: 16, fontWeight: '900' }}>{m.title}</Text>
                      <Text style={{ color: colors.textSecondary, marginTop: 4, lineHeight: 18 }} numberOfLines={2}>{m.titleBn}</Text>
                      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginTop: spacing.sm }}>
                        <AnimatedStatusBadge label={status.label} color={status.color} />
                        <AnimatedStatusBadge label={m.category} color={m.color} />
                      </View>
                    </View>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: spacing.md, gap: 10 }}>
                    <Text style={{ color: m.color, fontSize: 24, fontWeight: '900', flex: 1 }}>৳{m.price.toLocaleString()}</Text>
                    <AnimatedGradientButton
                      label="Buy Now"
                      icon="flash"
                      onPress={() => {
                        tapHaptic('success');
                        router.push({ pathname: '/payment', params: { amount: String(m.price), purpose: m.title } });
                      }}
                    />
                  </View>
                  <AnimatedGradientButton label="Request Custom Version" icon="briefcase" variant="secondary" onPress={() => router.push('/service-request')} style={{ marginTop: spacing.sm }} />
                </LiquidGlassCard>
              );
            }) : (
              <EmptyStatePro title="No active listing" subtitle="Another category try korun or expert request pathan." actionLabel="Request Expert" onAction={() => router.push('/service-request')} icon="briefcase" />
            )}
          </View>

          <SectionTitle title="Plans & Packages" subtitle="Monthly growth paths with manual payment verification." action="See all" onAction={() => router.push('/pricing')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
            {plans.map((p) => (
              <LiquidGlassCard key={p.name} glow style={{ width: 276 }}>
                {p.recommended ? <AnimatedStatusBadge label="Recommended" color={ux.gold} icon="star" /> : null}
                <Text style={{ color: colors.text, fontSize: 19, fontWeight: '900', marginTop: p.recommended ? spacing.sm : 0 }}>{p.name}</Text>
                <Text style={{ color: p.color, fontSize: 29, fontWeight: '900', marginTop: 4 }}>৳{p.price.toLocaleString()}<Text style={{ color: colors.textMuted, fontSize: 13 }}>/month</Text></Text>
                <View style={{ gap: 7, marginTop: spacing.sm }}>
                  {p.features.slice(0, 4).map((feature) => (
                    <View key={feature} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Ionicons name="checkmark-circle" size={14} color={p.color} />
                      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{feature}</Text>
                    </View>
                  ))}
                </View>
                <AnimatedGradientButton label="Buy Now" icon="card" onPress={() => router.push({ pathname: '/payment', params: { amount: String(p.price), purpose: `${p.name} Plan` } })} style={{ marginTop: spacing.md }} />
              </LiquidGlassCard>
            ))}
          </ScrollView>
        </ScrollView>
        <FloatingActionOrb icon="briefcase" label="Expert" onPress={() => router.push('/service-request')} />
      </SafeAreaView>
    </PremiumScreen>
  );
}
