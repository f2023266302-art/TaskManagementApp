import React, {useState} from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useTasks} from '../context/TaskContext';
import {useUser} from '../context/UserContext';

const C = {
  bg:      '#0D0D1A',
  surface: '#161627',
  surface2:'#1E1E35',
  border:  '#2A2A45',
  accent:  '#7C6FFF',
  accent2: '#A78BFA',
  success: '#22D3A5',
  warn:    '#F59E0B',
  danger:  '#FF5572',
  text1:   '#F0EEFF',
  text2:   '#9490B5',
};

interface Message { id: string; from: 'bot' | 'user'; text: string; }
interface Chip    { icon: string; label: string; reply: string; }

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// ── Pure static robot ──────────────────────────────────────────
function RobotFace() {
  return (
    <View style={styles.robotWrap}>
      <View style={styles.antStem} />
      <View style={styles.antBulb} />
      <View style={styles.head}>
        <View style={[styles.ear, {left: -8}]} />
        <View style={[styles.ear, {right: -8}]} />
        <View style={styles.faceScreen}>
          <View style={styles.eyeRow}>
            <View style={styles.eye}><View style={styles.pupil} /></View>
            <View style={styles.eye}><View style={styles.pupil} /></View>
          </View>
          <View style={styles.mouth}>
            {[C.success, C.accent, C.warn].map((col, i) => (
              <View key={i} style={[styles.mouthDot, {backgroundColor: col}]} />
            ))}
          </View>
        </View>
      </View>
      <View style={styles.neck} />
      <View style={styles.body}>
        <View style={styles.chestBadge}><Text style={styles.chestText}>AI</Text></View>
        <View style={styles.bodyLeds}>
          {[C.success, C.accent2, C.danger].map((col, i) => (
            <View key={i} style={[styles.bodyLed, {backgroundColor: col}]} />
          ))}
        </View>
      </View>
      <View style={styles.legRow}>
        <View style={styles.leg} />
        <View style={styles.leg} />
      </View>
    </View>
  );
}

