import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from './constants/theme';
import { industries, servicesOpts, budgets } from './constants/data';
import AuthGuard from './components/AuthGuard';
import { genId } from './lib/store';
import { useAuth } from './lib/auth';
import { submitServiceRequest } from './lib/data-store';

const contactMethods = ['Phone Call', 'WhatsApp', 'Messenger', 'Email'];

function ServiceRequestInner() {
  const { user } = useAuth();
  const params = useLocalSearchParams<{ title?: string; service?: string; notes?: string; business?: string }>();
  const [bizName, setBizName] = useState('GlowMart BD');
  const [industry, setIndustry] = useState(industries[0]);
  const [problem, setProblem] = useState('');
  const [service, setService] = useState(servicesOpts[0]);
  const [budget, setBudget] = useState(budgets[0]);
  const [deadline, setDeadline] = useState('15 June 2025');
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
    if (!bizName || !industry || !service || !budget) {
      setError('সব required field পূরণ করুন।');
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
      });
      setSubmitted({ id });
    } catch {
      setError('Request submit করা যায়নি। আবার চেষ্টা করুন।');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.successWrap}>
          <View style={styles.successIcon}><Ionicons name="checkmark" size={48} color="#04140C" /></View>
          <Text style={styles.successTitle}>রিকোয়েস্ট সাবমিট হয়েছে!</Text>
          <Text style={styles.successDesc}>আপনার Service Request team-এর কাছে পৌঁছেছে। শীঘ্রই আপনার সাথে যোগাযোগ করা হবে।</Text>
          <View style={styles.refCard}>
            <Text style={styles.refLabel}>Request ID</Text>
            <Text style={styles.refValue}>{submitted.id}</Text>
          </View>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => router.push('/(tabs)/requests')}>
            <Text style={styles.primaryBtnText}>View My Requests</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.primaryBtn, { backgroundColor: colors.accent, marginTop: 10 }]} onPress={() => router.push('/payment')}>
            <Text style={styles.primaryBtnText}>Proceed to Payment</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={24} color={colors.text} /></TouchableOpacity>
        <Text style={styles.headerTitle}>Service Request</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: 60 }}>
        <Text style={styles.label}>Business Name</Text>
        <TextInput style={styles.input} value={bizName} onChangeText={setBizName} placeholderTextColor={colors.textMuted} />

        <Text style={styles.label}>Industry</Text>
        <Picker options={industries} value={industry} onChange={setIndustry} />

        <Text style={styles.label}>Current Problem</Text>
        <TextInput style={[styles.input, { minHeight: 80, textAlignVertical: 'top' }]} value={problem} onChangeText={setProblem} multiline placeholder="আপনার সমস্যা লিখুন..." placeholderTextColor={colors.textMuted} />

        <Text style={styles.label}>Desired Service</Text>
        <Picker options={servicesOpts} value={service} onChange={setService} />

        <Text style={styles.label}>Budget Range (BDT)</Text>
        <Picker options={budgets} value={budget} onChange={setBudget} />

        <Text style={styles.label}>Deadline</Text>
        <TextInput style={styles.input} value={deadline} onChangeText={setDeadline} placeholderTextColor={colors.textMuted} />

        <Text style={styles.label}>References / Links</Text>
        <TextInput style={styles.input} value={refs} onChangeText={setRefs} placeholder="যেকোনো reference, FB page link..." placeholderTextColor={colors.textMuted} />

        <Text style={styles.label}>Preferred Contact Method</Text>
        <Picker options={contactMethods} value={contactMethod} onChange={setContactMethod} />

        <Text style={styles.label}>Contact Info</Text>
        <TextInput style={styles.input} value={contactInfo} onChangeText={setContactInfo} placeholder="01XXXXXXXXX / email" placeholderTextColor={colors.textMuted} />

        <Text style={styles.label}>Notes</Text>
        <TextInput style={[styles.input, { minHeight: 70, textAlignVertical: 'top' }]} value={notes} onChangeText={setNotes} multiline placeholderTextColor={colors.textMuted} />

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <TouchableOpacity style={[styles.submitBtn, submitting && { opacity: 0.7 }]} onPress={submit} disabled={submitting}>
          <Text style={styles.submitText}>{submitting ? 'Submitting...' : 'Submit Request'}</Text>
          <Ionicons name="arrow-forward" size={18} color="#04140C" />
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function ServiceRequest() {
  return <AuthGuard><ServiceRequestInner /></AuthGuard>;
}

function Picker({ options, value, onChange }: any) {
  const [open, setOpen] = useState(false);
  return (
    <View>
      <TouchableOpacity style={styles.dropdown} onPress={() => setOpen(!open)}>
        <Text style={styles.dropdownText}>{value}</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textSecondary} />
      </TouchableOpacity>
      {open && (
        <View style={styles.dropdownMenu}>
          {options.map((o: string) => (
            <TouchableOpacity key={o} style={styles.dropdownItem} onPress={() => { onChange(o); setOpen(false); }}>
              <Text style={[styles.dropdownItemText, value === o && { color: colors.primary }]}>{o}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  label: { color: colors.textSecondary, fontSize: 12, marginBottom: 6, marginTop: 12, fontWeight: '600' },
  input: { backgroundColor: colors.card, color: colors.text, paddingHorizontal: 14, paddingVertical: 12, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, fontSize: 14 },
  dropdown: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.card, paddingHorizontal: 14, paddingVertical: 12, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border },
  dropdownText: { color: colors.text, fontSize: 14, flex: 1 },
  dropdownMenu: { backgroundColor: colors.cardElevated, marginTop: 4, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border },
  dropdownItem: { paddingHorizontal: 14, paddingVertical: 10 },
  dropdownItemText: { color: colors.text, fontSize: 13 },
  submitBtn: { backgroundColor: colors.primary, paddingVertical: 14, borderRadius: radius.md, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: spacing.lg },
  submitText: { color: '#04140C', fontWeight: '800', fontSize: 15 },
  errorText: { color: colors.red, fontSize: 12, fontWeight: '700', marginTop: 10 },
  successWrap: { flex: 1, padding: spacing.xl, justifyContent: 'center', alignItems: 'center' },
  successIcon: { width: 100, height: 100, borderRadius: 50, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center', marginBottom: spacing.lg },
  successTitle: { color: colors.text, fontSize: 24, fontWeight: '900', textAlign: 'center' },
  successDesc: { color: colors.textSecondary, fontSize: 14, textAlign: 'center', marginTop: 10, lineHeight: 22 },
  refCard: { backgroundColor: colors.card, paddingVertical: spacing.md, paddingHorizontal: spacing.xl, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, marginTop: spacing.xl, alignItems: 'center' },
  refLabel: { color: colors.textMuted, fontSize: 11 },
  refValue: { color: colors.primary, fontSize: 16, fontWeight: '800', marginTop: 4 },
  primaryBtn: { backgroundColor: colors.primary, paddingVertical: 14, paddingHorizontal: 24, borderRadius: radius.md, marginTop: spacing.xl, width: '100%', alignItems: 'center' },
  primaryBtnText: { color: '#04140C', fontWeight: '800', fontSize: 15 },
});
