import React from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../constants/theme';

type Props = React.PropsWithChildren<{ style?: any; title?: string; subtitle?: string }>;

export function PremiumScreen({ children }: Props) {
  return <View style={styles.screen}>{children}</View>;
}

export function GlassCard({ children, style }: Props) {
  return <View style={[styles.glassCard, style]}>{children}</View>;
}

export function PremiumButton({ label, icon, onPress, variant = 'primary', disabled, style }: {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
  style?: any;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.button,
        variant === 'primary' && styles.buttonPrimary,
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'ghost' && styles.buttonGhost,
        disabled && { opacity: 0.55 },
        style,
      ]}
    >
      {icon ? <Ionicons name={icon} size={15} color={variant === 'ghost' ? colors.text : '#04140C'} /> : null}
      <Text style={[styles.buttonText, variant !== 'primary' && { color: variant === 'ghost' ? colors.text : colors.primary }]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function GradientButton(props: React.ComponentProps<typeof PremiumButton>) {
  return <PremiumButton {...props} variant="primary" />;
}

export function StatusBadge({ label, color }: { label: string; color: string }) {
  return (
    <View style={[styles.badge, { borderColor: color + '55', backgroundColor: color + '18' }]}>
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

export function MetricCard({ icon, label, value, sub, color }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string; sub?: string; color: string }) {
  return (
    <GlassCard style={styles.metricCard}>
      <View style={[styles.iconWrap, { backgroundColor: color + '22' }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
      {sub ? <Text style={styles.metricSub}>{sub}</Text> : null}
    </GlassCard>
  );
}

export function QuickActionCard({ icon, title, sub, onPress, color }: { icon: keyof typeof Ionicons.glyphMap; title: string; sub: string; onPress?: () => void; color: string }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.quickCard}>
      <View style={[styles.iconWrap, { backgroundColor: color + '22' }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={styles.quickTitle}>{title}</Text>
      <Text style={styles.quickSub}>{sub}</Text>
    </TouchableOpacity>
  );
}

export function AIOutputCard({ title, text, onCopy, onRequest }: { title: string; text: string; onCopy?: () => void; onRequest?: () => void }) {
  return (
    <GlassCard style={styles.outputCard}>
      <View style={styles.rowBetween}>
        <Text style={styles.outputTitle}>{title}</Text>
        <TouchableOpacity onPress={onCopy} style={styles.copyPill}>
          <Ionicons name="copy-outline" size={13} color={colors.primary} />
          <Text style={styles.copyPillText}>Copy</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.outputText}>{text}</Text>
      {onRequest ? <PremiumButton label="Request Expert Service" icon="briefcase-outline" onPress={onRequest} style={{ marginTop: spacing.md }} /> : null}
    </GlassCard>
  );
}

export function PaymentMethodCard({ label, number, active, color, onPress }: { label: string; number: string; active?: boolean; color: string; onPress?: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.methodCard, active && { borderColor: color, borderWidth: 2 }]}>
      <View style={[styles.methodDot, { backgroundColor: color }]} />
      <View style={{ flex: 1 }}>
        <Text style={styles.cardTitle}>{label}</Text>
        <Text style={styles.cardSub}>{number}</Text>
      </View>
      {active ? <Ionicons name="checkmark-circle" size={18} color={color} /> : null}
    </TouchableOpacity>
  );
}

export function ProductCard({ title, titleBn, price, onPress, status }: { title: string; titleBn: string; price: string; onPress?: () => void; status?: string }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.listCard}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardSub}>{titleBn}</Text>
      <View style={styles.rowBetween}>
        <Text style={styles.priceText}>{price}</Text>
        {status ? <StatusBadge label={status} color={colors.primary} /> : null}
      </View>
    </TouchableOpacity>
  );
}

export function ServicePackageCard({ title, description, price, timeline, onAI, onExpert }: { title: string; description: string; price: string; timeline: string; onAI?: () => void; onExpert?: () => void }) {
  return (
    <GlassCard style={styles.serviceCard}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardSub}>{description}</Text>
      <View style={styles.rowBetween}>
        <Text style={styles.priceText}>{price}</Text>
        <Text style={styles.metaText}>{timeline}</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: spacing.md, flexWrap: 'wrap' }}>
        <PremiumButton label="AI Generate" icon="sparkles" onPress={onAI} style={{ flex: 1, minWidth: 130 }} />
        <PremiumButton label="Request Expert" icon="people-outline" onPress={onExpert} variant="secondary" style={{ flex: 1, minWidth: 130 }} />
      </View>
    </GlassCard>
  );
}

