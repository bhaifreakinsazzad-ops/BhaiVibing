import React, { useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from './constants/theme';
import { budgets, industries, servicesOpts } from './constants/data';
import AuthGuard from './components/AuthGuard';
import {
  AnimatedGradientButton,
  AnimatedStatusBadge,
  CategoryChips,
  InteractiveTimeline,
  LiquidGlassCard,
  PremiumInput,
  PremiumScreen,
  SectionTitle,
  SuccessPulse,
  tapHaptic,
  ux,
} from './components/ui/core';
import { genId } from './lib/store';
import { useAuth } from './lib/auth';
import { submitServiceRequest } from './lib/data-store';

const contactMethods = ['Phone Call', 'WhatsApp', 'Messenger', 'Email'];

function ServiceRequestInner() {
  const { user } = useAuth();
  const params = useLocalSearchParams<{ title?: string; service?: string; notes?: string; business?: string; source?: string }>();
  const [bizName, setBizName] = useState('GlowMart BD');
  const [industry, setIndustry] = useState(industries[0]);
  const [problem, setProblem] = useState('');
  const [service, setService] = useState(servicesOpts[0]);
  const [budget, setBudget] = useState(budgets[0]);
  const [deadline, setDeadline] = useState('ASAP / 7-14 days');
  const [refs, setRefs] = useState('');
  const [contactMethod, setContactMethod] = useState(contactMethods[1]);
  const [contactInfo, setContactInfo] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState<{ id: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (params.title) setProblem((prev) => prev || String(params.title));
    if (params.service) setService(String(params.service));
    if (params.notes) setNotes(String(params.notes));
    if (params.business) setBizName(String(params.business));
  }, [params.business, params.notes, params.service, params.title]);

  const submit = async () => {
    if (!bizName.trim() || !industry || !service || !budget || !contactInfo.trim()) {
      setError('Business name, service, budget, and contact info lagbe.');
      tapHaptic('warning');
      return;
    }
    setSubmitting(true);
    setError('');
    const id = genId('REQ');
    try {
      await submitServiceRequest({
        userId: user?.id || 'anon',
        requestId: id,
        businessName: bizName,
        industry,
        currentProblem: problem,
        desiredService: service,
        budgetRange: budget,
        deadline,
        references: refs,
        contactMethod,
        contactInfo,
        notes,
        source: String(params.source || 'manual') as any,
      } as any);
      setSubmitted({ id });
      tapHaptic('success');
    } catch {
      setError('Request submit kora jayni. Internet thik ache kina dekhe abar try korun.');
      tapHaptic('warning');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <PremiumScreen>
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
          <View style={{ flex: 1, justifyContent: 'center', padding: spacing.xl }}>
            <LiquidGlassCard glow style={{ alignItems: 'center' }}>
              <SuccessPulse label="Request submitted" />
              <Text style={{ color: colors.text, fontSize: 25, fontWeight: '900', textAlign: 'center', marginTop: spacing.lg }}>Service request received</Text>
              <Text style={{ color: colors.textSecondary, textAlign: 'center', lineHeight: 21, marginTop: 10 }}>
                আপনার request DhandaBuzz team review করবে। Payment proof submit করলে admin verify করবে, তারপর project active হবে।
              </Text>
              <LiquidGlassCard style={{ width: '100%', marginTop: spacing.lg }}>
                <Text style={{ color: colors.textMuted, fontSize: 11 }}>Request ID</Text>
                <Text style={{ color: ux.emerald, fontWeight: '900', marginTop: 4 }}>{submitted.id}</Text>
              </LiquidGlassCard>
              <View style={{ width: '100%', marginTop: spacing.lg }}>
                <InteractiveTimeline
                  activeIndex={0}
                  steps={[
                    { title: 'Request Submitted', sub: 'Team scope review korbe', icon: 'send' },
                    { title: 'Payment Proof', sub: 'Manual payment screenshot + Txn ID', icon: 'receipt' },
                    { title: 'Admin Verification', sub: 'Verify hole active হবে', icon: 'shield-checkmark' },
                    { title: 'Delivery Tracking', sub: 'Dashboard e status update paben', icon: 'rocket' },
                  ]}
                />
              </View>
              <AnimatedGradientButton label="View My Requests" icon="list" onPress={() => router.push('/(tabs)/requests')} style={{ marginTop: spacing.lg, width: '100%' }} />
              <AnimatedGradientButton label="Submit Payment Proof" icon="card" variant="secondary" onPress={() => router.push({ pathname: '/payment', params: { requestId: submitted.id, purpose: service } })} style={{ marginTop: spacing.sm, width: '100%' }} />
            </LiquidGlassCard>
          </View>
        </SafeAreaView>
      </PremiumScreen>
    );
  }

  return (
    <PremiumScreen>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: 90 }} showsVerticalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <AnimatedGradientButton label="" icon="arrow-back" variant="secondary" onPress={() => router.back()} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontSize: 26, fontWeight: '900' }}>Expert Service Request</Text>
              <Text style={{ color: colors.textSecondary, marginTop: 4 }}>AI plan theke human expert delivery te convert korun.</Text>
            </View>
          </View>

          <LiquidGlassCard glow style={{ marginTop: spacing.lg }}>
            <AnimatedStatusBadge label="Manual review + admin verification" color={ux.gold} icon="shield-checkmark" />
            <Text style={{ color: colors.text, fontSize: 21, fontWeight: '900', marginTop: spacing.sm }}>What happens after submit?</Text>
            <Text style={{ color: colors.textSecondary, marginTop: 6, lineHeight: 20 }}>
              1) Request submit. 2) Team scope review. 3) Payment proof submit. 4) Admin verify. 5) Project active and tracked.
            </Text>
          </LiquidGlassCard>

          <SectionTitle title="Business Details" subtitle="Minimum info dile team quickly scope bujhbe." />
          <View style={{ gap: 10 }}>
            <PremiumInput value={bizName} onChangeText={setBizName} placeholder="Business name" />
            <Picker options={industries} value={industry} onChange={setIndustry} />
            <PremiumInput value={problem} onChangeText={setProblem} multiline placeholder="Business problem, goal, or service need" style={{ minHeight: 84 }} />
          </View>

          <SectionTitle title="Service & Budget" subtitle="BDT budget range and timeline select korun." />
          <View style={{ gap: 10 }}>
            <Picker options={servicesOpts} value={service} onChange={setService} />
            <Picker options={budgets} value={budget} onChange={setBudget} />
            <PremiumInput value={deadline} onChangeText={setDeadline} placeholder="Timeline e.g. ASAP / 7-14 days" />
            <PremiumInput value={refs} onChangeText={setRefs} placeholder="FB page, website, competitor link, reference" />
          </View>

          <SectionTitle title="Contact" subtitle="Team ei method diye apnar sathe contact korbe." />
          <CategoryChips items={contactMethods} active={contactMethod} onChange={setContactMethod} />
          <View style={{ gap: 10 }}>
            <PremiumInput value={contactInfo} onChangeText={setContactInfo} placeholder="01XXXXXXXXX / email / Messenger link" />
            <PremiumInput value={notes} onChangeText={setNotes} multiline placeholder="Extra notes for DhandaBuzz team" style={{ minHeight: 76 }} />
          </View>

          {error ? <Text style={{ color: colors.red, fontWeight: '800', marginTop: spacing.md }}>{error}</Text> : null}
          <AnimatedGradientButton label={submitting ? 'Submitting...' : 'Submit Expert Request'} icon="send" onPress={submit} disabled={submitting} style={{ marginTop: spacing.lg }} />
        </ScrollView>
      </SafeAreaView>
    </PremiumScreen>
  );
}

export default function ServiceRequest() {
  return <AuthGuard><ServiceRequestInner /></AuthGuard>;
}

function Picker({ options, value, onChange }: { options: string[]; value: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <View>
      <TouchableOpacity
        style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: ux.border, backgroundColor: 'rgba(12,25,21,0.86)', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12 }}
        onPress={() => setOpen((v) => !v)}
      >
        <Text style={{ color: colors.text, flex: 1 }}>{value}</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textSecondary} />
      </TouchableOpacity>
      {open ? (
        <LiquidGlassCard style={{ marginTop: 6 }}>
          {options.map((item) => (
            <TouchableOpacity key={item} onPress={() => { onChange(item); setOpen(false); }} style={{ paddingVertical: 9 }}>
              <Text style={{ color: value === item ? ux.emerald : colors.textSecondary, fontWeight: value === item ? '900' : '600' }}>{item}</Text>
            </TouchableOpacity>
          ))}
        </LiquidGlassCard>
      ) : null}
    </View>
  );
}
