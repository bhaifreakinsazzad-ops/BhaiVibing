import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Alert, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from './constants/theme';
import AuthGuard from './components/AuthGuard';
import { generateContent, GeneratorResult } from './lib/ai';
import { pushItem, genId } from './lib/store';
import { useAuth } from './lib/auth';

const businessTypes = ['E-commerce Store', 'Service Business', 'Restaurant / Food', 'Beauty & Fashion', 'Education / Coaching', 'Tech Startup'];
const audiences = ['Young Adults (18-30)', 'Professionals (25-45)', 'Parents', 'Students', 'Business Owners', 'All Ages'];
const goals = ['Brand Awareness & Sales', 'Lead Generation', 'Sales Conversion', 'Customer Retention', 'Launch New Product'];
const tones = ['Friendly & Persuasive', 'Professional', 'Banglish Casual', 'Premium Luxury', 'Emotional Trust-based'];
const languages = ['Bangla', 'Banglish', 'English'];
const outputTypes = ['All 10 sections', 'Only Business Names', 'Only Ad Hooks', 'Only Facebook Posts'];

function GeneratorInner() {
  const { user, token } = useAuth();
  const [bizType, setBizType] = useState(businessTypes[0]);
  const [bizName, setBizName] = useState('');
  const [audience, setAudience] = useState(audiences[0]);
  const [district, setDistrict] = useState('Dhaka');
  const [product, setProduct] = useState('Skincare Products');
  const [goal, setGoal] = useState(goals[0]);
  const [tone, setTone] = useState(tones[0]);
  const [lang, setLang] = useState(languages[0]);
  const [outputType, setOutputType] = useState(outputTypes[0]);
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState<GeneratorResult | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState('');

  const generate = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await generateContent({
        businessType: bizType,
        businessName: bizName || undefined,
        audience,
        district,
        product,
        goal,
        tone,
        language: lang,
        outputType,
        sessionToken: token,
      });
      setOutput(result);
    } catch {
      setError('AI output generate করতে সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  const copy = (text: string) => {
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    Alert.alert('Copied', 'Text copied to clipboard.');
  };

  const copyAll = () => {
    if (!output) return;
    const all = output.sections.map((s) => `${s.label}\n${s.text}`).join('\n\n');
    copy(all);
  };

  const save = () => {
    if (!output) return;
    pushItem(
      `generations__${user?.id || 'anon'}`,
      { id: genId('GEN'), createdAt: new Date().toISOString(), result: output },
    );
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>AI Business Content Generator</Text>
        <TouchableOpacity onPress={() => Alert.alert('Tip', 'Output language বদল করলে আবার generate করুন।')}>
          <Ionicons name="help-circle-outline" size={22} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
        <Field label="Business Type">
          <Dropdown options={businessTypes} value={bizType} onChange={setBizType} />
        </Field>
        <Field label="Business Name (optional)">
          <TextInput value={bizName} onChangeText={setBizName} placeholder="যেমন: GlowMart BD" placeholderTextColor={colors.textMuted} style={styles.input} />
        </Field>
        <Field label="Target Audience">
          <Dropdown options={audiences} value={audience} onChange={setAudience} />
        </Field>
        <Field label="District / City">
          <TextInput value={district} onChangeText={setDistrict} placeholder="Dhaka, Chattogram..." placeholderTextColor={colors.textMuted} style={styles.input} />
        </Field>
        <Field label="Product / Service">
          <TextInput value={product} onChangeText={setProduct} placeholder="Skincare Products" placeholderTextColor={colors.textMuted} style={styles.input} />
        </Field>
        <Field label="Goal">
          <Dropdown options={goals} value={goal} onChange={setGoal} />
        </Field>
        <Field label="Tone">
          <Dropdown options={tones} value={tone} onChange={setTone} />
        </Field>
        <Field label="Output Language">
          <Dropdown options={languages} value={lang} onChange={setLang} />
        </Field>
        <Field label="Output Type">
          <Dropdown options={outputTypes} value={outputType} onChange={setOutputType} />
        </Field>

        <TouchableOpacity style={styles.genBtn} onPress={generate} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#04140C" />
          ) : (
            <>
              <Ionicons name="sparkles" size={18} color="#04140C" />
              <Text style={styles.genBtnText}>Generate Content ✨</Text>
            </>
          )}
        </TouchableOpacity>

        {output && (
          <View style={{ marginTop: spacing.xl }}>
            <Text style={styles.outputHead}>Generated Output</Text>
            <Text style={styles.outputSub}>{output.inputs.businessName || 'আপনার business'} এর জন্য তৈরি</Text>

            <View style={{ gap: 10, marginTop: spacing.md }}>
              {output.sections.map((o) => (
                <View key={o.key} style={styles.outCard}>
                  <View style={styles.outHead}>
                    <Text style={styles.outLabel}>{o.label}</Text>
                    <TouchableOpacity style={styles.copyBtn} onPress={() => copy(o.text)}>
                      <Ionicons name="copy-outline" size={13} color={colors.primary} />
                      <Text style={styles.copyText}>Copy</Text>
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.outText}>{o.text}</Text>
                </View>
              ))}
            </View>

            {savedNotice && (
              <View style={styles.savedNotice}>
                <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
                <Text style={styles.savedNoticeText}>Saved to your generations</Text>
              </View>
            )}

            <View style={{ gap: 10, marginTop: spacing.lg }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity style={[styles.actBtn, styles.actBtnGhost, { flex: 1 }]} onPress={save}>
                  <Ionicons name="bookmark-outline" size={16} color={colors.text} />
                  <Text style={[styles.actBtnText, { color: colors.text }]}>Save</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actBtn, styles.actBtnGhost, { flex: 1 }]} onPress={copyAll}>
                  <Ionicons name="copy-outline" size={16} color={colors.text} />
                  <Text style={[styles.actBtnText, { color: colors.text }]}>Copy All</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity style={[styles.actBtn, { backgroundColor: colors.accent }]} onPress={() => router.push('/service-request')}>
                <Ionicons name="people" size={16} color="#04140C" />
                <Text style={[styles.actBtnText, { color: '#04140C' }]}>Turn Into Service Request</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actBtn, styles.actBtnGhost]} onPress={() => router.push('/(tabs)/marketplace')}>
                <Ionicons name="storefront-outline" size={16} color={colors.text} />
                <Text style={[styles.actBtnText, { color: colors.text }]}>Create Marketplace Listing</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actBtn, { backgroundColor: colors.primary }]} onPress={() => router.push('/service-request')}>
                <Ionicons name="person" size={16} color="#04140C" />
                <Text style={[styles.actBtnText, { color: '#04140C' }]}>Request Human Review</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        {error && (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={16} color={colors.red} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export default function Generator() {
  return (
    <AuthGuard>
      <GeneratorInner />
    </AuthGuard>
  );
}

function Field({ label, children }: any) {
  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

function Dropdown({ options, value, onChange }: any) {
  const [open, setOpen] = useState(false);
  return (
    <View>
      <TouchableOpacity style={styles.dropdown} onPress={() => setOpen(!open)}>
        <Text style={styles.dropdownText}>{value}</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textSecondary} />
      </TouchableOpacity>
      {open && (
        <View style={styles.dropdownMenu}>
          {options.map((opt: string) => (
            <TouchableOpacity
              key={opt}
              style={styles.dropdownItem}
              onPress={() => {
                onChange(opt);
                setOpen(false);
              }}
            >
              <Text style={[styles.dropdownItemText, value === opt && { color: colors.primary }]}>{opt}</Text>
              {value === opt && <Ionicons name="checkmark" size={16} color={colors.primary} />}
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.xl, paddingVertical: spacing.md,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  headerTitle: { color: colors.text, fontSize: 16, fontWeight: '800', flex: 1, textAlign: 'center' },
  label: { color: colors.textSecondary, fontSize: 12, marginBottom: 6, fontWeight: '600' },
  input: {
    backgroundColor: colors.card, color: colors.text, paddingHorizontal: 14, paddingVertical: 12,
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, fontSize: 14,
  },
  dropdown: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: colors.card, paddingHorizontal: 14, paddingVertical: 12,
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
  },
  dropdownText: { color: colors.text, fontSize: 14 },
  dropdownMenu: {
    backgroundColor: colors.cardElevated, marginTop: 4, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border, overflow: 'hidden',
  },
  dropdownItem: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 10,
  },
  dropdownItemText: { color: colors.text, fontSize: 13 },
  genBtn: {
    backgroundColor: colors.primary, paddingVertical: 14, borderRadius: radius.md,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8,
    marginTop: spacing.md,
    shadowColor: colors.primary, shadowOpacity: 0.4, shadowRadius: 10, elevation: 4,
  },
  genBtnText: { color: '#04140C', fontWeight: '800', fontSize: 15 },
  outputHead: { color: colors.text, fontSize: 17, fontWeight: '800' },
  outputSub: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  outCard: {
    backgroundColor: colors.card, padding: spacing.md, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border,
  },
  outHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  outLabel: { color: colors.text, fontWeight: '700', fontSize: 13, flex: 1 },
  copyBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, backgroundColor: colors.primary + '22', borderRadius: 6 },
  copyText: { color: colors.primary, fontSize: 12, fontWeight: '700' },
  outText: { color: colors.textSecondary, fontSize: 13, lineHeight: 20 },
  actBtn: {
    paddingVertical: 12, borderRadius: radius.md, flexDirection: 'row',
    justifyContent: 'center', alignItems: 'center', gap: 8,
  },
  actBtnGhost: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  actBtnText: { fontWeight: '800', fontSize: 13 },
  savedNotice: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: colors.primary + '22', padding: 10, borderRadius: 8, marginTop: 12,
  },
  savedNoticeText: { color: colors.primary, fontSize: 12, fontWeight: '700' },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.red + '18',
    padding: 10,
    borderRadius: 8,
    marginTop: 12,
  },
  errorText: { color: colors.red, fontSize: 12, fontWeight: '700', flex: 1 },
});
