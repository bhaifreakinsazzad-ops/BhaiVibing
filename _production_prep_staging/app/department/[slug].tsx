import React, { useState } from 'react';
import { ScrollView, Text, View, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { colors, spacing } from '../constants/theme';
import { PremiumScreen, PremiumHeader, GlassCard, PremiumButton, StatusBadge, AIOutputCard, TimelineStep, SectionHeader } from '../components/premium';
import { departmentServicesByRoute } from '../constants/operations';
import { generateContent, GeneratorResult } from '../lib/ai';
import { useAuth } from '../lib/auth';

export default function DepartmentDetail() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { token } = useAuth();
  const service = departmentServicesByRoute(String(slug || '')) || null;
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GeneratorResult | null>(null);

  if (!service) {
    return (
      <PremiumScreen>
        <SafeAreaView style={{ flex: 1, justifyContent: 'center', padding: spacing.xl }}>
          <Text style={{ color: colors.text, fontSize: 22, fontWeight: '900' }}>Service not found</Text>
          <PremiumButton label="Back to Departments" onPress={() => router.push('/departments' as any)} style={{ marginTop: spacing.md }} />
        </SafeAreaView>
      </PremiumScreen>
    );
  }

  const generate = async () => {
    setLoading(true);
    try {
      const output = await generateContent({
        businessType: service.department === 'marketing' ? 'Marketing Service' : 'Development Service',
        businessName: service.title,
        audience: 'Bangladesh business owners',
        district: 'Bangladesh',
        product: service.title,
        goal: service.title,
        tone: 'Luxury premium',
        language: 'Banglish',
        outputType: service.aiAction,
        sessionToken: token,
        serviceSlug: service.routeSlug,
        department: service.department,
      });
      setResult(output);
    } catch {
      Alert.alert('AI', 'Mock fallback ready.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PremiumScreen>
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
          <PremiumHeader title={service.title} subtitle={service.description} />
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            <StatusBadge label={service.department === 'marketing' ? 'Digital Marketing' : 'Development'} color={service.department === 'marketing' ? colors.orange : colors.blue} />
            <StatusBadge label={`৳${service.priceFrom.toLocaleString()}+`} color={colors.primary} />
            <StatusBadge label={service.timeline} color={colors.accent} />
          </View>

          <GlassCard style={{ marginTop: spacing.md }}>
            <Text style={{ color: colors.text, fontWeight: '800' }}>Deliverables</Text>
            <View style={{ marginTop: spacing.md }}>
              {service.deliverables.map((item, index) => (
                <TimelineStep key={index} title={item} active={index === 0} />
              ))}
            </View>
          </GlassCard>

          <GlassCard style={{ marginTop: spacing.lg }}>
            <SectionHeader title="AI + Expert Path" subtitle="Generate first, then request human execution." />
            <Text style={{ color: colors.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 8 }}>
              {service.aiAction}. After that, DhandaBuzz team can execute the work as an expert service request.
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: spacing.md }}>
              <PremiumButton label={loading ? 'Generating...' : 'AI Generate'} icon="sparkles" onPress={generate} disabled={loading} style={{ flex: 1, minWidth: 140 }} />
              <PremiumButton
                label="Request Expert Build"
                icon="people-outline"
                variant="secondary"
                onPress={() =>
                  router.push({
                    pathname: '/service-request',
                    params: {
                      title: service.title,
                      service: service.serviceRequestLabel,
                      notes: `${service.description}\n\nDeliverables: ${service.deliverables.join(', ')}`,
                    },
                  })
                }
                style={{ flex: 1, minWidth: 140 }}
              />
            </View>
          </GlassCard>

          {result ? (
            <View style={{ marginTop: spacing.lg, gap: 10 }}>
              <SectionHeader title="AI Project Brief" subtitle="Use this for the human service request." />
              {result.sections.map((section) => (
                <AIOutputCard
                  key={section.key}
                  title={section.label}
                  text={section.text}
                  onRequest={() =>
                    router.push({
                      pathname: '/service-request',
                      params: {
                        title: service.title,
                        service: service.serviceRequestLabel,
                        notes: `${result.sections.map((item) => `${item.label}: ${item.text}`).join('\n\n')}`,
                      },
                    })
                  }
                />
              ))}
            </View>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </PremiumScreen>
  );
}
