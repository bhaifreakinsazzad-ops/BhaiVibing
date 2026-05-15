import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from './constants/theme';
import Logo from './components/Logo';
import { useAuth } from './lib/auth';

export default function Login() {
  const { login } = useAuth();
  const params = useLocalSearchParams<{ redirect?: string }>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  const redirectTo = useMemo(() => {
    const raw = Array.isArray(params.redirect) ? params.redirect[0] : params.redirect;
    return raw ? decodeURIComponent(String(raw)) : '/(tabs)/dashboard';
  }, [params.redirect]);

  const onSubmit = async () => {
    setErr('');
    if (!email || !password) {
      setErr('ইমেইল এবং পাসওয়ার্ড দিন');
      return;
    }
    setLoading(true);
    const res = await login(email.trim(), password);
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
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <Logo size="sm" />
            <View style={{ width: 24 }} />
          </View>

          <View style={styles.hero}>
            <View style={styles.iconWrap}>
              <Ionicons name="log-in" size={30} color={colors.primary} />
            </View>
            <Text style={styles.title}>আবার স্বাগতম!</Text>
            <Text style={styles.subtitle}>লগইন করে আপনার DhandaBuzz অ্যাকাউন্টে ফিরে আসুন</Text>
          </View>

          <View style={styles.form}>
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

            <Text style={styles.label}>Password</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="lock-closed-outline" size={18} color={colors.textMuted} />
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="আপনার পাসওয়ার্ড"
                placeholderTextColor={colors.textMuted}
                secureTextEntry={!showPw}
                autoCapitalize="none"
              />
              <TouchableOpacity onPress={() => setShowPw(!showPw)}>
                <Ionicons name={showPw ? 'eye-off-outline' : 'eye-outline'} size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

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
                  <Ionicons name="log-in" size={18} color="#04140C" />
                  <Text style={styles.submitText}>Login করুন</Text>
                </>
              )}
            </TouchableOpacity>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>অথবা</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              style={styles.linkBtn}
              onPress={() =>
                router.replace({
                  pathname: '/signup',
                  params: redirectTo !== '/(tabs)/dashboard' ? { redirect: redirectTo } : undefined,
                } as any)
              }
            >
              <Text style={styles.linkBtnText}>
                নতুন? <Text style={{ color: colors.primary, fontWeight: '800' }}>Free Signup করুন</Text>
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Ionicons name="shield-checkmark" size={14} color={colors.primary} />
            <Text style={styles.footerText}>আপনার তথ্য সম্পূর্ণ নিরাপদ</Text>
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
  hero: { alignItems: 'center', paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.xxl },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: colors.primary + '22',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: { color: colors.text, fontSize: 26, fontWeight: '900' },
  subtitle: { color: colors.textSecondary, fontSize: 14, marginTop: 6, textAlign: 'center', lineHeight: 20 },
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
  divider: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: spacing.lg },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { color: colors.textMuted, fontSize: 12 },
  linkBtn: { alignItems: 'center', paddingVertical: 12 },
  linkBtnText: { color: colors.textSecondary, fontSize: 14 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: spacing.xl,
  },
  footerText: { color: colors.textMuted, fontSize: 12 },
});
