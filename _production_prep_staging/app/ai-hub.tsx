import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Platform, ScrollView, Text, View, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from './constants/theme';
import { PremiumScreen, PremiumHeader, GlassCard, PremiumButton, StatusBadge, ToolCard, AIOutputCard, SectionHeader, PremiumInput, TrustNoticeCard, QuickActionCard, EmptyState } from './components/premium';
import { aiTools, toolsByCategory, aiModels } from './constants/operations';
import { useAuth } from './lib/auth';
import { generateContent, GeneratorResult } from './lib/ai';
import { getAiHistory, getProviderStatus, refreshProviderStatus } from './lib/ai-engine';
import { getCollection } from './lib/store';

const categories = ['All', ...Object.keys(toolsByCategory())];
const languages = ['Bangla', 'Banglish', 'English'];

export default function AiHub() {
  const { user, token } = useAuth();
  const [category, setCategory] = useState('All');
  const [toolId, setToolId] = useState(aiTools[0]?.id || '');
  const [subject, setSubject] = useState('Premium Facebook campaign');
  const [businessType, setBusinessType] = useState('E-commerce Store');
  const [audience, setAudience] = useState('Bangladesh Facebook buyers');
  const [product, setProduct] = useState('Skincare products');
  const [goal, setGoal] = useState('Get leads and sales');
  const [tone, setTone] = useState('Luxury trust-based');
  const [language, setLanguage] = useState('Banglish');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GeneratorResult | null>(null);
  const [refresh, setRefresh] = useState(0);

  const filteredTools = useMemo(() => {
    if (category === 'All') return aiTools;
    return aiTools.filter((tool) => tool.category === category);
  }, [category]);

  const selectedTool = aiTools.find((tool) => tool.id === toolId) || aiTools[0];
  const [providers, setProviders] = useState(getProviderStatus());
  const history = getAiHistory(user?.id || 'anon');
  const historyCount = getCollection<any>(`ai_history__${user?.id || 'anon'}`, []).length + refresh;

  useEffect(() => {
    refreshProviderStatus().then(setProviders).catch(() => setProviders(getProviderStatus()));
  }, []);

  const generate = async () => {
    setLoading(true);
    try {
      const output = await generateContent({
        businessType,
        businessName: undefined,
        audience,
        district: 'Bangladesh',
        product,
        goal,
        tone,
        language,
        outputType: subject,
        sessionToken: token,
        toolId,
        serviceSlug: selectedTool?.serviceType,
        department: selectedTool?.aiTask,
      });
      setResult(output);
      setRefresh((n) => n + 1);
    } catch {
      Alert.alert('AI output', 'Mock fallback ready. আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  const copyAll = async () => {
    if (!result) return;
    const text = result.sections.map((section) => `${section.label}\n${section.text}`).join('\n\n');
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(text).catch(() => {});
    }
    Alert.alert('Copied', 'Output copied to clipboard.');
  };

  return (
    <PremiumScreen>
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: spacing.xl, paddingBottom: 60 }}>
          <PremiumHeader
            title="AI Launch Studio"
            subtitle="Free-first AI provider system, 40-model catalog, and Bangla/Banglish business output."
          />

          <TrustNoticeCard text="Production path uses Supabase Edge Function or safe mock fallback. No secret key is exposed in the client." />

          <View style={{ marginTop: spacing.lg }}>
            <SectionHeader title="Provider Status" subtitle="Connected / not connected view" actionLabel="View all" onAction={() => router.push('/provider-status' as any)} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingVertical: 10 }}>
              {providers.map((provider) => (
                <GlassCard key={provider.id} style={{ width: 220 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Text style={{ color: colors.text, fontWeight: '800' }}>{provider.name}</Text>
                    <StatusBadge label={provider.connected ? 'Connected' : 'Not connected'} color={provider.connected ? colors.primary : colors.textMuted} />
                  </View>
                  <Text style={{ color: colors.textSecondary, marginTop: 6, fontSize: 12 }}>{provider.labelBn}</Text>
                  <Text style={{ color: colors.textMuted, marginTop: 6, fontSize: 11 }}>{provider.notes}</Text>
                </GlassCard>
              ))}
            </ScrollView>
          </View>

          <View style={{ marginTop: spacing.lg }}>
            <SectionHeader title="AI Tool Hub" subtitle="Choose a tool and generate a premium result." />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 10 }}>
              {categories.map((item) => (
                <TouchableOpacity
                  key={item}
                  onPress={() => setCategory(item)}
                  style={{
                    paddingHorizontal: 14,
                    paddingVertical: 8,
                    borderRadius: 999,
                    borderWidth: 1,
                    borderColor: category === item ? colors.primary : colors.border,
                    backgroundColor: category === item ? colors.primary : colors.card,
                  }}
                >
                  <Text style={{ color: category === item ? '#04140C' : colors.textSecondary, fontWeight: '800', fontSize: 12 }}>{item}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View style={{ gap: 10 }}>
              {filteredTools.map((tool) => (
                <ToolCard
                  key={tool.id}
                  title={tool.name}
                  category={tool.category}
                  description={tool.description}
                  icon={(tool.icon as any) || 'sparkles'}
                  onPress={() => setToolId(tool.id)}
                />
              ))}
            </View>
          </View>

          <GlassCard style={{ marginTop: spacing.lg }}>
            <SectionHeader title={selectedTool?.name || 'Business Generator'} subtitle={selectedTool?.prompt || 'Premium AI output'} />
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
              <StatusBadge label={selectedTool?.category || 'Tool'} color={colors.primary} />
              <StatusBadge label={selectedTool?.serviceType || 'Service'} color={colors.accent} />
            </View>

            <View style={{ gap: 12, marginTop: spacing.md }}>
              <PremiumInput value={subject} onChangeText={setSubject} placeholder="Tool subject / request" />
              <PremiumInput value={businessType} onChangeText={setBusinessType} placeholder="Business type" />
              <PremiumInput value={audience} onChangeText={setAudience} placeholder="Target audience" />
              <PremiumInput value={product} onChangeText={setProduct} placeholder="Product / service" />
              <PremiumInput value={goal} onChangeText={setGoal} placeholder="Goal" />
              <PremiumInput value={tone} onChangeText={setTone} placeholder="Tone" />
              <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                {languages.map((item) => (
                  <TouchableOpacity
                    key={item}
                    onPress={() => setLanguage(item)}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      borderRadius: 999,
                      backgroundColor: language === item ? colors.primary : colors.card,
                      borderWidth: 1,
                      borderColor: language === item ? colors.primary : colors.border,
                    }}
                  >
                    <Text style={{ color: language === item ? '#04140C' : colors.textSecondary, fontWeight: '800', fontSize: 12 }}>{item}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <PremiumButton label={loading ? 'Generating...' : 'Generate AI Output'} icon="sparkles" onPress={generate} disabled={loading} />
            </View>
          </GlassCard>

          {result ? (
            <View style={{ marginTop: spacing.lg, gap: 10 }}>
              <SectionHeader title="Generated Output" subtitle="Copy, save, or turn it into an expert request." />
              {result.sections.map((section) => (
                <AIOutputCard
                  key={section.key}
                  title={section.label}
                  text={section.text}
                  onCopy={copyAll}
                  onRequest={() =>
                    router.push({
                      pathname: '/service-request',
                      params: {
                        title: selectedTool?.name || subject,
                        service: selectedTool?.serviceType || 'Expert Request',
                        notes: `${result.sections.map((sectionItem) => `${sectionItem.label}: ${sectionItem.text}`).join('\n\n')}`,
                      },
                    })
                  }
                />
              ))}

              <GlassCard>
                <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
                  <PremiumButton label="Copy All" icon="copy-outline" onPress={copyAll} style={{ flex: 1, minWidth: 140 }} />
                  <PremiumButton
                    label="Request Expert Service"
                    icon="people-outline"
                    variant="secondary"
                    onPress={() =>
                      router.push({
                        pathname: '/service-request',
                        params: {
                          title: selectedTool?.name || subject,
                          service: selectedTool?.serviceType || 'Expert Request',
                          notes: `${result.sections.map((sectionItem) => `${sectionItem.label}: ${sectionItem.text}`).join('\n\n')}`,
                        },
                      })
                    }
                    style={{ flex: 1, minWidth: 140 }}
                  />
                  <PremiumButton label="Save as Request" icon="briefcase-outline" onPress={() => router.push('/service-request')} style={{ flex: 1, minWidth: 140 }} />
                </View>
              </GlassCard>
            </View>
          ) : (
            <View style={{ marginTop: spacing.lg }}>
              <EmptyState title="No output yet" sub="Select a tool and generate a premium business output." actionLabel="Use Selected Tool" onAction={generate} />
            </View>
          )}

          <View style={{ marginTop: spacing.lg }}>
            <SectionHeader title="AI Models" subtitle={`${aiModels.length} models in the catalog`} actionLabel="Provider Status" onAction={() => router.push('/provider-status' as any)} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingVertical: 8 }}>
              {aiModels.slice(0, 10).map((model) => (
                <GlassCard key={model.id} style={{ width: 220 }}>
                  <Text style={{ color: colors.text, fontWeight: '800' }}>{model.name}</Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 11, marginTop: 6 }}>{model.provider} · {model.category}</Text>
                  <Text style={{ color: colors.textMuted, fontSize: 11, marginTop: 6 }}>{model.description}</Text>
                </GlassCard>
              ))}
            </ScrollView>
          </View>

          <View style={{ marginTop: spacing.lg }}>
            <SectionHeader title="Quick Actions" subtitle={`Saved generations: ${history.length} · refresh ${historyCount}`} />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              <QuickActionCard icon="briefcase" title="CRM Center" sub="Customer follow-up center" color={colors.accent} onPress={() => router.push('/crm' as any)} />
              <QuickActionCard icon="megaphone" title="Marketing Department" sub="Full growth service desk" color={colors.orange} onPress={() => router.push('/departments?section=marketing' as any)} />
              <QuickActionCard icon="code-slash" title="Development Department" sub="Software solution desk" color={colors.blue} onPress={() => router.push('/departments?section=development' as any)} />
              <QuickActionCard icon="bar-chart" title="Provider Status" sub="Model and fallback health" color={colors.purple} onPress={() => router.push('/provider-status' as any)} />
            </View>
          </View>

          <View style={{ marginTop: spacing.lg }}>
            <SectionHeader title="Recent History" subtitle="Stored locally and optionally in Supabase" />
            <View style={{ gap: 10 }}>
              {history.length > 0 ? history.slice(0, 3).map((item) => (
                <GlassCard key={item.id}>
                  <Text style={{ color: colors.text, fontWeight: '800' }}>{item.input.subject}</Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 11, marginTop: 4 }}>{item.provider} · {item.model}</Text>
                </GlassCard>
              )) : (
                <EmptyState title="No history yet" sub="Run one AI generation and it will appear here." />
              )}
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </PremiumScreen>
  );
}