// ── Screen ─────────────────────────────────────────────────────
export default function BotScreen() {
  const {tasks}    = useTasks();
  const {userName} = useUser();

  const todayKey   = getTodayKey();
  const completed  = tasks.filter(t => t.status === 'Completed').length;
  const overdue    = tasks.filter(t => t.status === 'Pending' && t.dueDate < todayKey).length;
  const todayCount = tasks.filter(t => t.dueDate === todayKey).length;
  const pending    = tasks.filter(t => t.status === 'Pending').length;
  const pct        = tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100);

  const opening = (): string => {
    if (tasks.length === 0) {return `Hey ${userName}! 👋 I'm Bolt. No tasks yet — add your first task to get started!`;}
    if (overdue > 0)        {return `Hey ${userName}! ⚠️ You have ${overdue} overdue task${overdue > 1 ? 's' : ''}. Go to Tasks → Pending to clear them!`;}
    if (pct === 100)        {return `Amazing ${userName}! 🎉 ALL tasks complete — you're absolutely crushing it!`;}
    if (todayCount > 0)     {return `Hey ${userName}! ☀️ ${todayCount} task${todayCount > 1 ? 's' : ''} due today and you're ${pct}% done. Keep it up!`;}
    return `Hey ${userName}! 🤖 I'm Bolt — your productivity buddy. ${pending} task${pending !== 1 ? 's' : ''} pending, ${pct}% done overall. Ask me anything!`;
  };

  const [messages, setMessages] = useState<Message[]>([
    {id: 'init', from: 'bot', text: opening()},
  ]);

  const handleChip = (chip: Chip) => {
    const ts = String(Date.now());
    setMessages(prev => [
      ...prev,
      {id: ts + 'u', from: 'user', text: chip.icon + ' ' + chip.label},
      {id: ts + 'b', from: 'bot',  text: chip.reply},
    ]);
  };

  const chips: Chip[] = [
    {icon: '📋', label: 'How do I add a task?',
     reply: 'Tap the purple ＋ button on Home or Tasks screen. Fill in the title, category, priority and due date — then Save! 🚀'},
    {icon: '🔍', label: 'How to search tasks?',
     reply: 'Go to the Tasks screen — the search bar at the top filters your tasks instantly as you type!'},
    {icon: '📅', label: 'How does Calendar work?',
     reply: 'The Calendar screen shows a monthly grid. Coloured dots show tasks — 🟣 pending, 🟢 done, 🔴 overdue. Tap any day to see its tasks!'},
    {icon: '📊', label: 'Show my stats',
     reply: `Your stats, ${userName}:\n✅ Completed: ${completed}\n⏳ Pending: ${pending}\n⚠️ Overdue: ${overdue}\n📈 Overall: ${pct}% done\n\nSee full charts in the Statistics tab!`},
    {icon: '⏰', label: "What's due today?",
     reply: todayCount === 0
       ? 'Nothing due today — enjoy your day! 🌿'
       : `You have ${todayCount} task${todayCount > 1 ? 's' : ''} due today! Check the "Today\'s Tasks" section on the Home screen.`},
    {icon: '✅', label: 'How to complete a task?',
     reply: 'Tap the circle ○ on the left of any task card to mark it as done ✓. Tap again to undo. ✨'},
    {icon: '✏️', label: 'How to edit my name?',
     reply: 'Go to the Profile tab → tap the ✏️ pencil icon next to your name → type your new name → tap Save!'},
    {icon: '💡', label: 'Give me a productivity tip',
     reply: `Here's a tip, ${userName}: 🎯 Try the "2-minute rule" — if a task takes less than 2 minutes, do it NOW instead of scheduling it. Small wins build big momentum!`},
  ];

  const reminders: Array<{icon: string; text: string; color: string}> = [];
  if (overdue > 0)
    {reminders.push({icon: '⚠️', text: `${overdue} overdue task${overdue > 1 ? 's' : ''} — check Tasks!`, color: C.danger});}
  if (todayCount > 0)
    {reminders.push({icon: '📅', text: `${todayCount} task${todayCount > 1 ? 's' : ''} due today`, color: C.warn});}
  if (pct >= 80 && pct < 100)
    {reminders.push({icon: '🔥', text: `${pct}% done — almost there!`, color: C.success});}

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* ── Hero card ── */}
        <View style={styles.heroCard}>
          <RobotFace />
          <View style={styles.heroInfo}>
            <Text style={styles.botName}>Bolt</Text>
            <Text style={styles.botRole}>AI Productivity Guide</Text>
            <View style={styles.onlineRow}>
              <View style={styles.onlineDot} />
              <Text style={styles.onlineTxt}>Online</Text>
            </View>
          </View>
        </View>

        {/* ── Reminder banners ── */}
        {reminders.length > 0 && (
          <View style={styles.remWrap}>
            {reminders.map((r, i) => (
              <View key={i} style={[styles.remRow, {borderLeftColor: r.color}]}>
                <Text style={styles.remIcon}>{r.icon}</Text>
                <Text style={[styles.remTxt, {color: r.color}]}>{r.text}</Text>
              </View>
            ))}
          </View>
        )}

        {/* ── Stats row ── */}
        <View style={styles.statsRow}>
          {[
            {label: 'Done',    value: completed,    color: C.success},
            {label: 'Pending', value: pending,      color: C.warn},
            {label: 'Overdue', value: overdue,      color: C.danger},
            {label: 'Total',   value: tasks.length, color: C.accent},
          ].map(s => (
            <View key={s.label} style={styles.statBox}>
              <Text style={[styles.statNum, {color: s.color}]}>{s.value}</Text>
              <Text style={styles.statLbl}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* ── Chat ── */}
        <Text style={styles.sectionTitle}>Chat</Text>
        <View style={styles.chatBox}>
          {messages.map(msg => (
            <View
              key={msg.id}
              style={[styles.bubbleRow, msg.from === 'user' ? styles.bubbleRight : styles.bubbleLeft]}>
              {msg.from === 'bot' && (
                <View style={styles.botAva}><Text>🤖</Text></View>
              )}
              <View style={[styles.bubble, msg.from === 'bot' ? styles.bubBot : styles.bubUser]}>
                <Text style={[styles.bubTxt, msg.from === 'user' && styles.bubTxtUser]}>
                  {msg.text}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* ── Chips ── */}
        <Text style={styles.sectionTitle}>Ask me about...</Text>
        <View style={styles.chipsGrid}>
          {chips.map(chip => (
            <Pressable
              key={chip.label}
              style={({pressed}) => [styles.chip, pressed && styles.chipPressed]}
              onPress={() => handleChip(chip)}>
              <Text style={styles.chipIcon}>{chip.icon}</Text>
              <Text style={styles.chipTxt}>{chip.label}</Text>
            </Pressable>
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: C.bg},
  scroll:    {padding: 20, paddingBottom: 120},

  heroCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: C.surface, borderRadius: 20,
    borderWidth: 1, borderColor: C.border,
    padding: 16, gap: 16,
  },
  heroInfo: {flex: 1},
  botName:  {fontSize: 24, fontWeight: '900', color: C.text1},
  botRole:  {fontSize: 13, color: C.text2, fontWeight: '600', marginTop: 2},
  onlineRow: {flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8},
  onlineDot: {width: 8, height: 8, borderRadius: 4, backgroundColor: C.success},
  onlineTxt: {fontSize: 13, fontWeight: '700', color: C.success},

  remWrap: {marginTop: 14, gap: 8},
  remRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: C.surface2, borderRadius: 12,
    borderLeftWidth: 3, paddingHorizontal: 14, paddingVertical: 10,
  },
  remIcon: {fontSize: 16},
  remTxt:  {fontSize: 13, fontWeight: '700'},

  statsRow: {
    flexDirection: 'row', marginTop: 14,
    backgroundColor: C.surface, borderRadius: 16,
    borderWidth: 1, borderColor: C.border,
    paddingVertical: 14,
  },
  statBox: {flex: 1, alignItems: 'center'},
  statNum: {fontSize: 22, fontWeight: '900'},
  statLbl: {fontSize: 11, color: C.text2, fontWeight: '600', marginTop: 2},

  sectionTitle: {
    fontSize: 13, fontWeight: '800', letterSpacing: 1,
    color: C.text2, textTransform: 'uppercase',
    marginTop: 22, marginBottom: 12,
  },

  chatBox: {gap: 12},
  bubbleRow:   {flexDirection: 'row', alignItems: 'flex-end', gap: 8},
  bubbleLeft:  {alignSelf: 'flex-start', maxWidth: '88%'},
  bubbleRight: {alignSelf: 'flex-end',   maxWidth: '85%', flexDirection: 'row-reverse'},
  botAva: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: C.surface2, borderWidth: 1, borderColor: C.border,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  bubble:  {paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16},
  bubBot:  {backgroundColor: C.surface2, borderWidth: 1, borderColor: C.border, borderBottomLeftRadius: 4},
  bubUser: {backgroundColor: C.accent, borderBottomRightRadius: 4},
  bubTxt:     {fontSize: 14, color: C.text1, lineHeight: 21, fontWeight: '500'},
  bubTxtUser: {color: '#FFF', fontWeight: '700'},

  chipsGrid: {flexDirection: 'row', flexWrap: 'wrap', gap: 10},
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 22, backgroundColor: C.surface2,
    borderWidth: 1, borderColor: C.border,
  },
  chipPressed: {opacity: 0.6},
  chipIcon: {fontSize: 14},
  chipTxt:  {fontSize: 12, fontWeight: '700', color: C.accent2},

  // ── Robot ──
  robotWrap: {width: 80, height: 110, alignItems: 'center'},
  antStem:   {width: 3, height: 10, backgroundColor: C.accent2, borderRadius: 2},
  antBulb:   {width: 9, height: 9, borderRadius: 5, backgroundColor: C.accent, marginTop: -2, borderWidth: 2, borderColor: C.accent2},
  head: {
    marginTop: 2, width: 58, height: 46, borderRadius: 12,
    backgroundColor: C.surface2, borderWidth: 2, borderColor: C.accent,
    alignItems: 'center', justifyContent: 'center', position: 'relative',
  },
  ear: {position: 'absolute', width: 7, height: 16, borderRadius: 4, backgroundColor: C.surface2, borderWidth: 1.5, borderColor: C.accent},
  faceScreen: {
    width: 42, height: 32, borderRadius: 6, backgroundColor: '#070710',
    borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center', gap: 5,
  },
  eyeRow: {flexDirection: 'row', gap: 8},
  eye:    {width: 12, height: 12, borderRadius: 6, backgroundColor: '#0D0D1A', borderWidth: 2, borderColor: C.accent, alignItems: 'center', justifyContent: 'center'},
  pupil:  {width: 5, height: 5, borderRadius: 3, backgroundColor: C.accent},
  mouth:  {flexDirection: 'row', gap: 4},
  mouthDot: {width: 5, height: 5, borderRadius: 3},
  neck: {width: 16, height: 6, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border},
  body: {
    width: 52, height: 40, borderRadius: 9, backgroundColor: C.surface2,
    borderWidth: 2, borderColor: C.border, alignItems: 'center', justifyContent: 'center', gap: 5,
  },
  chestBadge: {paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, backgroundColor: C.accent},
  chestText:  {fontSize: 8, fontWeight: '900', color: '#FFF', letterSpacing: 1},
  bodyLeds:   {flexDirection: 'row', gap: 5},
  bodyLed:    {width: 6, height: 6, borderRadius: 3},
  legRow: {flexDirection: 'row', gap: 8, marginTop: 2},
  leg:    {width: 11, height: 12, borderRadius: 3, backgroundColor: C.surface2, borderWidth: 1.5, borderColor: C.border},
});
