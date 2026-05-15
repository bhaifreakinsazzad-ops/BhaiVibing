import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Logo from './components/Logo';
import { spacing } from './constants/theme';
import { AnimatedGradientButton, LiquidGlassCard, PremiumScreen, ProgressRing, SuccessPulse, tapHaptic, ux } from './components/ui/core';

const { width } = Dimensions.get('window');
const KEY = 'dhandabuzz_v6_onboarding_done';

const slides = [
  {
    title: 'AI diye Business shuru korun',
    subtitle: 'Name, offer, content, ad copy, funnel brief - sob ek AI command center theke.',
    cta: 'Start Building',
    icon: 'sparkles' as const,
    action: '/signup',
  },
  {
    title: 'Lead, Customer, Follow-up - sob ek jaygay',
    subtitle: 'Customer Follow-up Center diye lead pipeline, note, task, next action track korun.',
    cta: 'Manage Growth',
    icon: 'people' as const,
    action: '/crm',
  },
  {
    title: 'Local Payment + Expert Delivery',
    subtitle: 'Manual MFS payment proof, admin verification, then project active. Auto-verified claim nei.',
    cta: 'Enter DhandaBuzz',
    icon: 'shield-checkmark' as const,
    action: '/dashboard',
  },
];

export default function Onboarding() {
  const [index, setIndex] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((done) => {
      if (done === 'yes') router.replace('/dashboard' as any);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1800, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 1800, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const finish = async (path: string) => {
    tapHaptic('success');
    await AsyncStorage.setItem(KEY, 'yes').catch(() => {});
    router.replace(path as any);
  };

  const next = () => {
    if (index === slides.length - 1) return finish(slides[index].action);
    const nextIndex = index + 1;
    setIndex(nextIndex);
    scrollRef.current?.scrollTo({ x: nextIndex * width, animated: true });
    tapHaptic('light');
  };

  return (
    <PremiumScreen>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={styles.topbar}>
          <Logo size="sm" />
          <TouchableOpacity onPress={() => finish('/dashboard')} style={styles.skip}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(event) => setIndex(Math.round(event.nativeEvent.contentOffset.x / width))}
        >
          {slides.map((slide, slideIndex) => (
            <View key={slide.title} style={styles.slide}>
              <LiquidGlassCard glow style={styles.heroCard}>
                <Animated.View style={[styles.orb, { transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1.08] }) }] }]}>
                  <LinearGradient colors={[ux.emerald, ux.teal, ux.gold]} style={styles.orbGradient}>
                    <Ionicons name={slide.icon} size={42} color="#03120C" />
                  </LinearGradient>
                </Animated.View>
                <View style={styles.stack}>
                  {[0, 1, 2].map((n) => (
                    <Animated.View key={n} style={[styles.stackCard, { transform: [{ translateY: pulse.interpolate({ inputRange: [0, 1], outputRange: [n * 8, n * 8 - 6] }) }, { rotate: `${(n - 1) * 4}deg` }] }]} />
                  ))}
                </View>
                <Text style={styles.kicker}>DhandaBuzz Command Center</Text>
                <Text style={styles.title}>{slide.title}</Text>
                <Text style={styles.subtitle}>{slide.subtitle}</Text>
                {slideIndex === 2 ? <SuccessPulse label="Verification stays manual" /> : null}
              </LiquidGlassCard>
            </View>
          ))}
        </ScrollView>

        <View style={styles.bottom}>
          <View style={styles.dots}>
            {slides.map((slide, i) => (
              <TouchableOpacity
                key={slide.title}
                onPress={() => {
                  setIndex(i);
                  scrollRef.current?.scrollTo({ x: i * width, animated: true });
                }}
                style={[styles.dot, i === index && styles.dotActive]}
              />
            ))}
          </View>
          <View style={styles.actionRow}>
            <ProgressRing value={Math.round(((index + 1) / slides.length) * 100)} label="Setup" />
            <AnimatedGradientButton label={slides[index].cta} icon="arrow-forward" onPress={next} style={{ flex: 1 }} />
          </View>
        </View>
      </SafeAreaView>
    </PremiumScreen>
  );
}

const styles = StyleSheet.create({
  topbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
  skip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: ux.border, backgroundColor: 'rgba(255,255,255,0.04)' },
  skipText: { color: '#CDEADE', fontWeight: '800', fontSize: 12 },
  slide: { width, paddingHorizontal: spacing.xl, justifyContent: 'center' },
  heroCard: { minHeight: 500, justifyContent: 'center' },
  orb: { alignSelf: 'center', width: 118, height: 118, borderRadius: 59, marginBottom: spacing.xl },
  orbGradient: { flex: 1, borderRadius: 59, alignItems: 'center', justifyContent: 'center' },
  stack: { height: 92, marginBottom: spacing.xl, alignItems: 'center', justifyContent: 'center' },
  stackCard: { position: 'absolute', width: width - 110, height: 72, borderRadius: 18, borderWidth: 1, borderColor: ux.border, backgroundColor: 'rgba(255,255,255,0.07)' },
  kicker: { color: ux.gold, fontSize: 12, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0, marginBottom: 8 },
  title: { color: '#F3FFF8', fontSize: 31, lineHeight: 38, fontWeight: '900', letterSpacing: 0 },
  subtitle: { color: '#9AB5A5', fontSize: 14, lineHeight: 21, marginTop: spacing.md, marginBottom: spacing.lg },
  bottom: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl, gap: spacing.lg },
  dots: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.22)' },
  dotActive: { width: 28, backgroundColor: ux.emerald },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
