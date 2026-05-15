import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from '../constants/theme';
import { useAuth } from '../lib/auth';

export default function Profile() {
  const { user, logout, isAdmin } = useAuth();

  const initials = (user?.name || 'You')
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const confirmLogout = () => {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm('Logout করতে চান?')) {
        logout().then(() => router.replace('/login'));
      }
      return;
    }
    Alert.alert('Logout', 'আপনি কি Logout করতে চান?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/login');
        },
      },
    ]);
  };

  const menuItems: { icon: any; color: string; title: string; sub: string; route?: string; onPress?: () => void }[] = [
    { icon: 'person-circle', color: '#10B981', title: 'Account Info', sub: 'নাম, ইমেইল, ফোন' },
    { icon: 'card', color: '#3B82F6', title: 'Payment History', sub: 'সব পেমেন্ট দেখুন', route: '/payment-history' },
    { icon: 'card-outline', color: '#34D399', title: 'Founder 50 Smart Card', sub: 'Reserve / My Card / Benefits', route: '/smart-card' },
    { icon: 'briefcase', color: '#A855F7', title: 'My Requests', sub: 'সার্ভিস রিকোয়েস্ট দেখুন', route: '/(tabs)/requests' },
    { icon: 'pricetag', color: '#FACC15', title: 'Pricing & Plans', sub: 'Starter / Growth / Pro', route: '/pricing' },
    { icon: 'wallet', color: '#FB923C', title: 'Maals / Credits', sub: `৳${user?.maals_balance ?? 0} ব্যালেন্স` },
    { icon: 'headset', color: '#EC4899', title: 'Support', sub: 'Ticket open করুন বা help নিন', route: '/support' },
    ...(isAdmin
      ? [{ icon: 'shield-checkmark' as const, color: '#14B8A6', title: 'Admin Panel', sub: 'Requests / Payments / Listings', route: '/admin' }]
      : []),
    { icon: 'document-text', color: '#14B8A6', title: 'Terms & Privacy', sub: 'টার্মস এবং প্রাইভেসি পলিসি' },
    { icon: 'log-out', color: '#EF4444', title: 'Logout', sub: 'অ্যাকাউন্ট থেকে বের হন', onPress: confirmLogout },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
          <TouchableOpacity>
            <Ionicons name="settings-outline" size={22} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* User Card */}
        <View style={styles.userCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.userName}>{user?.name || 'Guest User'}</Text>
          <Text style={styles.userEmail}>{user?.email || 'guest@dhandabuzz.app'}</Text>
          <View style={styles.proBadge}>
            <Ionicons name="star" size={11} color="#04140C" />
            <Text style={styles.proBadgeText}>
              {(user?.plan || 'starter').toUpperCase()} Plan · Active
            </Text>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>0</Text>
              <Text style={styles.statLabel}>Generations</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statValue}>0</Text>
              <Text style={styles.statLabel}>Requests</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statValue}>৳{user?.maals_balance ?? 0}</Text>
              <Text style={styles.statLabel}>Credits</Text>
            </View>
          </View>
        </View>

        {/* Menu */}
        <View style={{ paddingHorizontal: spacing.xl, gap: 10 }}>
          {menuItems.map((m, i) => (
            <TouchableOpacity
              key={i}
              style={styles.menuItem}
              onPress={() => {
                if (m.onPress) m.onPress();
                else if (m.route) router.push(m.route as any);
              }}
            >
              <View style={[styles.menuIcon, { backgroundColor: m.color + '22' }]}>
                <Ionicons name={m.icon} size={20} color={m.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.menuTitle}>{m.title}</Text>
                <Text style={styles.menuSub}>{m.sub}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.version}>DhandaBuzz v1.0.0 · Made with care in Bangladesh</Text>
        <View style={{ height: 30 }} />
      </ScrollView>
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
  headerTitle: { color: colors.text, fontSize: 22, fontWeight: '800' },
  userCard: {
    margin: spacing.xl,
    padding: spacing.xl,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: { color: '#04140C', fontSize: 28, fontWeight: '900' },
  userName: { color: colors.text, fontSize: 20, fontWeight: '800' },
  userEmail: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  proBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    marginTop: 10,
  },
  proBadgeText: { color: '#04140C', fontWeight: '800', fontSize: 11 },
  statsRow: { flexDirection: 'row', marginTop: spacing.lg, width: '100%' },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { color: colors.text, fontWeight: '900', fontSize: 18 },
  statLabel: { color: colors.textMuted, fontSize: 11, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: colors.border },

  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  menuIcon: { width: 42, height: 42, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  menuTitle: { color: colors.text, fontWeight: '700', fontSize: 14 },
  menuSub: { color: colors.textSecondary, fontSize: 12, marginTop: 1 },

  version: { color: colors.textMuted, fontSize: 11, textAlign: 'center', marginTop: spacing.xl },
});
