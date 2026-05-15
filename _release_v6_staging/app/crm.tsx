import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from './constants/theme';
import { crmLeadStatuses, leadSources } from './constants/operations';
import {
  AnimatedGradientButton,
  AnimatedStatusBadge,
  CategoryChips,
  CRMLeadCard,
  EmptyStatePro,
  FloatingActionOrb,
  InteractiveMetricCard,
  InteractiveTimeline,
  LiquidGlassCard,
  PremiumBottomSheet,
  PremiumInput,
  PremiumScreen,
  SectionTitle,
  SuccessPulse,
  tapHaptic,
  ux,
} from './components/ui/core';
import { useAuth } from './lib/auth';
import {
  addCrmLead,
  addCrmNote,
  addCrmTask,
  generateFollowUpMessage,
  getLeadActivities,
  getLeadNotes,
  getLeadTasks,
  getUserLeads,
  updateCrmLead,
  crmLeadStatusLabel,
  leadSourceLabel,
} from './lib/crm-store';

type LeadStatus = typeof crmLeadStatuses[number];

export default function CrmCenter() {
  const { user, isAdmin } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [source, setSource] = useState<string>(leadSources[0]);
  const [service, setService] = useState('Facebook Marketing & Content');
  const [budget, setBudget] = useState('৳15,000');
  const [nextFollowUpDate, setNextFollowUpDate] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedStage, setSelectedStage] = useState<string>('All');
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [leadNote, setLeadNote] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [language, setLanguage] = useState('Banglish');
  const [followupOutput, setFollowupOutput] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [success, setSuccess] = useState('');

  const leads = getUserLeads(user?.id || 'anon');
  const visibleLeads = isAdmin ? leads : leads.filter((lead) => lead.user_id === user?.id || lead.user_id === 'admin');
  const filteredLeads = selectedStage === 'All' ? visibleLeads : visibleLeads.filter((lead) => crmLeadStatusLabel(lead.status).label === selectedStage);
  const selectedLead = visibleLeads.find((lead) => lead.id === selectedLeadId) || visibleLeads[0] || null;

  const today = new Date();
  const dueLeads = visibleLeads.filter((lead) => lead.next_follow_up_date && new Date(lead.next_follow_up_date) <= today);
  const summary = useMemo(() => ({
    total: visibleLeads.length,
    hot: visibleLeads.filter((lead) => ['interested', 'proposal_sent', 'awaiting_payment'].includes(lead.status)).length,
    paid: visibleLeads.filter((lead) => lead.status === 'paid').length,
    due: dueLeads.length,
  }), [dueLeads.length, visibleLeads]);

  const submitLead = async () => {
    if (!name.trim() || !phone.trim() || !service.trim()) {
      Alert.alert('Missing fields', 'Customer name, phone, and service lagbe.');
      return;
    }
    const lead = await addCrmLead({
      userId: user?.id || 'anon',
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      source,
      service: service.trim(),
      budget,
      nextFollowUpDate,
      notes,
    });
    setSelectedLeadId(lead.id);
    setName('');
    setPhone('');
    setEmail('');
    setNotes('');
    setNextFollowUpDate('');
    setAddOpen(false);
    setSuccess('Lead added - follow-up center updated');
    tapHaptic('success');
  };

  const saveStatus = async (leadId: string, newStatus: string) => {
    await updateCrmLead(leadId, { status: newStatus as LeadStatus });
    setSelectedLeadId(leadId);
    setSuccess('Pipeline status update hoyeche');
    tapHaptic('success');
  };

  const saveNote = async () => {
    if (!selectedLead || !leadNote.trim()) return;
    await addCrmNote({ leadId: selectedLead.id, userId: user?.id || 'anon', note: leadNote.trim() });
    setLeadNote('');
    setSuccess('Note saved');
    tapHaptic('success');
  };

  const saveTask = async () => {
    if (!selectedLead || !taskTitle.trim()) return;
    await addCrmTask({ leadId: selectedLead.id, userId: user?.id || 'anon', title: taskTitle.trim(), dueDate: taskDueDate || undefined });
    setTaskTitle('');
    setTaskDueDate('');
    setSuccess('Follow-up task saved');
    tapHaptic('success');
  };

  const generateFollowUp = async () => {
    if (!selectedLead) return;
    const text = await generateFollowUpMessage({
      leadName: selectedLead.name,
      service: selectedLead.service,
      language,
      stage: selectedLead.status,
    });
    setFollowupOutput(text);
    await addCrmNote({ leadId: selectedLead.id, userId: user?.id || 'anon', note: text });
    setSuccess('AI follow-up ready');
    tapHaptic('success');
  };

  const stageLabels = ['All', ...crmLeadStatuses.map((stage) => crmLeadStatusLabel(stage).label)];

  return (
    <PremiumScreen>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontSize: 28, fontWeight: '900' }}>Customer Follow-up Center</Text>
              <Text style={{ color: colors.textSecondary, marginTop: 6, lineHeight: 19 }}>
                Lead, follow-up, payment reminder, AI reply - sob ek premium growth board e.
              </Text>
            </View>
            <AnimatedStatusBadge label={isAdmin ? 'Admin view' : 'Client view'} color={ux.gold} icon="people" />
          </View>

          {success ? <View style={{ marginTop: spacing.md }}><SuccessPulse label={success} /></View> : null}

          <LiquidGlassCard glow style={{ marginTop: spacing.lg }}>
            <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontSize: 21, fontWeight: '900' }}>Today’s Growth Focus</Text>
                <Text style={{ color: colors.textSecondary, marginTop: 6, lineHeight: 19 }}>
                  Hot lead gula follow-up korun, payment reminder pathan, and next deal close korun.
                </Text>
              </View>
              <Ionicons name="radio" size={36} color={ux.emerald} />
            </View>
            <View style={{ marginTop: spacing.md }}>
              <AnimatedGradientButton label="AI Follow-up Message" icon="sparkles" onPress={generateFollowUp} />
            </View>
          </LiquidGlassCard>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: spacing.lg }}>
            <InteractiveMetricCard icon="people" label="Leads" value={summary.total} color={ux.emerald} onPress={() => setSelectedStage('All')} />
            <InteractiveMetricCard icon="flame" label="Hot Leads" value={summary.hot} color={ux.gold} onPress={() => setSelectedStage('Interested')} />
            <InteractiveMetricCard icon="calendar" label="Due Today" value={summary.due} color={ux.teal} />
            <InteractiveMetricCard icon="cash" label="Paid" value={summary.paid} color="#22C55E" onPress={() => setSelectedStage('Paid')} />
          </View>

          <SectionTitle title="Pipeline Board" subtitle="Tap a stage, then tap lead card to manage details." />
          <CategoryChips items={stageLabels} active={selectedStage} onChange={setSelectedStage} />
          <View style={{ gap: 10, marginTop: spacing.sm }}>
            {filteredLeads.length ? filteredLeads.map((lead) => {
              const meta = crmLeadStatusLabel(lead.status);
              return (
                <CRMLeadCard
                  key={lead.id}
                  name={lead.name}
                  source={`${leadSourceLabel(lead.source)} - ${lead.service}`}
                  status={meta.label}
                  budget={lead.budget}
                  followUp={lead.next_follow_up_date || undefined}
                  onPress={() => setSelectedLeadId(lead.id)}
                />
              );
            }) : (
              <EmptyStatePro
                title="Pipeline empty"
                subtitle="Ei stage e kono lead nai. New lead add kore follow-up start korun."
                actionLabel="Add Lead"
                onAction={() => setAddOpen(true)}
                icon="person-add"
              />
            )}
          </View>

          {selectedLead ? (
            <>
              <SectionTitle title="Lead Command Detail" subtitle={`${selectedLead.phone} - ${selectedLead.service}`} />
              <LiquidGlassCard glow>
                <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontSize: 20, fontWeight: '900' }}>{selectedLead.name}</Text>
                    <Text style={{ color: colors.textSecondary, marginTop: 4 }}>{selectedLead.budget || 'Budget not set'}</Text>
                  </View>
                  <AnimatedStatusBadge label={crmLeadStatusLabel(selectedLead.status).label} color={crmLeadStatusLabel(selectedLead.status).color} />
                </View>
                <Text style={{ color: colors.textSecondary, lineHeight: 19, marginTop: spacing.md }}>
                  {selectedLead.notes || 'No notes yet. Add a short customer insight and next action.'}
                </Text>

                <SectionTitle title="Move Pipeline" subtitle="Tap-to-change stage with haptic feedback." />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                  {crmLeadStatuses.map((stage) => {
                    const meta = crmLeadStatusLabel(stage);
                    return (
                      <AnimatedGradientButton
                        key={stage}
                        label={meta.label}
                        variant={selectedLead.status === stage ? 'primary' : 'secondary'}
                        onPress={() => saveStatus(selectedLead.id, stage)}
                      />
                    );
                  })}
                </ScrollView>

                <SectionTitle title="AI Reply Studio" subtitle="Bangla/Banglish customer message generator." />
                <CategoryChips items={['Banglish', 'Bangla', 'English']} active={language} onChange={setLanguage} />
                <AnimatedGradientButton label="Generate Follow-up" icon="sparkles" onPress={generateFollowUp} />
                {followupOutput ? (
                  <LiquidGlassCard style={{ marginTop: spacing.md }}>
                    <Text style={{ color: colors.textSecondary, lineHeight: 19 }}>{followupOutput}</Text>
                  </LiquidGlassCard>
                ) : null}

                <SectionTitle title="Notes, Tasks & Activity" />
                <PremiumInput value={leadNote} onChangeText={setLeadNote} placeholder="Admin/client note likhun" multiline style={{ minHeight: 72 }} />
                <AnimatedGradientButton label="Save Note" icon="save" onPress={saveNote} style={{ marginTop: spacing.sm }} />
                <View style={{ height: spacing.md }} />
                <PremiumInput value={taskTitle} onChangeText={setTaskTitle} placeholder="Follow-up task" />
                <PremiumInput value={taskDueDate} onChangeText={setTaskDueDate} placeholder="Due date optional" style={{ marginTop: spacing.sm }} />
                <AnimatedGradientButton label="Save Task" icon="calendar" variant="secondary" onPress={saveTask} style={{ marginTop: spacing.sm }} />

                <View style={{ marginTop: spacing.md }}>
                  <InteractiveTimeline
                    activeIndex={Math.min(2, getLeadActivities(selectedLead.id).length)}
                    steps={(getLeadActivities(selectedLead.id).slice(0, 5).length ? getLeadActivities(selectedLead.id).slice(0, 5) : [{ type: 'created', message: 'Lead created' }]).map((activity: any) => ({
                      title: activity.type,
                      sub: activity.message,
                      icon: 'flash',
                    }))}
                  />
                </View>

                <View style={{ gap: 8, marginTop: spacing.md }}>
                  {getLeadNotes(selectedLead.id).slice(0, 3).map((note) => (
                    <LiquidGlassCard key={note.id}><Text style={{ color: colors.textSecondary }}>{note.note}</Text></LiquidGlassCard>
                  ))}
                  {getLeadTasks(selectedLead.id).slice(0, 3).map((task) => (
                    <LiquidGlassCard key={task.id}>
                      <Text style={{ color: colors.text, fontWeight: '900' }}>{task.title}</Text>
                      <Text style={{ color: colors.textMuted, marginTop: 3 }}>{task.due_date || 'No due date'}</Text>
                    </LiquidGlassCard>
                  ))}
                </View>
              </LiquidGlassCard>
            </>
          ) : null}

          <SectionTitle title="Follow-up Radar" subtitle="Due and overdue customers." />
          <LiquidGlassCard>
            {dueLeads.length ? (
              <InteractiveTimeline
                activeIndex={dueLeads.length - 1}
                steps={dueLeads.slice(0, 5).map((lead) => ({ title: lead.name, sub: `${lead.service} - follow-up now`, icon: 'time' }))}
              />
            ) : (
              <Text style={{ color: colors.textMuted }}>No follow-ups due right now.</Text>
            )}
          </LiquidGlassCard>

          <AnimatedGradientButton
            label="Open Admin Control Room"
            icon="shield-checkmark"
            variant="secondary"
            onPress={() => router.push('/admin')}
            style={{ marginTop: spacing.lg }}
          />
        </ScrollView>

        <FloatingActionOrb icon="person-add" label="Lead" onPress={() => setAddOpen(true)} />
        <PremiumBottomSheet visible={addOpen} title="Add New Lead" onClose={() => setAddOpen(false)}>
          <View style={{ gap: 10, paddingBottom: spacing.xl }}>
            <PremiumInput value={name} onChangeText={setName} placeholder="Customer name" />
            <PremiumInput value={phone} onChangeText={setPhone} placeholder="Phone number" keyboardType="phone-pad" />
            <PremiumInput value={email} onChangeText={setEmail} placeholder="Email optional" keyboardType="email-address" />
            <CategoryChips items={[...leadSources]} active={source} onChange={setSource} />
            <PremiumInput value={service} onChangeText={setService} placeholder="Interest / service" />
            <PremiumInput value={budget} onChangeText={setBudget} placeholder="Budget" />
            <PremiumInput value={nextFollowUpDate} onChangeText={setNextFollowUpDate} placeholder="Next follow-up date" />
            <PremiumInput value={notes} onChangeText={setNotes} placeholder="Short notes" multiline style={{ minHeight: 74 }} />
            <AnimatedGradientButton label="Add Lead" icon="person-add" onPress={submitLead} />
          </View>
        </PremiumBottomSheet>
      </SafeAreaView>
    </PremiumScreen>
  );
}