export function DepartmentCard({ title, subtitle, onPress, icon, color }: { title: string; subtitle: string; onPress?: () => void; icon: keyof typeof Ionicons.glyphMap; color: string }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.departmentCard}>
      <View style={[styles.iconWrap, { backgroundColor: color + '22' }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardSub}>{subtitle}</Text>
    </TouchableOpacity>
  );
}

export function ToolCard({ title, category, description, onPress, icon }: { title: string; category: string; description: string; onPress?: () => void; icon: keyof typeof Ionicons.glyphMap }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.toolCard}>
      <View style={styles.rowBetween}>
        <View style={styles.row}>
          <View style={styles.toolIcon}><Ionicons name={icon} size={16} color={colors.primary} /></View>
          <View>
            <Text style={styles.cardTitle}>{title}</Text>
            <Text style={styles.metaText}>{category}</Text>
          </View>
        </View>
      </View>
      <Text style={styles.cardSub}>{description}</Text>
    </TouchableOpacity>
  );
}

export function CRMLeadCard({ name, source, status, nextFollowUp, budget, onPress }: { name: string; source: string; status: string; nextFollowUp?: string; budget?: string; onPress?: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.crmCard}>
      <View style={styles.rowBetween}>
        <Text style={styles.cardTitle}>{name}</Text>
        <StatusBadge label={status} color={colors.accent} />
      </View>
      <Text style={styles.cardSub}>{source}{budget ? ` · ${budget}` : ''}</Text>
      {nextFollowUp ? <Text style={styles.metaText}>Next follow-up: {nextFollowUp}</Text> : null}
    </TouchableOpacity>
  );
}

export function TimelineStep({ title, sub, active }: { title: string; sub?: string; active?: boolean }) {
  return (
    <View style={styles.timelineStep}>
      <View style={[styles.timelineDot, active && { backgroundColor: colors.primary }]} />
      <View style={{ flex: 1 }}>
        <Text style={styles.cardTitle}>{title}</Text>
        {sub ? <Text style={styles.cardSub}>{sub}</Text> : null}
      </View>
    </View>
  );
}

export function PremiumInput(props: React.ComponentProps<typeof TextInput>) {
  return <TextInput {...props} placeholderTextColor={props.placeholderTextColor || colors.textMuted} style={[styles.input, props.style]} />;
}

export function PremiumSelect({ value, options, onPress, label }: { value: string; options: string[]; onPress?: (value: string) => void; label?: string }) {
  return (
    <View style={styles.selectWrap}>
      {label ? <Text style={styles.metaText}>{label}</Text> : null}
      <View style={styles.selectGrid}>
        {options.map((item) => (
          <TouchableOpacity key={item} onPress={() => onPress?.(item)} style={[styles.selectChip, value === item && { backgroundColor: colors.primary, borderColor: colors.primary }]}>
            <Text style={[styles.selectChipText, value === item && { color: '#04140C' }]}>{item}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

export function EmptyState({ title, sub, actionLabel, onAction }: { title: string; sub: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <GlassCard style={styles.emptyCard}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardSub}>{sub}</Text>
      {actionLabel ? <PremiumButton label={actionLabel} onPress={onAction} style={{ marginTop: spacing.md }} /> : null}
    </GlassCard>
  );
}

export function LoadingSkeleton() {
  return (
    <GlassCard style={styles.loadingCard}>
      <ActivityIndicator color={colors.primary} />
    </GlassCard>
  );
}

export function SectionHeader({ title, subtitle, actionLabel, onAction }: { title: string; subtitle?: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <View style={styles.rowBetween}>
      <View>
        <Text style={styles.sectionTitle}>{title}</Text>
        {subtitle ? <Text style={styles.sectionSub}>{subtitle}</Text> : null}
      </View>
      {actionLabel ? <TouchableOpacity onPress={onAction}><Text style={styles.actionText}>{actionLabel}</Text></TouchableOpacity> : null}
    </View>
  );
}

export function PremiumHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.header}>
      <Text style={styles.heroTitle}>{title}</Text>
      {subtitle ? <Text style={styles.heroSub}>{subtitle}</Text> : null}
    </View>
  );
}

export function FloatingCTA({ label, onPress }: { label: string; onPress?: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.floatingCta}>
      <Ionicons name="flash" size={16} color="#04140C" />
      <Text style={styles.floatingCtaText}>{label}</Text>
    </TouchableOpacity>
  );
}

