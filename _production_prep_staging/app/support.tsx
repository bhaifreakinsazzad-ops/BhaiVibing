import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from './constants/theme';
import { demoTickets, faqs } from './constants/data';
import AuthGuard from './components/AuthGuard';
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
    if (!subject || !message) {
      setError('Subject এবং Message দিন।');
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
      setTimeout(() => setSubmitted(false), 3000);
    } catch {
      setError('Ticket submit করা যায়নি। আবার চেষ্টা করুন।');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Support</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: 60 }}>
        <Text style={styles.sectionTitle}>Quick Contact</Text>
        <View style={styles.contactRow}>
          <ContactPill icon="logo-whatsapp" color="#25D366" label="WhatsApp" sub="017XXXXXXXX" />
          <ContactPill icon="mail" color="#3B82F6" label="Email" sub="support@dhandabuzz.com" />
          <ContactPill icon="logo-facebook" color="#1877F2" label="Messenger" sub="fb.com/dhandabuzz" />
        </View>

        <Text style={[styles.sectionTitle, { marginTop: spacing.xxl }]}>New Support Ticket</Text>
        <Text style={styles.label}>Subject</Text>
        <TextInput style={styles.input} value={subject} onChangeText={setSubject} placeholder="যেমন: Payment verify হয়নি" placeholderTextColor={colors.textMuted} />

        <Text style={styles.label}>Priority</Text>
        <View style={styles.priorityRow}>
          {priorities.map((p) => (
            <TouchableOpacity key={p} style={[styles.priChip, priority === p && styles.priChipActive]} onPress={() => setPriority(p)}>
              <Text style={[styles.priText, priority === p && styles.priTextActive]}>{p}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Message</Text>
        <TextInput
          style={[styles.input, { minHeight: 100, textAlignVertical: 'top' }]}
          value={message}
          onChangeText={setMessage}
          multiline
          placeholder="বিস্তারিত লিখুন..."
          placeholderTextColor={colors.textMuted}
        />

        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        <TouchableOpacity style={[styles.submitBtn, submitting && { opacity: 0.7 }]} onPress={submit} disabled={submitting}>
          <Ionicons name="send" size={16} color="#04140C" />
          <Text style={styles.submitText}>{submitting ? 'Submitting...' : 'Submit Ticket'}</Text>
        </TouchableOpacity>
        {submitted && (
          <View style={styles.successBox}>
            <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
            <Text style={styles.successText}>Ticket submitted. আমরা শীঘ্রই reply করবো।</Text>
          </View>
        )}

        <Text style={[styles.sectionTitle, { marginTop: spacing.xxl }]}>My Tickets</Text>
        <View style={{ gap: 10, marginTop: 10 }}>
          {tickets.map((t: any, i: number) => (
            <View key={t.id || i} style={styles.ticketCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.ticketTitle}>{t.subject}</Text>
                <Text style={styles.ticketSub}>Priority: {t.priority} · {ticketStatusLabel(t.status).label}</Text>
                {t.admin_response ? <Text style={styles.ticketAdmin}>Admin: {t.admin_response}</Text> : null}
              </View>
              <Text style={styles.ticketTime}>{t.date || (t.last_update || '').slice(0, 10)}</Text>
            </View>
          ))}
        </View>

        <Text style={[styles.sectionTitle, { marginTop: spacing.xxl }]}>FAQ</Text>
        <View style={{ gap: 8, marginTop: 10 }}>
          {faqs.map((f, i) => (
            <View key={i} style={styles.faqCard}>
              <Text style={styles.faqQ}>{f.q}</Text>
              <Text style={styles.faqA}>{f.a}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ContactPill({ icon, color, label, sub }: any) {
  return (
    <View style={[styles.contactPill, { borderColor: color + '55' }]}>
      <View style={[styles.contactIcon, { backgroundColor: color + '22' }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={styles.contactLabel}>{label}</Text>
      <Text style={styles.contactSub}>{sub}</Text>
    </View>
  );
}

export default function Support() {
  return <AuthGuard><SupportInner /></AuthGuard>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  sectionTitle: { color: colors.text, fontWeight: '800', fontSize: 17 },
  contactRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  contactPill: { flex: 1, backgroundColor: colors.card, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, alignItems: 'center' },
  contactIcon: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginBottom: 6 },
  contactLabel: { color: colors.text, fontSize: 11, fontWeight: '800' },
  contactSub: { color: colors.textMuted, fontSize: 9, marginTop: 2 },
  label: { color: colors.textSecondary, fontSize: 12, marginBottom: 6, marginTop: 12, fontWeight: '600' },
  input: { backgroundColor: colors.card, color: colors.text, paddingHorizontal: 14, paddingVertical: 12, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, fontSize: 14 },
  priorityRow: { flexDirection: 'row', gap: 6 },
  priChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  priChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  priText: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  priTextActive: { color: '#04140C' },
  submitBtn: { backgroundColor: colors.primary, paddingVertical: 12, borderRadius: radius.md, marginTop: spacing.lg, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 },
  submitText: { color: '#04140C', fontWeight: '800', fontSize: 14 },
  successBox: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10, padding: 10, backgroundColor: colors.primary + '22', borderRadius: 8 },
  successText: { color: colors.primary, fontSize: 12, fontWeight: '700' },
  ticketCard: { flexDirection: 'row', backgroundColor: colors.card, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, alignItems: 'center', gap: 8 },
  ticketTitle: { color: colors.text, fontWeight: '700', fontSize: 13 },
  ticketSub: { color: colors.textSecondary, fontSize: 11, marginTop: 2 },
  ticketAdmin: { color: colors.textMuted, fontSize: 10, marginTop: 4 },
  ticketTime: { color: colors.textMuted, fontSize: 10 },
  faqCard: { backgroundColor: colors.card, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border },
  faqQ: { color: colors.text, fontWeight: '700', fontSize: 13 },
  faqA: { color: colors.textSecondary, fontSize: 12, marginTop: 6, lineHeight: 18 },
  errorText: { color: colors.red, fontSize: 12, fontWeight: '700', marginTop: 10 },
});
