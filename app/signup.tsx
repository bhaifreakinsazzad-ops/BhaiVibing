import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from './constants/theme';
import Logo from './components/Logo';
import { useAuth } from './lib/auth';

export default function Signup() {
  const { signup } = useAuth();
  const params = useLocalSearchParams<{ redirect?: string }>();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [agree, setAgree] = useState(true);

  const redirectTo = useMemo(() => {
    const raw = Array.isArray(params.redirect) ? params.redirect[0] : params.redirect;
    return raw ? decodeURIComponent(String(raw)) : '/(tabs)/dashboard';
  }, [params.redirect]);

  const onSubmit = async () => {
    setErr('');
    if (!name || !email || !password) {
      setErr('নাম, ইমেইল এবং পাসওয়ার্ড দিন');
      return;
    }
    if (password.length < 6) {
      setErr('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে');
      return;
    }
    if (!agree) {
      setErr('Terms & Privacy মেনে নিন');
      return;
    }
    setLoading(true);
    const res = await signup(name.trim(), email.trim(), password, phone.trim() || undefined);
    setLoading(false);
    if (res.error) {
      setErr(res.error);
      return;
    }
    router.replace(redirectTo as any);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <Logo size="sm" />
            <View style={{ width: 24 }} />
          </View>

          <View style={styles.hero}>
            <View style={styles.iconWrap}>
              <Ionicons name="rocket" size={28} color={colors.primary} />
            </View>
            <Text style={styles.title}>Free Signup করুন</Text>
            <Text style={styles.subtitle}>মাত্র ১ মিনিটে account তৈরি করে full AI Generator access নিন</Text>

            <View style={styles.perks}>
              {[
                { i: 'sparkles', t: 'Full AI Content Generator' },
                { i: 'gift', t: '১০০ ফ্রি Maals Credits' },
                { i: 'flash', t: 'কোনো ক্রেডিট কার্ড দরকার নেই' },
              ].map((p, i) => (
                <View key={i} style={styles.perkRow}>
                  <Ionicons name={p.i as any} size={14} color={colors.primary} />
                  <Text style={styles.perkText}>{p.t}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.form}>
            <Text style={styles.label}>আপনার নাম</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="person-outline" size={18} color={colors.textMuted} />
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="যেমন: Rafiq Ahmed"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="words"
              />
            </View>

            <Text style={styles.label}>Email</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="mail-outline" size={18} color={colors.textMuted} />
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor={colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <Text style={styles.label}>Phone (Optional)</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="call-outline" size={18} color={colors.textMuted} />
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                placeholder="01XXXXXXXXX"
                placeholderTextColor={colors.textMuted}
                keyboardType="phone-pad"
              />
            </View>

            <Text style={styles.label}>Password</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="lock-closed-outline" size={18} color={colors.textMuted} />
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="কমপক্ষে ৬ অক্ষর"
                placeholderTextColor={colors.textMuted}
                secureTextEntry={!showPw}
                autoCapitalize="none"
              />
              <TouchableOpacity onPress={() => setShowPw(!showPw)}>
                <Ionicons name={showPw ? 'eye-off-outline' : 'eye-outline'} size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.checkRow} onPress={() => setAgree(!agree)}>
              <View style={[styles.checkbox, agree && { backgroundColor: colors.primary, borderColor: colors.primary }]}>{agree && <Ionicons name="checkmark" size={14} color="#04140C" />}</View>
              <Text style={styles.checkText}>
                আমি <Text style={{ color: colors.primary, fontWeight: '700' }}>Terms</Text> এবং{' '}
                <Text style={{ color: colors.primary, fontWeight: '700' }}>Privacy Policy</Text> মেনে নিচ্ছি
              </Text>
            </TouchableOpacity>

            {err ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color={colors.red} />
                <Text style={styles.errorText}>{err}</Text>
              </View>
            ) : null}

            <TouchableOpacity style={styles.submitBtn} onPress={onSubmit} disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#04140C" />
              ) : (
                <>
                  <Ionicons name="person-add" size={18} color="#04140C" />
                  <Text style={styles.submitText}>Account তৈরি করুন</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.linkBtn} onPress={() => router.replace('/login')}>
              <Text style={styles.linkBtnText}>
                আগে থেকে account আছে? <Text style={{ color: colors.primary, fontWeight: '800' }}>Login করুন</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  hero: { alignItems: 'center', paddingHorizontal: spacing.xl, paddingBottom: spacing.lg },
  iconWrap: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: colors.primary + '22',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: { color: colors.text, fontSize: 26, fontWeight: '900' },
  subtitle: { color: colors.textSecondary, fontSize: 13, marginTop: 6, textAlign: 'center', lineHeight: 19, paddingHorizontal: 10 },
  perks: { marginTop: spacing.md, gap: 6, alignSelf: 'stretch' },
  perkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.card,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  perkText: { color: colors.text, fontSize: 12, fontWeight: '600' },
  form: { paddingHorizontal: spacing.xl },
  label: { color: colors.textSecondary, fontSize: 12, marginBottom: 6, marginTop: 10, fontWeight: '600' },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  input: { flex: 1, color: colors.text, paddingVertical: 12, fontSize: 14 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14 },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: colors.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkText: { color: colors.textSecondary, fontSize: 12, flex: 1 },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.red + '22',
    padding: 10,
    borderRadius: 8,
    marginTop: 12,
  },
  errorText: { color: colors.red, fontSize: 13, flex: 1 },
  submitBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: radius.md,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: spacing.lg,
    shadowColor: colors.primary,
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 4,
  },
  submitText: { color: '#04140C', fontWeight: '800', fontSize: 15 },
  linkBtn: { alignItems: 'center', paddingVertical: 12 },
  linkBtnText: { color: colors.textSecondary, fontSize: 14 },
});
