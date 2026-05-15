import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from './constants/theme';
import { demoTickets, faqs } from './constants/data';
import AuthGuard from './components/AuthGuard';
import {
  AnimatedGradientButton,
  AnimatedStatusBadge,
  CategoryChips,
  EmptyStatePro,
  LiquidGlassCard,
  PremiumInput,
  PremiumScreen,
  SectionTitle,
  SuccessPulse,
  tapHaptic,
  ux,
} from './components/ui/core';
import { getCollection, genId } from './lib/store';
import { useAuth } from './lib/auth';
import { submitSupportTicket, ticketStatusLabel } from './lib/data-store';

const priorities = ['Low', 'Normal', 'High', 'Urgent'];

function SupportInner() {
  const { user } = useAuth();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState('Normal');
  const [submitted, setSubmitted] = useState(false);
  const live = getCollection<any>(`tickets__${user?.id || 'anon'}`, []);
  const tickets = live.length > 0 ? live : demoTickets;
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!subject.trim() || !message.trim()) {
      setError('Subject and message likhun, tahole team quickly help korte parbe.');
      tapHaptic('warning');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await submitSupportTicket({
        userId: user?.id || 'anon',
        ticketId: genId('TKT'),
        subject,
        message,
        priority,
      });
      setSubject('');
      setMessage('');
      setSubmitted(true);
      tapHaptic('success');
      setTimeout(() => setSubmitted(false), 3000);
    } catch {
      setError('Ticket submit kora jayni. Abar try korun.');
      tapHaptic('warning');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PremiumScreen>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: 90 }} showsVerticalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <AnimatedGradientButton label="" icon="arrow-back" variant="secondary" onPress={() => router.back()} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontSize: 27, fontWeight: '900' }}>Support Center</Text>
              <Text style={{ color: colors.textSecondary, marginTop: 4 }}>Payment, request, delivery, and account help.</Text>
            </View>
          </View>

          <LiquidGlassCard glow style={{ marginTop: spacing.lg }}>
            <AnimatedStatusBadge label="Ticket-first support" color={ux.gold} icon="chatbubbles" />
            <Text style={{ color: colors.text, fontSize: 21, fontWeight: '900', marginTop: spacing.sm }}>Need help?</Text>
            <Text style={{ color: colors.textSecondary, marginTop: 6, lineHeight: 20 }}>
              Ticket submit korun. Admin response and ticket status ekhanei update hobe. Payment verification niye issue thakle transaction ID mention korun.
            </Text>
          </LiquidGlassCard>

          <SectionTitle title="New Support Ticket" subtitle="Clear subject + details dile faster response paben." />
          <View style={{ gap: 10 }}>
            <PremiumInput value={subject} onChangeText={setSubject} placeholder="Example: Payment proof verify hoyni" />
            <CategoryChips items={priorities} active={priority} onChange={setPriority} />
            <PremiumInput value={message} onChangeText={setMessage} multiline placeholder="Details likhun. Payment issue hole sender number + Txn ID add korun." style={{ minHeight: 110 }} />
          </View>

          {error ? <Text style={{ color: colors.red, fontWeight: '800', marginTop: spacing.md }}>{error}</Text> : null}
          <AnimatedGradientButton label={submitting ? 'Submitting...' : 'Submit Ticket'} icon="send" onPress={submit} disabled={submitting} style={{ marginTop: spacing.lg }} />
          {submitted ? <View style={{ marginTop: spacing.md }}><SuccessPulse label="Ticket submitted - team reply korbe" /></View> : null}

          <SectionTitle title="My Tickets" subtitle="Admin response and status history." />
          <View style={{ gap: 10 }}>
            {tickets.length ? tickets.map((ticket: any, index: number) => {
              const meta = ticketStatusLabel(ticket.status);
              return (
                <LiquidGlassCard key={ticket.id || index}>
                  <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: colors.text, fontWeight: '900' }}>{ticket.subject}</Text>
                      <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 4 }}>Priority: {ticket.priority || 'Normal'}</Text>
                    </View>
                    <AnimatedStatusBadge label={meta.label} color={meta.color} />
                  </View>
                  {ticket.admin_response ? <Text style={{ color: colors.textSecondary, marginTop: spacing.sm }}>Admin: {ticket.admin_response}</Text> : <Text style={{ color: colors.textMuted, marginTop: spacing.sm }}>Admin response pending.</Text>}
                </LiquidGlassCard>
              );
            }) : (
              <EmptyStatePro title="No tickets yet" subtitle="Problem hole ticket create korun. Team status update korbe." />
            )}
          </View>

          <SectionTitle title="FAQ" subtitle="Common DhandaBuzz questions." />
          <View style={{ gap: 8 }}>
            {faqs.map((faq, index) => (
              <LiquidGlassCard key={index}>
                <Text style={{ color: colors.text, fontWeight: '900' }}>{faq.q}</Text>
                <Text style={{ color: colors.textSecondary, marginTop: 6, lineHeight: 18 }}>{faq.a}</Text>
              </LiquidGlassCard>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </PremiumScreen>
  );
}

export default function Support() {
  return <AuthGuard><SupportInner /></AuthGuard>;
}
