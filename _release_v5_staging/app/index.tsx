import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from './constants/theme';
import { services, marketplaceItems, plans, paymentMethods, faqs } from './constants/data';
import Logo from './components/Logo';

const { width } = Dimensions.get('window');

export default function Landing() {
  const [openFaq, setOpenFaq] = React.useState<number | null>(0);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} style={{ backgroundColor: colors.bg }}>
        {/* Header */}
        <View style={styles.header}>
          <Logo size="md" />
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.iconBtn}>
              <Ionicons name="notifications-outline" size={20} color={colors.text} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.glowRing} />
          <Text style={styles.heroBrand}>DhandaBuzz</Text>
          <Text style={styles.heroBrandBn}>✦ ধান্দাবাজ ✦</Text>
          <Text style={styles.heroHeadline}>
            AI দিয়ে আপনার business launch,{'\n'}content, marketing আর digital{'\n'}service এক জায়গা থেকে করুন
          </Text>
          <Image
            source={{ uri: 'https://d64gsuwffb70l.cloudfront.net/6a035f5f5c1b760e43fa7788_1778606040812_2ac4c76d.png' }}
            style={styles.heroImg}
            resizeMode="contain"
          />

          <TouchableOpacity style={styles.ctaPrimary} onPress={() => router.push('/signup')}>
            <Ionicons name="person-add" size={18} color="#04140C" />
            <Text style={styles.ctaPrimaryText}>Free Signup করুন</Text>

          </TouchableOpacity>
          <TouchableOpacity style={styles.ctaSecondary} onPress={() => router.push('/service-request')}>
            <Ionicons name="people-outline" size={18} color={colors.text} />
            <Text style={styles.ctaSecondaryText}>Service Request দিন</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.ctaSecondary} onPress={() => router.push('/(tabs)/marketplace')}>
            <Ionicons name="cart-outline" size={18} color={colors.text} />
            <Text style={styles.ctaSecondaryText}>Marketplace দেখুন</Text>
          </TouchableOpacity>

          <Text style={styles.heroSubLabel}>সব কিছু এক জায়গায়</Text>
          <View style={styles.heroGrid}>
            <FeatureCard icon="sparkles" color="#10B981" title="AI Generator" subtitle="AI দিয়ে কন্টেন্ট" />
            <FeatureCard icon="briefcase" color="#A855F7" title="Service Request" subtitle="কাস্টম সার্ভিস" />
            <FeatureCard icon="phone-portrait" color="#3B82F6" title="Local Payment" subtitle="bKash/Nagad/Rocket" />
            <FeatureCard icon="analytics" color="#FB923C" title="Progress Tracking" subtitle="রিয়েল-টাইম স্ট্যাটাস" />
          </View>
        </View>

        {/* Problem Section */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>সমস্যা চেনেন?</Text>
          <Text style={styles.sectionTitle}>Business শুরু করতে গিয়ে এই সব সমস্যায় পড়েন?</Text>
          <View style={{ gap: 10, marginTop: spacing.lg }}>
            {[
              { i: 'document-text', t: 'Content, ad copy, design লাগে কিন্তু কোথায় পাবেন?' },
              { i: 'globe', t: 'Website বা landing page বানানো কঠিন মনে হয়' },
              { i: 'shield-checkmark', t: 'Trusted agency খুঁজে পাওয়া কঠিন' },
              { i: 'eye-off', t: 'কাজের progress track করা যায় না' },
              { i: 'wallet', t: 'Payment করার পরে confusion হয়' },
            ].map((p, i) => (
              <View key={i} style={styles.problemRow}>
                <View style={styles.problemIcon}>
                  <Ionicons name={p.i as any} size={18} color={colors.red} />
                </View>
                <Text style={styles.problemText}>{p.t}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Solution / Three Paths */}
        <View style={[styles.section, { backgroundColor: colors.bgSecondary }]}>
          <Text style={[styles.sectionLabel, { color: colors.primary }]}>সমাধান এক জায়গায়</Text>
          <Text style={styles.sectionTitle}>তিনটি Path — যেটা আপনার দরকার</Text>

          <PathCard
            number="A"
            color="#10B981"
            title="Create with AI"
            titleBn="AI দিয়ে তৈরি করুন"
            items={['Business name', 'Tagline & Bio', 'Ad copy', 'Facebook post', 'Landing page copy', 'Offer idea']}
            cta="AI Generator চালু করুন"
            onPress={() => router.push('/generator')}
          />
          <PathCard
            number="B"
            color="#A855F7"
            title="Request Service"
            titleBn="সার্ভিস রিকোয়েস্ট দিন"
            items={['Website / Landing page', 'Facebook Ads', 'Creative design', 'Funnel setup', 'AI sales assistant', 'Business automation']}
            cta="Service Request দিন"
            onPress={() => router.push('/service-request')}
          />
          <PathCard
            number="C"
            color="#14B8A6"
            title="Buy Digital Products"
            titleBn="ডিজিটাল প্রোডাক্ট কিনুন"
            items={['AI Business Kits', 'Templates', 'Content packs', 'Creative packs', 'Funnel blueprints', 'Service packages']}
            cta="Marketplace দেখুন"
            onPress={() => router.push('/(tabs)/marketplace')}
          />
        </View>

        {/* How It Works */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>How It Works</Text>
          <Text style={styles.sectionTitle}>৬ স্টেপে শুরু করুন</Text>

          <View style={{ marginTop: spacing.lg, gap: 12 }}>
            {[
              { n: '1', t: 'Signup করুন', s: 'Free account তৈরি করুন মাত্র ১ মিনিটে', c: '#10B981' },
              { n: '2', t: 'AI Generator দিয়ে content বানান', s: 'Business name, ad copy, post সব AI দিয়ে', c: '#14B8A6' },
              { n: '3', t: 'Service বা Marketplace select করুন', s: 'যা দরকার বেছে নিন', c: '#3B82F6' },
              { n: '4', t: 'bKash/Nagad/Upay/Rocket এ payment', s: 'লোকাল MFS দিয়ে easy payment', c: '#A855F7' },
              { n: '5', t: 'Transaction ID submit করুন', s: 'Screenshot সহ submit করুন', c: '#FB923C' },
              { n: '6', t: 'Dashboard থেকে track করুন', s: 'Real-time status update', c: '#EC4899' },
            ].map((step, i) => (
              <View key={i} style={styles.stepRow}>
                <View style={[styles.stepNum, { backgroundColor: step.c + '22', borderColor: step.c }]}>
                  <Text style={[styles.stepNumText, { color: step.c }]}>{step.n}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.stepTitle}>{step.t}</Text>
                  <Text style={styles.stepSub}>{step.s}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Payment Trust */}
        <View style={[styles.section, { backgroundColor: colors.bgSecondary }]}>
          <Text style={[styles.sectionLabel, { color: colors.primary }]}>Local Payment Supported</Text>
          <Text style={styles.sectionTitle}>বাংলাদেশের সব MFS সাপোর্টেড</Text>
          <Text style={styles.sectionDesc}>
            Payment করার পর আপনার Transaction ID এবং screenshot submit করুন। আমাদের team verify করে আপনার order/request active করবে।
          </Text>

          <View style={{ marginTop: spacing.lg, gap: 10 }}>
            {paymentMethods.map((p) => (
              <View key={p.id} style={styles.paymentRow}>
                <View style={[styles.paymentLogo, { backgroundColor: p.color }]}>
                  <Text style={styles.paymentLogoText}>{p.logo}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.paymentName}>{p.name}</Text>
                  <Text style={styles.paymentNum}>{p.number}</Text>
                </View>
                <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
              </View>
            ))}
          </View>
        </View>

        {/* Featured Services */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Featured Services</Text>
          <Text style={styles.sectionTitle}>আমাদের জনপ্রিয় সার্ভিস</Text>

          <View style={{ marginTop: spacing.lg, gap: 12 }}>
            {services.slice(0, 6).map((s) => (
              <TouchableOpacity key={s.id} style={styles.serviceCard} onPress={() => router.push('/service-request')}>
                <View style={[styles.serviceIcon, { backgroundColor: s.color + '22' }]}>
                  <Ionicons name={s.icon as any} size={22} color={s.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.serviceTitle}>{s.title}</Text>
                  <Text style={styles.serviceDesc} numberOfLines={2}>{s.desc}</Text>
                  <View style={styles.serviceMetaRow}>
                    <Text style={[styles.servicePrice, { color: s.color }]}>{s.price}</Text>
                    <Text style={styles.servicePriceLabel}>{s.priceLabel}</Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Pricing Preview */}
        <View style={[styles.section, { backgroundColor: colors.bgSecondary }]}>
          <Text style={[styles.sectionLabel, { color: colors.primary }]}>Plans & Pricing</Text>
          <Text style={styles.sectionTitle}>সহজ BDT প্রাইসিং</Text>

          <View style={{ marginTop: spacing.lg, gap: 12 }}>
            {plans.map((p) => (
              <View key={p.name} style={[styles.planCard, p.recommended && styles.planCardRec]}>
                {p.recommended && (
                  <View style={styles.bestBadge}>
                    <Text style={styles.bestBadgeText}>Best Value</Text>
                  </View>
                )}
                <Text style={styles.planName}>{p.name}</Text>
                <View style={styles.planPriceRow}>
                  <Text style={[styles.planPrice, { color: p.color }]}>৳{p.price.toLocaleString()}</Text>
                  <Text style={styles.planPriceSub}>/মাস</Text>
                </View>
                <View style={{ gap: 6, marginTop: 8 }}>
                  {p.features.map((f, i) => (
                    <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Ionicons name="checkmark-circle" size={16} color={p.color} />
                      <Text style={styles.planFeature}>{f}</Text>
                    </View>
                  ))}
                </View>
                <TouchableOpacity
                  style={[styles.planBtn, { backgroundColor: p.color }]}
                  onPress={() => router.push('/payment')}
                >
                  <Text style={styles.planBtnText}>Buy Now</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

        {/* FAQ */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>FAQ</Text>
          <Text style={styles.sectionTitle}>সাধারণ প্রশ্ন</Text>

          <View style={{ marginTop: spacing.lg, gap: 10 }}>
            {faqs.map((f, i) => (
              <TouchableOpacity
                key={i}
                style={styles.faqCard}
                onPress={() => setOpenFaq(openFaq === i ? null : i)}
                activeOpacity={0.7}
              >
                <View style={styles.faqHead}>
                  <Text style={styles.faqQ}>{f.q}</Text>
                  <Ionicons
                    name={openFaq === i ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color={colors.primary}
                  />
                </View>
                {openFaq === i && <Text style={styles.faqA}>{f.a}</Text>}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Final CTA */}
        <View style={styles.finalCta}>
          <Text style={styles.finalTitle}>আজই Signup করুন</Text>
          <Text style={styles.finalDesc}>AI দিয়ে আপনার business content generate করুন — সম্পূর্ণ Free Trial।</Text>
          <TouchableOpacity style={styles.ctaPrimary} onPress={() => router.push('/(tabs)/dashboard')}>
            <Ionicons name="rocket" size={18} color="#04140C" />
            <Text style={styles.ctaPrimaryText}>Free Signup করুন</Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.trustRow}>
            <TrustItem icon="leaf" label="Bangladesh First" sub="Local Payments" />
            <TrustItem icon="shield-checkmark" label="Trusted & Verified" sub="Secure platform" />
            <TrustItem icon="flash" label="Fast Delivery" sub="দ্রুত ডেলিভারি" />
            <TrustItem icon="headset" label="24/7 Support" sub="সবসময় পাশে আছি" />
          </View>
          <View style={styles.footerBottom}>
            <Logo size="sm" />
            <Text style={styles.footerCopy}>© 2026 DhandaBuzz INC. সব অধিকার সংরক্ষিত।</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function FeatureCard({ icon, color, title, subtitle }: any) {
  return (
    <View style={[styles.featCard, { width: (width - spacing.xl * 2 - 10) / 2 }]}>
      <View style={[styles.featIcon, { backgroundColor: color + '22' }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={styles.featTitle}>{title}</Text>
      <Text style={styles.featSub}>{subtitle}</Text>
    </View>
  );
}

function PathCard({ number, color, title, titleBn, items, cta, onPress }: any) {
  return (
    <View style={[styles.pathCard, { borderColor: color + '44' }]}>
      <View style={styles.pathHead}>
        <View style={[styles.pathNum, { backgroundColor: color }]}>
          <Text style={styles.pathNumText}>{number}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.pathTitle}>{title}</Text>
          <Text style={[styles.pathTitleBn, { color }]}>{titleBn}</Text>
        </View>
      </View>
      <View style={{ marginTop: 10, gap: 6 }}>
        {items.map((it: string, i: number) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={[styles.dot, { backgroundColor: color }]} />
            <Text style={styles.pathItem}>{it}</Text>
          </View>
        ))}
      </View>
      <TouchableOpacity style={[styles.pathBtn, { backgroundColor: color }]} onPress={onPress}>
        <Text style={styles.pathBtnText}>{cta}</Text>
        <Ionicons name="arrow-forward" size={16} color="#04140C" />
      </TouchableOpacity>
    </View>
  );
}

function TrustItem({ icon, label, sub }: any) {
  return (
    <View style={styles.trustItem}>
      <Ionicons name={icon} size={20} color={colors.primary} />
      <Text style={styles.trustLabel}>{label}</Text>
      <Text style={styles.trustSub}>{sub}</Text>
    </View>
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
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerRight: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hero: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xxxl,
    alignItems: 'center',
    position: 'relative',
  },
  glowRing: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: colors.primary + '11',
    top: 60,
  },
  heroBrand: {
    color: colors.text,
    fontSize: 38,
    fontWeight: '900',
    letterSpacing: -1,
  },
  heroBrandBn: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: '700',
    marginTop: 2,
    marginBottom: spacing.lg,
  },
  heroHeadline: {
    color: colors.text,
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 26,
    marginBottom: spacing.lg,
    opacity: 0.9,
  },
  heroImg: { width: width - 80, height: 220, marginBottom: spacing.lg },
  ctaPrimary: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    width: '100%',
    justifyContent: 'center',
    marginBottom: 10,
    shadowColor: colors.primary,
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 4,
  },
  ctaPrimaryText: { color: '#04140C', fontWeight: '800', fontSize: 15 },
  ctaSecondary: {
    backgroundColor: colors.card,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    width: '100%',
    justifyContent: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  ctaSecondaryText: { color: colors.text, fontWeight: '700', fontSize: 15 },
  heroSubLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    alignSelf: 'flex-start',
    marginTop: spacing.lg,
    marginBottom: spacing.md,
    fontWeight: '600',
  },
  heroGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, width: '100%' },
  featCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  featIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  featTitle: { color: colors.text, fontWeight: '700', fontSize: 13 },
  featSub: { color: colors.textSecondary, fontSize: 11, marginTop: 2 },

  section: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxxl,
  },
  sectionLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  sectionTitle: { color: colors.text, fontSize: 24, fontWeight: '800', lineHeight: 32 },
  sectionDesc: { color: colors.textSecondary, fontSize: 14, lineHeight: 22, marginTop: 10 },

  problemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  problemIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.red + '22',
    justifyContent: 'center',
    alignItems: 'center',
  },
  problemText: { color: colors.text, fontSize: 14, flex: 1, lineHeight: 20 },

  pathCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    marginBottom: 12,
  },
  pathHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pathNum: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  pathNumText: { color: '#04140C', fontWeight: '900', fontSize: 16 },
  pathTitle: { color: colors.text, fontSize: 17, fontWeight: '800' },
  pathTitleBn: { fontSize: 13, fontWeight: '600', marginTop: 2 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  pathItem: { color: colors.textSecondary, fontSize: 13 },
  pathBtn: {
    marginTop: spacing.md,
    paddingVertical: 12,
    borderRadius: radius.md,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  pathBtnText: { color: '#04140C', fontWeight: '800', fontSize: 14 },

  stepRow: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.card,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  stepNum: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', borderWidth: 2 },
  stepNumText: { fontSize: 18, fontWeight: '900' },
  stepTitle: { color: colors.text, fontWeight: '700', fontSize: 14 },
  stepSub: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },

  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  paymentLogo: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  paymentLogoText: { color: '#fff', fontWeight: '900', fontSize: 18 },
  paymentName: { color: colors.text, fontWeight: '700', fontSize: 14 },
  paymentNum: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },

  serviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  serviceIcon: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  serviceTitle: { color: colors.text, fontWeight: '700', fontSize: 14 },
  serviceDesc: { color: colors.textSecondary, fontSize: 12, marginTop: 2, lineHeight: 16 },
  serviceMetaRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 6 },
  servicePrice: { fontSize: 14, fontWeight: '800' },
  servicePriceLabel: { color: colors.textMuted, fontSize: 11 },

  planCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    position: 'relative',
  },
  planCardRec: { borderColor: colors.accent, borderWidth: 2 },
  bestBadge: {
    position: 'absolute',
    top: -10,
    right: 16,
    backgroundColor: colors.accent,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  bestBadgeText: { color: '#04140C', fontWeight: '800', fontSize: 11 },
  planName: { color: colors.text, fontSize: 18, fontWeight: '800' },
  planPriceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4, marginTop: 6 },
  planPrice: { fontSize: 28, fontWeight: '900' },
  planPriceSub: { color: colors.textMuted, fontSize: 13 },
  planFeature: { color: colors.textSecondary, fontSize: 13 },
  planBtn: { marginTop: spacing.md, paddingVertical: 12, borderRadius: radius.md, alignItems: 'center' },
  planBtnText: { color: '#04140C', fontWeight: '800', fontSize: 14 },

  faqCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  faqHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  faqQ: { color: colors.text, fontWeight: '700', fontSize: 14, flex: 1 },
  faqA: { color: colors.textSecondary, fontSize: 13, marginTop: 10, lineHeight: 20 },

  finalCta: {
    margin: spacing.xl,
    padding: spacing.xxl,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.primary + '55',
    alignItems: 'center',
  },
  finalTitle: { color: colors.text, fontSize: 22, fontWeight: '900', textAlign: 'center' },
  finalDesc: {
    color: colors.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: spacing.lg,
    lineHeight: 20,
  },

  footer: {
    backgroundColor: colors.bgSecondary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  trustRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: spacing.xl,
  },
  trustItem: { alignItems: 'center', width: (width - 80) / 2, gap: 4 },
  trustLabel: { color: colors.text, fontWeight: '700', fontSize: 12 },
  trustSub: { color: colors.textMuted, fontSize: 10 },
  footerBottom: {
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    alignItems: 'center',
    gap: 8,
  },
  footerCopy: { color: colors.textMuted, fontSize: 11 },
});
