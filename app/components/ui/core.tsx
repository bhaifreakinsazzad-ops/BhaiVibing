import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../../constants/theme';

type IconName = keyof typeof Ionicons.glyphMap;

export const ux = {
  bg: '#040A08',
  panel: 'rgba(13, 28, 23, 0.74)',
  panelStrong: 'rgba(18, 42, 33, 0.92)',
  border: 'rgba(90, 255, 198, 0.20)',
  emerald: '#16F2A6',
  teal: '#17D8D0',
  gold: '#F7D774',
  shadow: '#10B981',
};

export function tapHaptic(kind: 'light' | 'success' | 'warning' = 'light') {
  if (Platform.OS === 'web') return;
  if (kind === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  else if (kind === 'warning') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
  else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

export function usePulse(duration = 2200) {
  const value = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(value, { toValue: 1, duration, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(value, { toValue: 0, duration, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [duration, value]);
  return value;
}

export function PremiumScreen({ children }: React.PropsWithChildren) {
  const pulse = usePulse(3600);
  const glowA = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.18, 0.42] });
  const glowB = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.34, 0.12] });
  return (
    <View style={styles.screen}>
      <LinearGradient colors={['#040806', '#071511', '#06120F']} style={StyleSheet.absoluteFill} />
      <Animated.View pointerEvents="none" style={[styles.aura, styles.auraTop, { opacity: glowA, transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.18] }) }] }]} />
      <Animated.View pointerEvents="none" style={[styles.aura, styles.auraBottom, { opacity: glowB, transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1.12, 0.96] }) }] }]} />
      {children}
    </View>
  );
}

export function LiquidGlassCard({ children, style, glow = false }: React.PropsWithChildren<{ style?: any; glow?: boolean }>) {
  const pulse = usePulse(2600);
  const shadowOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.1, 0.36] });
  return (
    <Animated.View style={[styles.glassWrap, glow && { shadowOpacity }, style]}>
      <BlurView intensity={Platform.OS === 'web' ? 24 : 34} tint="dark" style={styles.blur}>
        <LinearGradient colors={['rgba(29, 64, 51, 0.82)', 'rgba(9, 22, 18, 0.78)']} style={StyleSheet.absoluteFill} />
        {children}
      </BlurView>
    </Animated.View>
  );
}

export function PressScale({ children, onPress, style, disabled }: React.PropsWithChildren<{ onPress?: () => void; style?: any; disabled?: boolean }>) {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <Pressable
      disabled={disabled}
      onPressIn={() => Animated.spring(scale, { toValue: 0.965, useNativeDriver: true, speed: 22, bounciness: 6 }).start()}
      onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 18, bounciness: 8 }).start()}
      onPress={() => {
        tapHaptic('light');
        onPress?.();
      }}
    >
      <Animated.View style={[style, { transform: [{ scale }], opacity: disabled ? 0.5 : 1 }]}>{children}</Animated.View>
    </Pressable>
  );
}

export function AnimatedGradientButton({ label, icon, onPress, variant = 'primary', disabled, style }: { label: string; icon?: IconName; onPress?: () => void; variant?: 'primary' | 'secondary' | 'ghost'; disabled?: boolean; style?: any }) {
  const pulse = usePulse(1900);
  const shine = pulse.interpolate({ inputRange: [0, 1], outputRange: [-40, 160] });
  const gradient = variant === 'primary' ? [ux.emerald, ux.teal, ux.gold] : ['rgba(28,58,47,0.96)', 'rgba(12,25,21,0.96)'];
  return (
    <PressScale onPress={onPress} disabled={disabled} style={[styles.buttonShell, style]}>
      <LinearGradient colors={gradient as any} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.button, variant !== 'primary' && styles.buttonSecondary]}>
        <Animated.View pointerEvents="none" style={[styles.buttonShine, { transform: [{ translateX: shine }] }]} />
        {icon ? <Ionicons name={icon} size={16} color={variant === 'primary' ? '#03120C' : ux.emerald} /> : null}
        <Text style={[styles.buttonText, variant !== 'primary' && { color: colors.text }]}>{label}</Text>
      </LinearGradient>
    </PressScale>
  );
}

