import React, { useMemo } from 'react';
import { ScrollView, Text, View, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { colors, spacing } from './constants/theme';
import { PremiumScreen, PremiumHeader, GlassCard, DepartmentCard, ServicePackageCard, SectionHeader } from './components/premium';
import { developmentServices, marketingServices } from './constants/operations';

export default function Departments() {
  const params = useLocalSearchParams<{ section?: string }>();
  const section = String(params.section || 'all');
  const allServices = useMemo(() => [...marketingServices, ...developmentServices], []);

  const services = section === 'marketing'
    ? marketingServices
    : section === 'development'
      ? developmentServices
      : allServices;

  return (
    <PremiumScreen>
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
          <PremiumHeader
            title="Departments"
            subtitle="Digital Marketing & Development departments with AI generate and expert request paths."
          />

          <GlassCard style={{ marginTop: spacing.md }}>
            <SectionHeader title="Choose Department" subtitle="Tap a department or open a specific service." />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: spacing.md }}>
              <DepartmentCard icon="megaphone-outline" title="Digital Marketing" subtitle="Content, ads, growth, funnels" color={colors.orange} onPress={() => router.replace('/departments?section=marketing' as any)} />
              <DepartmentCard icon="code-slash" title="Development" subtitle="Web, mobile, software, APIs" color={colors.blue} onPress={() => router.replace('/departments?section=development' as any)} />
            </View>
          </GlassCard>

          <SectionHeader
            title={section === 'marketing' ? 'Digital Marketing Department' : section === 'development' ? 'Development Department' : 'All Services'}
            subtitle="Each service includes AI output + human expert request."
          />

          <View style={{ gap: 12, marginTop: spacing.md }}>
            {services.map((service) => (
              <ServicePackageCard
                key={service.id}
                title={service.title}
                description={`${service.description}\n\nDeliverables: ${service.deliverables.join(' • ')}`}
                price={`৳${service.priceFrom.toLocaleString()}+`}
                timeline={service.timeline}
                onAI={() => router.push(`/department/${service.routeSlug}` as any)}
                onExpert={() =>
                  router.push({
                    pathname: '/service-request',
                    params: {
                      title: service.title,
                      service: service.serviceRequestLabel,
                      notes: `${service.description}\n\nDeliverables: ${service.deliverables.join(', ')}`,
                    },
                  })
                }
              />
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </PremiumScreen>
  );
}
