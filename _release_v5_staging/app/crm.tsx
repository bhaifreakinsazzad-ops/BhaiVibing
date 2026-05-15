import React, { useMemo, useState } from 'react';
import { ScrollView, Text, View, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from './constants/theme';
import {
  PremiumScreen,
  PremiumHeader,
  GlassCard,
  PremiumInput,
  PremiumButton,
  PremiumSelect,
  SectionHeader,
  CRMLeadCard,
  StatusBadge,
  TimelineStep,
  EmptyState,
} from './components/premium';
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
import { crmLeadStatuses, leadSources } from './constants/operations';

export default function CrmCenter() {
  const { user, isAdmin } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [source, setSource] = useState<string>(leadSources[0]);
  const [service, setService] = useState('Facebook Marketing & Content');
  const [budget, setBudget] = useState('৳15,000');
  const [status, setStatus] = useState<ReturnType<typeof crmLeadStatusLabel>['key']>('new');
  const [nextFollowUpDate, setNextFollowUpDate] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [leadNote, setLeadNote] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [followupOutput, setFollowupOutput] = useState('');
  const [language, setLanguage] = useState('Banglish');

  const leads = getUserLeads(user?.id || 'anon');
  const selectedLead = leads.find((lead) => lead.id === selectedLeadId) || leads[0] || null;
  const visibleLeads = isAdmin ? leads : leads.filter((lead) => lead.user_id === user?.id || lead.user_id === 'admin');
  const today = new Date();
  const dueLeads = visibleLeads.filter((lead) => {
    if (!lead.next_follow_up_date) return false;
    const due = new Date(lead.next_follow_up_date);
    return due <= today;
  });

  const summary = useMemo(() => {
    return {
      total: visibleLeads.length,
      new: visibleLeads.filter((lead) => lead.status === 'new').length,
      awaiting: visibleLeads.filter((lead) => lead.status === 'awaiting_payment').length,
      paid: visibleLeads.filter((lead) => lead.status === 'paid').length,
    };
  }, [visibleLeads]);

  const submitLead = async () => {
    if (!name || !phone || !service) {
      Alert.alert('Missing fields', 'Name, phone, and service are required.');
      return;
    }
    const lead = await addCrmLead({
      userId: user?.id || 'anon',
      name,
      phone,
      email,
      source,
      service,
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
    setFollowupOutput('');
    Alert.alert('Lead added', 'Customer follow-up center updated.');
  };

  const saveStatus = async (leadId: string, newStatus: string) => {
    await updateCrmLead(leadId, { status: newStatus as any });
    setSelectedLeadId(leadId);
  };

  const saveNote = async () => {
    if (!selectedLead || !leadNote.trim()) return;
    await addCrmNote({
      leadId: selectedLead.id,
      userId: user?.id || 'anon',
      note: leadNote.trim(),
    });
    setLeadNote('');
  };

  const saveTask = async () => {
    if (!selectedLead || !taskTitle.trim()) return;
    await addCrmTask({
      leadId: selectedLead.id,
      userId: user?.id || 'anon',
      title: taskTitle.trim(),
      dueDate: taskDueDate || undefined,
    });
    setTaskTitle('');
    setTaskDueDate('');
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
    await addCrmNote({
      leadId: selectedLead.id,
      userId: user?.id || 'anon',
      note: text,
    });
  };

  return (
    <PremiumScreen>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
          <PremiumHeader
            title="Customer Follow-up Center"
            subtitle="Simple Bangladesh-first CRM for leads, follow-ups, notes, tasks, and AI reply help."
          />

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: spacing.md }}>
            <GlassCard style={{ flex: 1, minWidth: 150 }}>
              <Text style={{ color: colors.textMuted, fontSize: 11 }}>Total Leads</Text>
              <Text style={{ color: colors.text, fontSize: 24, fontWeight: '900' }}>{summary.total}</Text>
            </GlassCard>
            <GlassCard style={{ flex: 1, minWidth: 150 }}>
              <Text style={{ color: colors.textMuted, fontSize: 11 }}>Due Follow-ups</Text>
              <Text style={{ color: colors.yellow, fontSize: 24, fontWeight: '900' }}>{dueLeads.length}</Text>
            </GlassCard>
            <GlassCard style={{ flex: 1, minWidth: 150 }}>
              <Text style={{ color: colors.textMuted, fontSize: 11 }}>Awaiting Payment</Text>
              <Text style={{ color: colors.accent, fontSize: 24, fontWeight: '900' }}>{summary.awaiting}</Text>
            </GlassCard>
            <GlassCard style={{ flex: 1, minWidth: 150 }}>
              <Text style={{ color: colors.textMuted, fontSize: 11 }}>Paid / Active</Text>
              <Text style={{ color: colors.primary, fontSize: 24, fontWeight: '900' }}>{summary.paid}</Text>
            </GlassCard>
          </View>

          <GlassCard style={{ marginTop: spacing.lg }}>
            <SectionHeader title="Add Lead" subtitle="Create a new customer record in the follow-up center." />
            <View style={{ gap: 10, marginTop: spacing.md }}>
              <PremiumInput value={name} onChangeText={setName} placeholder="Customer name" />
              <PremiumInput value={phone} onChangeText={setPhone} placeholder="Phone number" keyboardType="phone-pad" />
              <PremiumInput value={email} onChangeText={setEmail} placeholder="Email (optional)" keyboardType="email-address" />
              <PremiumSelect label="Source" value={source} options={[...leadSources]} onPress={(value) => setSource(value)} />
              <PremiumInput value={service} onChangeText={setService} placeholder="Interest / service" />
              <PremiumInput value={budget} onChangeText={setBudget} placeholder="Budget" />
              <PremiumSelect label="Lead status" value={status} options={[...crmLeadStatuses]} onPress={(value) => setStatus(value as any)} />
              <PremiumInput value={nextFollowUpDate} onChangeText={setNextFollowUpDate} placeholder="Next follow-up date (optional)" />
              <PremiumInput value={notes} onChangeText={setNotes} placeholder="Short notes" multiline style={{ minHeight: 70 }} />
              <PremiumButton label="Add Lead" icon="person-add-outline" onPress={submitLead} />
            </View>
          </GlassCard>

          <View style={{ marginTop: spacing.lg }}>
            <SectionHeader title="Lead Pipeline" subtitle={isAdmin ? 'Admin can see all leads' : 'Your leads only'} />
            <View style={{ gap: 10, marginTop: spacing.md }}>
              {visibleLeads.length > 0 ? visibleLeads.map((lead) => {
                const meta = crmLeadStatusLabel(lead.status);
                return (
                  <CRMLeadCard
                    key={lead.id}
                    name={lead.name}
                    source={`${leadSourceLabel(lead.source)} · ${lead.service}`}
                    status={meta.label}
                    budget={lead.budget}
                    nextFollowUp={lead.next_follow_up_date ? new Date(lead.next_follow_up_date).toLocaleDateString() : undefined}
                    onPress={() => setSelectedLeadId(lead.id)}
                  />
                );
              }) : (
                <EmptyState title="No leads yet" sub="Add your first customer lead to start tracking follow-ups." />
              )}
            </View>
          </View>

          {selectedLead ? (
            <GlassCard style={{ marginTop: spacing.lg }}>
              <SectionHeader title={selectedLead.name} subtitle={`${selectedLead.phone} · ${selectedLead.service}`} />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                <StatusBadge label={crmLeadStatusLabel(selectedLead.status).label} color={crmLeadStatusLabel(selectedLead.status).color} />
                <StatusBadge label={leadSourceLabel(selectedLead.source)} color={colors.accent} />
              </View>

              <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 12, lineHeight: 18 }}>
                {selectedLead.notes || 'No additional notes yet.'}
              </Text>

              <View style={{ marginTop: spacing.md, gap: 8 }}>
                <Text style={{ color: colors.text, fontWeight: '800' }}>Update status</Text>
                <PremiumSelect
                  value={selectedLead.status}
                  options={[...crmLeadStatuses]}
                  onPress={(value) => saveStatus(selectedLead.id, value)}
                />
              </View>

              <View style={{ marginTop: spacing.md }}>
                <Text style={{ color: colors.text, fontWeight: '800' }}>AI Follow-up Message</Text>
                <PremiumSelect label="Language" value={language} options={['Bangla', 'Banglish', 'English']} onPress={setLanguage} />
                <PremiumButton label="Generate Follow-up" icon="sparkles" onPress={generateFollowUp} style={{ marginTop: spacing.md }} />
                {followupOutput ? (
                  <GlassCard style={{ marginTop: spacing.md }}>
                    <Text style={{ color: colors.textSecondary, fontSize: 12, lineHeight: 18 }}>{followupOutput}</Text>
                  </GlassCard>
                ) : null}
              </View>

              <View style={{ marginTop: spacing.md }}>
                <Text style={{ color: colors.text, fontWeight: '800' }}>Add Note</Text>
                <PremiumInput value={leadNote} onChangeText={setLeadNote} placeholder="Admin or client note" multiline style={{ minHeight: 70, marginTop: 8 }} />
                <PremiumButton label="Save Note" icon="save-outline" onPress={saveNote} style={{ marginTop: spacing.md }} />
              </View>

              <View style={{ marginTop: spacing.md }}>
                <Text style={{ color: colors.text, fontWeight: '800' }}>Add Follow-up Task</Text>
                <PremiumInput value={taskTitle} onChangeText={setTaskTitle} placeholder="Task title" style={{ marginTop: 8 }} />
                <PremiumInput value={taskDueDate} onChangeText={setTaskDueDate} placeholder="Due date (optional)" style={{ marginTop: 8 }} />
                <PremiumButton label="Save Task" icon="calendar-outline" onPress={saveTask} style={{ marginTop: spacing.md }} />
              </View>

              <View style={{ marginTop: spacing.md }}>
                <Text style={{ color: colors.text, fontWeight: '800' }}>Timeline</Text>
                <View style={{ marginTop: 10 }}>
                  {getLeadActivities(selectedLead.id).slice(0, 5).map((activity, index) => (
                    <TimelineStep key={activity.id} title={activity.type} sub={activity.message} active={index === 0} />
                  ))}
                </View>
              </View>

              <View style={{ marginTop: spacing.md }}>
                <Text style={{ color: colors.text, fontWeight: '800' }}>Notes & Tasks</Text>
                <View style={{ gap: 8, marginTop: 10 }}>
                  {getLeadNotes(selectedLead.id).slice(0, 4).map((note) => (
                    <GlassCard key={note.id}><Text style={{ color: colors.textSecondary, fontSize: 12 }}>{note.note}</Text></GlassCard>
                  ))}
                  {getLeadTasks(selectedLead.id).slice(0, 4).map((task) => (
                    <GlassCard key={task.id}>
                      <Text style={{ color: colors.text, fontWeight: '700' }}>{task.title}</Text>
                      <Text style={{ color: colors.textMuted, fontSize: 11, marginTop: 4 }}>{task.due_date || 'No due date'}</Text>
                    </GlassCard>
                  ))}
                </View>
              </View>
            </GlassCard>
          ) : null}

          <GlassCard style={{ marginTop: spacing.lg }}>
            <SectionHeader title="Follow-up Focus" subtitle="Today’s follow-ups and overdue items" />
            <View style={{ gap: 8, marginTop: spacing.md }}>
              {dueLeads.length > 0 ? dueLeads.slice(0, 3).map((lead) => (
                <TimelineStep key={lead.id} title={lead.name} sub={`${lead.service} · due now`} active />
              )) : <Text style={{ color: colors.textMuted, fontSize: 12 }}>No follow-ups due right now.</Text>}
            </View>
          </GlassCard>

          <GlassCard style={{ marginTop: spacing.lg }}>
            <SectionHeader title="Admin View" subtitle="All lead data stays in one place for the admin room." />
            <Text style={{ color: colors.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 8 }}>
              The same lead list can be filtered for owner-only view or admin-wide view. That keeps the Bangladeshi customer flow simple while preserving the control room for staff.
            </Text>
            <PremiumButton label="Open Admin Control Room" variant="secondary" onPress={() => router.push('/admin')} style={{ marginTop: spacing.md }} />
          </GlassCard>
        </ScrollView>
      </SafeAreaView>
    </PremiumScreen>
  );
}