export function AnimatedStatusBadge({ label, color = ux.emerald, icon }: { label: string; color?: string; icon?: IconName }) {
  const pulse = usePulse(1600);
  return (
    <Animated.View style={[styles.statusBadge, { borderColor: color + '66', opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.82, 1] }) }]}>
      {icon ? <Ionicons name={icon} size={11} color={color} /> : null}
      <Text style={[styles.statusText, { color }]}>{label}</Text>
    </Animated.View>
  );
}

export function InteractiveMetricCard({ icon, label, value, sub, color = ux.emerald, onPress }: { icon: IconName; label: string; value: number | string; sub?: string; color?: string; onPress?: () => void }) {
  const [display, setDisplay] = useState(typeof value === 'number' ? 0 : value);
  useEffect(() => {
    if (typeof value !== 'number') return;
    const start = Date.now();
    const timer = setInterval(() => {
      const progress = Math.min(1, (Date.now() - start) / 650);
      setDisplay(Math.round(value * progress));
      if (progress === 1) clearInterval(timer);
    }, 24);
    return () => clearInterval(timer);
  }, [value]);
  return (
    <PressScale onPress={onPress} style={styles.metric}>
      <LiquidGlassCard glow style={{ flex: 1 }}>
        <View style={[styles.iconBubble, { backgroundColor: color + '1E' }]}>
          <Ionicons name={icon} size={18} color={color} />
        </View>
        <Text style={styles.metricValue}>{display}</Text>
        <Text style={styles.metricLabel}>{label}</Text>
        {sub ? <Text style={styles.smallMuted}>{sub}</Text> : null}
      </LiquidGlassCard>
    </PressScale>
  );
}

export function SwipeActionCard({ title, subtitle, icon = 'flash', color = ux.emerald, onPress, rightLabel }: { title: string; subtitle?: string; icon?: IconName; color?: string; onPress?: () => void; rightLabel?: string }) {
  return (
    <PressScale onPress={onPress} style={styles.swipeCard}>
      <LiquidGlassCard glow>
        <View style={styles.row}>
          <View style={[styles.iconBubble, { backgroundColor: color + '22' }]}>
            <Ionicons name={icon} size={18} color={color} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{title}</Text>
            {subtitle ? <Text style={styles.cardSub}>{subtitle}</Text> : null}
          </View>
          {rightLabel ? <AnimatedStatusBadge label={rightLabel} color={color} /> : <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />}
        </View>
      </LiquidGlassCard>
    </PressScale>
  );
}

