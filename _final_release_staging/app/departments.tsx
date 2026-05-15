import React, { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from './constants/theme';
import { developmentServices, marketingServices } from './constants/operations';
import {
  AnimatedGradientButton,
  AnimatedStatusBadge,
  CategoryChips,
  DepartmentServiceCard,
  EmptyStatePro,
  FloatingActionOrb,
  LiquidGlassCard,
  PremiumScreen,
  SectionTitle,
  SwipeActionCard,
  ux,
} from './components/ui/core';

const marketingCategories = ['All', 'Social Media', 'Ads', 'Lead Generation', 'Content', 'Funnel', 'Strategy'];
const developmentCategories = ['All', 'Websites', 'Apps', 'Ecommerce', 'SaaS', 'Business Systems', 'AI/Automation', 'Support'];

function categoryForService(title: string, department: 'marketing' | 'development') {
  if (department === 'marketing') {
    if (/Facebook|Instagram|TikTok|YouTube|Social/i.test(title)) return 'Social Media';
    if (/Ads|Campaign|Retargeting/i.test(title)) return 'Ads';
    if (/Lead|Messenger|WhatsApp/i.test(title)) return 'Lead Generation';
    if (/Content|Copy|Caption|Hashtag|Creative/i.test(title)) return 'Content';
    if (/Funnel|Landing|Conversion/i.test(title)) return 'Funnel';
    return 'Strategy';
  }
  if (/Website|Landing|UI\/UX|Redesign/i.test(title)) return 'Websites';
  if (/App|Android|iOS|Expo|Mobile/i.test(title)) return 'Apps';
  if (/Ecommerce|Shopify|WooCommerce|Marketplace/i.test(title)) return 'Ecommerce';
  if (/SaaS|Portal|Dashboard/i.test(title)) return 'SaaS';
  if (/CRM|Booking|Inventory|POS|Payment|Database/i.test(title)) return 'Business Systems';
  if (/AI|Chatbot|API|Automation|Backend|Supabase|Firebase/i.test(title)) return 'AI/Automation';
  return 'Support';
}

export default function Departments() {
  const params = useLocalSearchParams<{ section?: string }>();
  const initial = String(params.section || 'marketing') === 'development' ? 'development' : String(params.section || 'marketing') === 'all' ? 'all' : 'marketing';
  const [department, setDepartment] = useState<'all' | 'marketing' | 'development'>(initial as any);
  const [category, setCategory] = useState('All');

  const allServices = useMemo(() => [...marketingServices, ...developmentServices], []);
  const baseServices = department === 'marketing' ? marketingServices : department === 'development' ? developmentServices : allServices;
  const filtered = baseServices.filter((service) => category === 'All' || categoryForService(service.title, service.department) === category);
  const categoryItems = department === 'development' ? developmentCategories : department === 'marketing' ? marketingCategories : ['All', ...marketingCategories.slice(1), ...developmentCategories.slice(1)];

  const switchDepartment = (next: 'all' | 'marketing' | 'development') => {
    setDepartment(next);
    setCategory('All');
  };

  return (
    <PremiumScreen>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
          <Text style={{ color: colors.text, fontSize: 29, fontWeight: '900' }}>DhandaBuzz Growth Labs</Text>
          <Text style={{ color: colors.textSecondary, marginTop: 7, lineHeight: 20 }}>
            AI Generate path + Expert Request path for every marketing and development service.
          </Text>

          <LiquidGlassCard glow style={{ marginTop: spacing.lg }}>
            <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <AnimatedStatusBadge label="AI + Expert Hybrid" color={ux.gold} icon="sparkles" />
                <Text style={{ color: colors.text, fontSize: 23, fontWeight: '900', marginTop: spacing.sm }}>
                  Choose your business department
                </Text>
                <Text style={{ color: colors.textSecondary, marginTop: 6, lineHeight: 19 }}>
                  Instant AI plan niben, or DhandaBuzz expert team ke delivery request pathaben.
                </Text>
              </View>
              <Ionicons name={department === 'development' ? 'code-slash' : 'megaphone'} size={42} color={department === 'development' ? ux.teal : ux.gold} />
            </View>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: spacing.lg, flexWrap: 'wrap' }}>
              <AnimatedGradientButton label="Marketing Lab" icon="megaphone" variant={department === 'marketing' ? 'primary' : 'secondary'} onPress={() => switchDepartment('marketing')} />
              <AnimatedGradientButton label="Development Lab" icon="code-slash" variant={department === 'development' ? 'primary' : 'secondary'} onPress={() => switchDepartment('development')} />
              <AnimatedGradientButton label="All Services" icon="grid" variant={department === 'all' ? 'primary' : 'secondary'} onPress={() => switchDepartment('all')} />
            </View>
          </LiquidGlassCard>

          <SectionTitle title="Next Best Service" subtitle="Swipe cards for the fastest buyer actions." />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
            <SwipeActionCard title="AI Campaign Plan" subtitle="Generate strategy, copy, creative brief" icon="sparkles" color={ux.gold} onPress={() => router.push('/department/meta-ads-campaign' as any)} />
            <SwipeActionCard title="Request Expert Build" subtitle="Create project request instantly" icon="briefcase" color={ux.teal} onPress={() => router.push('/service-request')} />
            <SwipeActionCard title="Software Brief" subtitle="AI project handoff for developers" icon="code-working" color={ux.emerald} onPress={() => router.push('/department/custom-web-application' as any)} />
          </ScrollView>

          <SectionTitle
            title={department === 'marketing' ? 'Digital Marketing Growth Lab' : department === 'development' ? 'Development & Software Lab' : 'All Premium Services'}
            subtitle={`${filtered.length} services available with AI + human delivery path.`}
          />
          <CategoryChips items={categoryItems} active={category} onChange={setCategory} />

          <View style={{ marginTop: spacing.sm }}>
            {filtered.length ? filtered.map((service) => (
              <DepartmentServiceCard
                key={service.id}
                title={service.title}
                description={service.description}
                deliverables={service.deliverables}
                price={`৳${service.priceFrom.toLocaleString()}+`}
                timeline={service.timeline}
                aiLabel={service.department === 'development' ? 'AI Project Brief' : 'AI Generate'}
                expertLabel={service.department === 'development' ? 'Expert Build' : 'Expert Request'}
                onAI={() => router.push(`/department/${service.routeSlug}` as any)}
                onExpert={() => router.push({
                  pathname: '/service-request',
                  params: {
                    source: 'department_service',
                    title: service.title,
                    service: service.serviceRequestLabel,
                    notes: `${service.description}\n\nDeliverables: ${service.deliverables.join(', ')}`,
                  },
                })}
              />
            )) : (
              <EmptyStatePro title="No services in this filter" subtitle="Category bodle dekhun or all services open korun." actionLabel="Show All" onAction={() => setCategory('All')} />
            )}
          </View>
        </ScrollView>
        <FloatingActionOrb icon="chatbubbles" label="Request" onPress={() => router.push('/service-request')} />
      </SafeAreaView>
    </PremiumScreen>
  );
}
