import React, { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { colors, spacing } from './constants/theme';
import { PremiumScreen, PremiumHeader, GlassCard, StatusBadge, SectionHeader, PremiumButton } from './components/premium';
import { aiModels, modelCatalogByProvider } from './constants/operations';
import { getProviderStatus, refreshProviderStatus } from './lib/ai-engine';

export default function ProviderStatus() {
  const [providers, setProviders] = useState(getProviderStatus());
  const grouped = modelCatalogByProvider();

  useEffect(() => {
    refreshProviderStatus().then(setProviders).catch(() => setProviders(getProviderStatus()));
  }, []);

  return (
    <PremiumScreen>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
          <PremiumHeader
            title="AI Provider Control Room"
            subtitle="Connected / fallback / model catalog view for the free-first DhandaBuzz AI engine."
          />

          <SectionHeader title="Provider Health" subtitle="Live edge-provider status with client fallback" actionLabel="Back to AI Hub" onAction={() => router.push('/ai-hub' as any)} />
          <View style={{ gap: 10, marginTop: spacing.md }}>
            {providers.map((provider) => (
              <GlassCard key={provider.id}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontWeight: '800' }}>{provider.name}</Text>
                    <Text style={{ color: colors.textSecondary, fontSize: 11, marginTop: 4 }}>{provider.labelBn}</Text>
                  </View>
                  <StatusBadge label={provider.connected ? 'Connected' : 'Not connected'} color={provider.connected ? colors.primary : colors.textMuted} />
                </View>
                <Text style={{ color: colors.textMuted, fontSize: 11, marginTop: 8 }}>{provider.notes}</Text>
                <Text style={{ color: colors.textMuted, fontSize: 11, marginTop: 6 }}>Tasks: {provider.tasks.join(', ')}</Text>
              </GlassCard>
            ))}
          </View>

          <SectionHeader title={`Model Catalog (${aiModels.length})`} subtitle="All available model cards used by the router" />
          <View style={{ gap: 10, marginTop: spacing.md }}>
            {Object.entries(grouped).map(([provider, models]) => (
              <GlassCard key={provider}>
                <Text style={{ color: colors.text, fontWeight: '800', textTransform: 'capitalize' }}>{provider}</Text>
                <Text style={{ color: colors.textMuted, fontSize: 11, marginTop: 4 }}>{models.length} model(s)</Text>
                <View style={{ gap: 8, marginTop: 10 }}>
                  {models.slice(0, 4).map((model) => (
                    <View key={model.id} style={{ paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.border }}>
                      <Text style={{ color: colors.text, fontWeight: '700', fontSize: 13 }}>{model.name}</Text>
                      <Text style={{ color: colors.textSecondary, fontSize: 11, marginTop: 2 }}>{model.description}</Text>
                    </View>
                  ))}
                </View>
              </GlassCard>
            ))}
          </View>

          <GlassCard style={{ marginTop: spacing.lg }}>
            <Text style={{ color: colors.text, fontWeight: '800' }}>Free-first strategy</Text>
            <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 6, lineHeight: 18 }}>
              DhandaBuzz first tries the edge route or free model path, then falls back to the mock engine so the app never breaks when a key is missing.
            </Text>
            <PremiumButton label="Return to AI Hub" onPress={() => router.push('/ai-hub' as any)} style={{ marginTop: spacing.md }} />
          </GlassCard>
        </ScrollView>
      </SafeAreaView>
    </PremiumScreen>
  );
}