export function InteractiveTimeline({ steps, activeIndex = 0 }: { steps: { title: string; sub?: string; icon?: IconName }[]; activeIndex?: number }) {
  return (
    <View style={styles.timeline}>
      {steps.map((step, index) => {
        const active = index <= activeIndex;
        return (
          <View key={`${step.title}-${index}`} style={styles.timelineRow}>
            <View style={[styles.timelineDot, active && { backgroundColor: ux.emerald, borderColor: ux.emerald }]}>
              <Ionicons name={(step.icon || (active ? 'checkmark' : 'ellipse-outline')) as IconName} size={10} color={active ? '#03120C' : colors.textMuted} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { fontSize: 12 }]}>{step.title}</Text>
              {step.sub ? <Text style={styles.smallMuted}>{step.sub}</Text> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

export function AIToolCard({ title, category, description, icon = 'sparkles', onGenerate, onExpert }: { title: string; category: string; description: string; icon?: IconName; onGenerate?: () => void; onExpert?: () => void }) {
  return (
    <LiquidGlassCard glow style={styles.toolCard}>
      <View style={styles.row}>
        <View style={[styles.iconBubble, { backgroundColor: ux.teal + '22' }]}>
          <Ionicons name={icon} size={18} color={ux.teal} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>{title}</Text>
          <Text style={styles.smallMuted}>{category}</Text>
        </View>
      </View>
      <Text style={styles.cardSub}>{description}</Text>
      <View style={styles.actionRow}>
        <AnimatedGradientButton label="AI Generate" icon="sparkles" onPress={onGenerate} style={{ flex: 1 }} />
        <AnimatedGradientButton label="Expert" icon="people" variant="secondary" onPress={onExpert} style={{ flex: 1 }} />
      </View>
    </LiquidGlassCard>
  );
}

export function PaymentMethodCard({ name, number, logo, color = ux.emerald, selected, onPress }: { name: string; number: string; logo?: string; color?: string; selected?: boolean; onPress?: () => void }) {
  return (
    <PressScale onPress={onPress}>
      <LiquidGlassCard glow={selected} style={[selected && { borderColor: color + 'AA' }]}>
        <View style={styles.row}>
          <LinearGradient colors={[color, ux.teal]} style={styles.paymentLogo}>
            <Text style={styles.paymentLogoText}>{logo || name.charAt(0)}</Text>
          </LinearGradient>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{name}</Text>
            <Text style={styles.cardSub}>{number} - Personal</Text>
          </View>
          {selected ? <Ionicons name="checkmark-circle" size={22} color={color} /> : <Ionicons name="ellipse-outline" size={20} color={colors.textMuted} />}
        </View>
      </LiquidGlassCard>
    </PressScale>
  );
}

export function DepartmentServiceCard({ title, description, price, timeline, deliverables, onAI, onExpert, aiLabel = 'AI Generate', expertLabel = 'Request Expert' }: { title: string; description: string; price: string; timeline: string; deliverables: string[]; onAI?: () => void; onExpert?: () => void; aiLabel?: string; expertLabel?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <LiquidGlassCard glow style={{ marginBottom: spacing.md }}>
      <PressScale onPress={() => setOpen((v) => !v)}>
        <View style={styles.row}>
          <View style={[styles.iconBubble, { backgroundColor: ux.gold + '20' }]}>
            <Ionicons name="layers" size={18} color={ux.gold} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{title}</Text>
            <Text style={styles.cardSub}>{description}</Text>
          </View>
          <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textSecondary} />
        </View>
      </PressScale>
      <View style={styles.priceRow}>
        <AnimatedStatusBadge label={price} color={ux.emerald} />
        <AnimatedStatusBadge label={timeline} color={ux.gold} />
      </View>
      {open ? (
        <View style={{ marginTop: spacing.sm }}>
          {deliverables.map((item) => (
            <View key={item} style={styles.deliverable}>
              <Ionicons name="checkmark-circle" size={13} color={ux.emerald} />
              <Text style={styles.smallMuted}>{item}</Text>
            </View>
          ))}
        </View>
      ) : null}
      <View style={styles.actionRow}>
        <AnimatedGradientButton label={aiLabel} icon="sparkles" onPress={onAI} style={{ flex: 1 }} />
        <AnimatedGradientButton label={expertLabel} icon="briefcase" variant="secondary" onPress={onExpert} style={{ flex: 1 }} />
      </View>
    </LiquidGlassCard>
  );
}

export function CRMLeadCard({ name, source, status, budget, followUp, onPress }: { name: string; source?: string; status: string; budget?: string; followUp?: string; onPress?: () => void }) {
  return (
    <SwipeActionCard
      title={name}
      subtitle={[source, budget, followUp ? `Follow-up ${followUp}` : ''].filter(Boolean).join(' · ')}
      icon="person"
      color={status.toLowerCase().includes('paid') ? ux.emerald : ux.teal}
      rightLabel={status}
      onPress={onPress}
    />
  );
}

export function FloatingActionOrb({ icon = 'add', label, onPress }: { icon?: IconName; label?: string; onPress?: () => void }) {
  const pulse = usePulse(1500);
  return (
    <PressScale onPress={onPress} style={styles.orbWrap}>
      <Animated.View style={[styles.orbGlow, { opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.75] }) }]} />
      <LinearGradient colors={[ux.emerald, ux.teal, ux.gold]} style={styles.orb}>
        <Ionicons name={icon} size={24} color="#03120C" />
        {label ? <Text style={styles.orbText}>{label}</Text> : null}
      </LinearGradient>
    </PressScale>
  );
}

export function SuccessPulse({ label = 'Success' }: { label?: string }) {
  const pulse = usePulse(900);
  return (
    <Animated.View style={[styles.success, { transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1.04] }) }] }]}>
      <Ionicons name="checkmark-circle" size={18} color={ux.emerald} />
      <Text style={styles.successText}>{label}</Text>
    </Animated.View>
  );
}