export function TrustNoticeCard({ text }: { text: string }) {
  return (
    <GlassCard style={styles.trustCard}>
      <Ionicons name="shield-checkmark" size={16} color={colors.primary} />
      <Text style={styles.trustText}>{text}</Text>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  glassCard: { backgroundColor: 'rgba(17,33,27,0.86)', borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: spacing.md },
  button: { minHeight: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, paddingHorizontal: spacing.md },
  buttonPrimary: { backgroundColor: colors.primary },
  buttonSecondary: { backgroundColor: colors.cardElevated, borderWidth: 1, borderColor: colors.border },
  buttonGhost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border },
  buttonText: { color: '#04140C', fontWeight: '800', fontSize: 13 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, borderWidth: 1, alignSelf: 'flex-start' },
  badgeText: { fontSize: 11, fontWeight: '800' },
  metricCard: { width: '48%', minHeight: 120 },
  iconWrap: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  metricLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '700', marginTop: 10 },
  metricValue: { color: colors.text, fontSize: 22, fontWeight: '900', marginTop: 4 },
  metricSub: { color: colors.textMuted, fontSize: 10, marginTop: 2 },
  quickCard: { flex: 1, minWidth: '47%', backgroundColor: 'rgba(17,33,27,0.86)', borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: spacing.md },
  quickTitle: { color: colors.text, fontWeight: '800', fontSize: 13, marginTop: 8 },
  quickSub: { color: colors.textSecondary, fontSize: 11, marginTop: 3 },
  outputCard: { marginTop: spacing.md },
  outputTitle: { color: colors.text, fontWeight: '800', fontSize: 14, flex: 1 },
  outputText: { color: colors.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 8 },
  copyPill: { flexDirection: 'row', gap: 4, alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, backgroundColor: colors.primary + '22' },
  copyPillText: { color: colors.primary, fontSize: 11, fontWeight: '800' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  methodCard: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: spacing.md, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: 'rgba(17,33,27,0.86)' },
  methodDot: { width: 12, height: 12, borderRadius: 6 },
  cardTitle: { color: colors.text, fontWeight: '800', fontSize: 14 },
  cardSub: { color: colors.textSecondary, fontSize: 12, marginTop: 3, lineHeight: 17 },
  priceText: { color: colors.primary, fontSize: 16, fontWeight: '900' },
  metaText: { color: colors.textMuted, fontSize: 11 },
  listCard: { backgroundColor: 'rgba(17,33,27,0.86)', borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: spacing.md },
  serviceCard: { marginBottom: spacing.md },
  departmentCard: { flex: 1, minWidth: '47%', backgroundColor: 'rgba(17,33,27,0.86)', borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: spacing.md },
  toolCard: { backgroundColor: 'rgba(17,33,27,0.86)', borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: spacing.md },
  toolIcon: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary + '22' },
  crmCard: { backgroundColor: 'rgba(17,33,27,0.86)', borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: spacing.md },
  timelineStep: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 8 },
  timelineDot: { width: 12, height: 12, borderRadius: 6, borderWidth: 1, borderColor: colors.border, marginTop: 4, backgroundColor: colors.bgSecondary },
  input: { minHeight: 46, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, color: colors.text, paddingHorizontal: 14, paddingVertical: 10 },
  selectWrap: { gap: 8 },
  selectGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  selectChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  selectChipText: { color: colors.textSecondary, fontWeight: '700', fontSize: 12 },
  emptyCard: { alignItems: 'flex-start' },
  loadingCard: { alignItems: 'center', justifyContent: 'center', paddingVertical: 24 },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '900' },
  sectionSub: { color: colors.textSecondary, fontSize: 12, marginTop: 4 },
  actionText: { color: colors.primary, fontSize: 12, fontWeight: '800' },
  header: { marginBottom: spacing.md },
  heroTitle: { color: colors.text, fontSize: 26, fontWeight: '900', lineHeight: 32 },
  heroSub: { color: colors.textSecondary, fontSize: 13, marginTop: 6, lineHeight: 19 },
  floatingCta: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.primary, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 10, alignSelf: 'flex-start' },
  floatingCtaText: { color: '#04140C', fontWeight: '900', fontSize: 13 },
  trustCard: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  trustText: { color: colors.textSecondary, flex: 1, fontSize: 11, lineHeight: 16 },
});

