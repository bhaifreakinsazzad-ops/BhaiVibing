import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from './constants/theme';
import { useAuth } from './lib/auth';
import { requestFounderAgentBlueprint } from './lib/smart-card-store';
import { founder50Benefits } from './constants/smart-card';
import { AnimatedGradientButton, AnimatedStatusBadge, LiquidGlassCard, PremiumInput, PremiumScreen, SectionTitle, ux } from './components/ui/core';

const packages = [
  { name: 'AI Agent Starter', price: '৳4,999–৳9,999 setup', label: 'Entry automation' },
  { name: 'AI Agent Pro', price: '৳15,000–৳35,000 setup', label: 'Growth operations' },
  { name: 'AI Agent Business Ops', price: '৳50,000–৳150,000 setup', label: 'Ops blueprint' },
  { name: 'Monthly Agent Care', price: '৳2,999–৳49,999/month', label: 'Support retainer' },
];

export default function AgentBlueprint() {
  const { user } = useAuth();
  const [packageName, setPackageName] = useState(packages[0].name);
  const [packagePrice, setPackagePrice] = useState(packages[0].price);
  const [businessName, setBusinessName] = useState(user?.name || '');
  const [blueprint, setBlueprint] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const founderBlueprintBenefit = useMemo(() => founder50Benefits.find((item) => item.id === 'ai_agent_blueprint'), []);

  const submit = async () => {
    if (!blueprint.trim()) {
      Alert.alert('Blueprint needed', 'AI Agent brief লিখুন');
      return;
    }
    setLoading(true);
    setMessage('');
    try {
      await requestFounderAgentBlueprint({
        userId: user?.id || null,
        userEmail: user?.email || null,
        packageName,
        packagePrice,
        blueprint,
        businessName: businessName.trim() || user?.name || 'Founder 50 Member',
      });
      setMessage('AI Agent Blueprint request created. Admin queue updated.');
      Alert.alert('Submitted', 'AI Agent Blueprint request received.');
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Request করা যায়নি');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PremiumScreen>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <LiquidGlassCard glow style={styles.hero}>
            <AnimatedStatusBadge label="AI Agent Blueprint" color={ux.emerald} icon="hardware-chip" />
            <Text style={styles.title}>Founder benefit: Free AI Agent Blueprint</Text>
            <Text style={styles.sub}>
              This is MVP level request flow only. No autonomous agent engine yet. You submit a brief, admin reviews it, and the blueprint becomes a service request.
            </Text>
          </LiquidGlassCard>

          <SectionTitle title="Agent packages" subtitle="Blueprint request options for future upsell" />
          <View style={{ gap: 10 }}>
            {packages.map((item) => (
              <TouchableOpacity
                key={item.name}
                onPress={() => {
                  setPackageName(item.name);
                  setPackagePrice(item.price);
                }}
              >
                <LiquidGlassCard glow={packageName === item.name}>
                  <View style={styles.row}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemTitle}>{item.name}</Text>
                      <Text style={styles.itemSub}>{item.label}</Text>
                    </View>
                    <AnimatedStatusBadge label={item.price} color={ux.emerald} icon="pricetag" />
                  </View>
                </LiquidGlassCard>
              </TouchableOpacity>
            ))}
          </View>

          <SectionTitle title="Blueprint details" subtitle="What should the agent handle?" />
          <LiquidGlassCard glow>
            <View style={{ gap: 10 }}>
              <PremiumInput value={businessName} onChangeText={setBusinessName} placeholder="Business name" />
              <PremiumInput value={blueprint} onChangeText={setBlueprint} placeholder="Describe the automation / AI agent needs" multiline numberOfLines={6} style={{ minHeight: 140, textAlignVertical: 'top' }} />
            </View>
          </LiquidGlassCard>

          <LiquidGlassCard glow style={{ marginTop: spacing.md }}>
            <Text style={styles.itemTitle}>{founderBlueprintBenefit?.title}</Text>
            <Text style={styles.itemSub}>{founderBlueprintBenefit?.description}</Text>
          </LiquidGlassCard>

          {message ? (
            <LiquidGlassCard glow style={{ marginTop: spacing.md }}>
              <Text style={{ color: ux.emerald, fontWeight: '800' }}>{message}</Text>
            </LiquidGlassCard>
          ) : null}

          <View style={{ marginTop: spacing.lg, gap: 10 }}>
            <AnimatedGradientButton label={loading ? 'Submitting...' : 'Request AI Agent Blueprint'} icon="hardware-chip" onPress={submit} disabled={loading} />
            <AnimatedGradientButton label="View My Smart Card" icon="shield-checkmark" variant="secondary" onPress={() => router.push('/my-smart-card' as any)} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </PremiumScreen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.xl, paddingBottom: 40 },
  hero: { minHeight: 180 },
  title: { color: colors.text, fontSize: 26, fontWeight: '900', marginTop: spacing.md },
  sub: { color: colors.textSecondary, fontSize: 13, lineHeight: 20, marginTop: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  itemTitle: { color: colors.text, fontSize: 14, fontWeight: '900' },
  itemSub: { color: colors.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 3 },
});
