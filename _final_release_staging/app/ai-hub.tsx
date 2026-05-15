import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { colors, spacing } from './constants/theme';
import { aiModels, aiTools, toolsByCategory } from './constants/operations';
import { useAuth } from './lib/auth';
import { generateContent, GeneratorResult } from './lib/ai';
import { getAiHistory, getProviderStatus, refreshProviderStatus } from './lib/ai-engine';
import {
  AIToolCard,
  AnimatedGradientButton,
  AnimatedStatusBadge,
  CategoryChips,
  EmptyStatePro,
  FloatingActionOrb,
  LiquidGlassCard,
  LoadingSkeleton,
  PremiumInput,
  PremiumScreen,
  ProgressRing,
  SectionTitle,
  SuccessPulse,
  tapHaptic,
  ux,
} from './components/ui/core';

const categories = ['All', ...Object.keys(toolsByCategory())];
const steps = ['Business Idea', 'Audience & Market', 'Goal & Tone', 'Output Type', 'Generate'];

export default function AiHub() {
  const { user, token } = useAuth();
  const [providers, setProviders] = useState(getProviderStatus());
  const [category, setCategory] = useState('All');
  const [toolId, setToolId] = useState(aiTools[0]?.id || '');
  const [step, setStep] = useState(0);
  const [businessType, setBusinessType] = useState('E-commerce Store');
  const [audience, setAudience] = useState('Bangladesh Facebook buyers');
  const [product, setProduct] = useState('Skincare products');
  const [goal, setGoal] = useState('Get leads and sales');
  const [tone, setTone] = useState('Luxury trust-based');
  const [outputType, setOutputType] = useState('Premium Facebook campaign');
  const [language, setLanguage] = useState('Banglish');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GeneratorResult | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    refreshProviderStatus().then(setProviders).catch(() => setProviders(getProviderStatus()));
  }, []);

  const filteredTools = useMemo(() => {
    if (category === 'All') return aiTools;
    return aiTools.filter((tool) => tool.category === category);
  }, [category]);
  const selectedTool = aiTools.find((tool) => tool.id === toolId) || aiTools[0];
  const history = getAiHistory(user?.id || 'anon');
  const connected = providers.filter((provider) => provider.connected).length;

  const generate = async () => {
    setLoading(true);
    setSuccess(false);
    try {
      const output = await generateContent({
        businessType,
        audience,
        district: 'Bangladesh',
        product,
        goal,
        tone,
        language,
        outputType,
        sessionToken: token,
        toolId,
        serviceSlug: selectedTool?.serviceType,
        department: selectedTool?.aiTask,
      });
      setResult(output);
      setSuccess(true);
      tapHaptic('success');
    } catch {
      Alert.alert('AI output', 'Mock fallback ready. Abar try korun.');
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
    tapHaptic('success');
    Alert.alert('Copied', 'Output copied.');
  };

  const requestExpert = () => {
    const notes = result ? result.sections.map((section) => `${section.label}: ${section.text}`).join('\n\n') : selectedTool?.prompt;
    router.push({ pathname: '/service-request', params: { title: selectedTool?.name || outputType, service: selectedTool?.serviceType || 'Expert Request', notes } });
  };

  const progress = Math.round(((step + 1) / steps.length) * 100);

  return (
    <PremiumScreen>
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <LiquidGlassCard glow style={styles.hero}>
            <View style={styles.heroTop}>
              <View style={{ flex: 1 }}>
                <Text style={styles.kicker}>AI Launch Studio</Text>
                <Text style={styles.title}>Business output banan, save korun, expert request e pathan.</Text>
              </View>
              <ProgressRing value={progress} label="Wizard" />
            </View>
            <View style={styles.providerRow}>
              <AnimatedStatusBadge label={`${connected}/${providers.length} providers`} color={ux.emerald} icon="pulse" />
              <AnimatedStatusBadge label={`${aiModels.length} models`} color={ux.gold} icon="cube" />
              <AnimatedStatusBadge label={`${history.length} saved`} color={ux.teal} icon="archive" />
            </View>
          </LiquidGlassCard>

          <SectionTitle title="AI Tools Hub" subtitle="Category chips, featured tools, recommended flows" action="Providers" onAction={() => router.push('/provider-status' as any)} />
          <CategoryChips items={categories} active={category} onChange={setCategory} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.featured}>
            {filteredTools.slice(0, 8).map((tool) => (
              <AIToolCard
                key={tool.id}
                title={tool.name}
                category={tool.category}
                description={tool.description}
                icon={(tool.icon as any) || 'sparkles'}
                onGenerate={() => {
                  setToolId(tool.id);
                  setStep(0);
                  tapHaptic('light');
                }}
                onExpert={() => router.push({ pathname: '/service-request', params: { title: tool.name, service: tool.serviceType, notes: tool.prompt } })}
              />
            ))}
          </ScrollView>

          <SectionTitle title="AI Launch Wizard" subtitle={steps[step]} />
          <LiquidGlassCard glow>
            <View style={styles.stepBar}>
              {steps.map((item, index) => (
                <View key={item} style={[styles.stepDot, index <= step && styles.stepDotActive]} />
              ))}
            </View>

            {step === 0 ? (
              <View style={styles.formBlock}>
                <PremiumInput value={businessType} onChangeText={setBusinessType} placeholder="Business type" />
                <PremiumInput value={product} onChangeText={setProduct} placeholder="Product / service" />
              </View>
            ) : null}
            {step === 1 ? (
              <View style={styles.formBlock}>
                <PremiumInput value={audience} onChangeText={setAudience} placeholder="Target audience" />
                <PremiumInput value="Bangladesh" editable={false} placeholder="Market" />
              </View>
            ) : null}
            {step === 2 ? (
              <View style={styles.formBlock}>
                <PremiumInput value={goal} onChangeText={setGoal} placeholder="Goal" />
                <PremiumInput value={tone} onChangeText={setTone} placeholder="Tone" />
              </View>
            ) : null}
            {step === 3 ? (
              <View style={styles.formBlock}>
                <PremiumInput value={outputType} onChangeText={setOutputType} placeholder="Output type" />
                <CategoryChips items={['Bangla', 'Banglish', 'English']} active={language} onChange={setLanguage} />
              </View>
            ) : null}
            {step === 4 ? (
              <View style={styles.generateBox}>
                <Text style={styles.previewTitle}>{selectedTool?.name}</Text>
                <Text style={styles.previewSub}>{businessType} · {audience} · {goal}</Text>
                {success ? <SuccessPulse label="AI magic ready" /> : null}
                {loading ? <LoadingSkeleton /> : null}
              </View>
            ) : null}

            <View style={styles.wizardActions}>
              <AnimatedGradientButton label="Back" icon="arrow-back" variant="secondary" disabled={step === 0} onPress={() => setStep((n) => Math.max(0, n - 1))} style={{ flex: 1 }} />
              <AnimatedGradientButton
                label={step === 4 ? (loading ? 'Generating...' : 'Generate') : 'Next'}
                icon={step === 4 ? 'sparkles' : 'arrow-forward'}
                disabled={loading}
                onPress={() => {
                  if (step === 4) return generate();
                  setStep((n) => Math.min(4, n + 1));
                  tapHaptic('light');
                }}
                style={{ flex: 1 }}
              />
            </View>
          </LiquidGlassCard>

          <SectionTitle title="Generated Output" subtitle="Stacked result cards with service conversion" />
          {result ? (
            <View style={{ gap: spacing.md }}>
              {result.sections.map((section, index) => (
                <LiquidGlassCard key={section.key} glow style={{ transform: [{ translateY: index * 0 }] }}>
                  <Text style={styles.outputTitle}>{section.label}</Text>
                  <Text style={styles.outputText}>{section.text}</Text>
                </LiquidGlassCard>
              ))}
              <View style={styles.outputActions}>
                <AnimatedGradientButton label="Copy All" icon="copy" onPress={copyAll} style={{ flex: 1 }} />
                <AnimatedGradientButton label="Service Request" icon="briefcase" variant="secondary" onPress={requestExpert} style={{ flex: 1 }} />
                <AnimatedGradientButton label="Buy Growth Blueprint" icon="cart" variant="secondary" onPress={() => router.push('/marketplace' as any)} style={{ flex: 1 }} />
              </View>
            </View>
          ) : (
            <EmptyStatePro title="No output yet" subtitle="Wizard complete kore generate korlei AI output ekhane stack hoye ashbe." actionLabel="Start Wizard" onAction={() => setStep(0)} />
          )}
        </ScrollView>
        <FloatingActionOrb icon="briefcase" label="Expert" onPress={requestExpert} />
      </SafeAreaView>
    </PremiumScreen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.xl, paddingBottom: 92 },
  hero: { minHeight: 220 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  kicker: { color: ux.gold, fontSize: 12, fontWeight: '900', textTransform: 'uppercase' },
  title: { color: colors.text, fontSize: 25, lineHeight: 32, fontWeight: '900', marginTop: 8 },
  providerRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.lg },
  featured: { gap: spacing.md, paddingVertical: spacing.sm },
  stepBar: { flexDirection: 'row', gap: 7, marginBottom: spacing.md },
  stepDot: { flex: 1, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.13)' },
  stepDotActive: { backgroundColor: ux.emerald },
  formBlock: { gap: spacing.md },
  generateBox: { gap: spacing.md },
  previewTitle: { color: colors.text, fontWeight: '900', fontSize: 18 },
  previewSub: { color: colors.textSecondary, fontSize: 12, lineHeight: 18 },
  wizardActions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg },
  outputTitle: { color: colors.text, fontSize: 14, fontWeight: '900' },
  outputText: { color: colors.textSecondary, fontSize: 12, lineHeight: 19, marginTop: 8 },
  outputActions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
});