export function LoadingSkeleton() {
  const pulse = usePulse(900);
  const opacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.28, 0.82] });
  return (
    <LiquidGlassCard>
      {[120, 220, 180].map((width, idx) => (
        <Animated.View key={idx} style={[styles.skeleton, { width, opacity }]} />
      ))}
    </LiquidGlassCard>
  );
}

export function EmptyStatePro({ title, subtitle, actionLabel, onAction, icon = 'sparkles' }: { title: string; subtitle: string; actionLabel?: string; onAction?: () => void; icon?: IconName }) {
  return (
    <LiquidGlassCard glow style={{ alignItems: 'flex-start' }}>
      <View style={[styles.iconBubble, { width: 44, height: 44 }]}>
        <Ionicons name={icon} size={22} color={ux.emerald} />
      </View>
      <Text style={[styles.cardTitle, { marginTop: spacing.sm }]}>{title}</Text>
      <Text style={styles.cardSub}>{subtitle}</Text>
      {actionLabel ? <AnimatedGradientButton label={actionLabel} icon="flash" onPress={onAction} style={{ marginTop: spacing.md }} /> : null}
    </LiquidGlassCard>
  );
}

export function PremiumBottomSheet({ visible, title, children, onClose }: React.PropsWithChildren<{ visible: boolean; title: string; onClose: () => void }>) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.modalShade} onPress={onClose}>
        <Pressable style={styles.sheet}>
          <View style={styles.sheetHandle} />
          <View style={styles.row}>
            <Text style={[styles.cardTitle, { flex: 1, fontSize: 16 }]}>{title}</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>{children}</ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export function ProgressRing({ value, label }: { value: number; label?: string }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <View style={styles.ring}>
      <Text style={styles.ringValue}>{clamped}%</Text>
      {label ? <Text style={styles.smallMuted}>{label}</Text> : null}
    </View>
  );
}

export function PremiumInput(props: React.ComponentProps<typeof TextInput>) {
  return <TextInput {...props} placeholderTextColor={props.placeholderTextColor || colors.textMuted} style={[styles.input, props.style]} />;
}

export function CategoryChips({ items, active, onChange }: { items: string[]; active: string; onChange: (value: string) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: spacing.sm }}>
      {items.map((item) => (
        <PressScale key={item} onPress={() => onChange(item)}>
          <LinearGradient colors={active === item ? [ux.emerald, ux.teal] : ['rgba(25,52,43,0.96)', 'rgba(12,26,22,0.92)']} style={styles.chip}>
            <Text style={[styles.chipText, active === item && { color: '#03120C' }]}>{item}</Text>
          </LinearGradient>
        </PressScale>
      ))}
    </ScrollView>
  );
}

export function SectionTitle({ title, subtitle, action, onAction }: { title: string; subtitle?: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionHead}>
      <View style={{ flex: 1 }}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {subtitle ? <Text style={styles.sectionSub}>{subtitle}</Text> : null}
      </View>
      {action ? (
        <TouchableOpacity onPress={onAction} style={styles.sectionAction}>
          <Text style={styles.sectionActionText}>{action}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: ux.bg, overflow: 'hidden' },
  aura: { position: 'absolute', width: 260, height: 260, borderRadius: 130, backgroundColor: ux.emerald },
  auraTop: { top: -90, right: -80 },
  auraBottom: { bottom: -120, left: -80, backgroundColor: ux.teal },
  glassWrap: { borderRadius: radius.xl, overflow: 'hidden', borderWidth: 1, borderColor: ux.border, shadowColor: ux.shadow, shadowOffset: { width: 0, height: 16 }, shadowRadius: 24, elevation: 8 },
  blur: { padding: spacing.md, minHeight: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  buttonShell: { borderRadius: radius.full, overflow: 'hidden' },
  button: { minHeight: 46, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, paddingHorizontal: spacing.lg, overflow: 'hidden' },
  buttonSecondary: { borderWidth: 1, borderColor: ux.border },
  buttonText: { color: '#03120C', fontWeight: '900', fontSize: 13 },
  buttonShine: { position: 'absolute', width: 44, height: 90, backgroundColor: 'rgba(255,255,255,0.26)', transform: [{ rotate: '18deg' }] },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderRadius: radius.full, paddingHorizontal: 8, paddingVertical: 4, backgroundColor: 'rgba(255,255,255,0.04)' },
  statusText: { fontSize: 10, fontWeight: '900' },
  metric: { width: '48%', minHeight: 132 },
  metricValue: { color: colors.text, fontSize: 26, fontWeight: '900', marginTop: spacing.sm },
  metricLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '800', marginTop: 2 },
  smallMuted: { color: colors.textMuted, fontSize: 11, lineHeight: 16 },
  iconBubble: { width: 38, height: 38, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: ux.emerald + '1E', borderWidth: 1, borderColor: ux.border },
  swipeCard: { width: 260 },
  cardTitle: { color: colors.text, fontSize: 14, fontWeight: '900', letterSpacing: 0 },
  cardSub: { color: colors.textSecondary, fontSize: 12, lineHeight: 17, marginTop: 4 },
  timeline: { gap: 4 },
  timelineRow: { flexDirection: 'row', gap: 10, paddingVertical: 7, alignItems: 'flex-start' },
  timelineDot: { width: 20, height: 20, borderRadius: 10, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bgSecondary },
  toolCard: { minHeight: 172 },
  paymentLogo: { width: 46, height: 46, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  paymentLogoText: { color: '#03120C', fontSize: 18, fontWeight: '900' },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: spacing.md, flexWrap: 'wrap' },
  priceRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginTop: spacing.md },
  deliverable: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 4 },
  orbWrap: { position: 'absolute', right: 20, bottom: 26, zIndex: 20 },
  orbGlow: { position: 'absolute', width: 78, height: 78, borderRadius: 39, backgroundColor: ux.emerald, top: -11, left: -11 },
  orb: { minWidth: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, flexDirection: 'row', gap: 7 },
  orbText: { color: '#03120C', fontSize: 12, fontWeight: '900' },
  success: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.full, borderWidth: 1, borderColor: ux.emerald + '66', backgroundColor: ux.emerald + '12' },
  successText: { color: ux.emerald, fontSize: 12, fontWeight: '900' },
  skeleton: { height: 14, borderRadius: 7, backgroundColor: ux.emerald, marginVertical: 6 },
  modalShade: { flex: 1, backgroundColor: 'rgba(0,0,0,0.58)', justifyContent: 'flex-end' },
  sheet: { maxHeight: '82%', backgroundColor: '#07120F', borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, borderColor: ux.border, padding: spacing.lg },
  sheetHandle: { width: 42, height: 4, borderRadius: 2, backgroundColor: colors.textMuted, alignSelf: 'center', marginBottom: spacing.md },
  ring: { width: 78, height: 78, borderRadius: 39, borderWidth: 7, borderColor: ux.emerald, alignItems: 'center', justifyContent: 'center', backgroundColor: ux.panel },
  ringValue: { color: colors.text, fontSize: 16, fontWeight: '900' },
  input: { minHeight: 48, borderRadius: radius.lg, borderWidth: 1, borderColor: ux.border, backgroundColor: 'rgba(12,25,21,0.86)', color: colors.text, paddingHorizontal: 14, paddingVertical: 10 },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: radius.full, borderWidth: 1, borderColor: ux.border },
  chipText: { color: colors.textSecondary, fontWeight: '900', fontSize: 12 },
  sectionHead: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, marginTop: spacing.lg, marginBottom: spacing.sm },
  sectionTitle: { color: colors.text, fontSize: 19, fontWeight: '900' },
  sectionSub: { color: colors.textSecondary, fontSize: 12, marginTop: 3 },
  sectionAction: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.full, backgroundColor: ux.emerald + '15' },
  sectionActionText: { color: ux.emerald, fontSize: 11, fontWeight: '900' },
});
