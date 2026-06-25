import React, {useEffect, useState} from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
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

// ── Completely static robot — no animations whatsoever ──────────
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

// ── Main ────────────────────────────────────────────────────────
interface Props { visible: boolean; onClose: () => void; }

export default function AssistantModal({visible, onClose}: Props) {
  const {tasks}    = useTasks();
  const {userName} = useUser();

  const todayKey   = getTodayKey();
  const completed  = tasks.filter(t => t.status === 'Completed').length;
  const overdue    = tasks.filter(t => t.status === 'Pending' && t.dueDate < todayKey).length;
  const todayCount = tasks.filter(t => t.dueDate === todayKey).length;
  const pending    = tasks.filter(t => t.status === 'Pending').length;
  const pct        = tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100);

  const [messages, setMessages] = useState<Message[]>([]);

  const opening = (): string => {
    if (tasks.length === 0) {return `Hey ${userName}! 👋 I'm Bolt. No tasks yet — tap ＋ to add your first!`;}
    if (overdue > 0)        {return `Hey ${userName}! ⚠️ You have ${overdue} overdue task${overdue > 1 ? 's' : ''}. Check Tasks → Pending!`;}
    if (pct === 100)        {return `Amazing ${userName}! 🎉 ALL tasks complete — you're crushing it!`;}
    if (todayCount > 0)     {return `Hey ${userName}! ☀️ ${todayCount} task${todayCount > 1 ? 's' : ''} due today. You're ${pct}% done — keep going!`;}
    return `Hey ${userName}! 🤖 I'm Bolt. ${pending} task${pending !== 1 ? 's' : ''} pending, ${pct}% done. Ask me anything!`;
  };

  useEffect(() => {
    if (visible) {
      setMessages([{id: 'init', from: 'bot', text: opening()}]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const handleChip = (chip: Chip) => {
    const ts = String(Date.now());
    setMessages(prev => [
      ...prev,
      {id: ts + 'u', from: 'user', text: chip.icon + ' ' + chip.label},
      {id: ts + 'b', from: 'bot',  text: chip.reply},
    ]);
  };

  const chips: Chip[] = [
    {icon: '📋', label: 'Add a task',
     reply: 'Tap the purple ＋ button on Home or Tasks. Fill in title, category, priority and due date — then Save! 🚀'},
    {icon: '🔍', label: 'Search tasks',
     reply: 'Go to Tasks screen — search bar at top filters instantly. Also use the filter chips (All, Pending, High…)!'},
    {icon: '📅', label: 'Calendar',
     reply: 'Calendar shows a monthly grid. Dots = tasks: 🟣 pending, 🟢 done, 🔴 overdue. Tap a day to see its tasks!'},
    {icon: '📊', label: 'My stats',
     reply: `${userName}'s stats:\n✅ Done: ${completed}  ⏳ Pending: ${pending}  ⚠ Overdue: ${overdue}\n📈 ${pct}% complete!\n\nSee full charts in the Statistics tab.`},
    {icon: '✅', label: 'Complete tasks',
     reply: 'Tap the ○ circle on any task card to mark it done ✓. Tap again to undo anytime. ✨'},
    {icon: '✏️', label: 'Edit my name',
     reply: 'Profile tab → tap ✏️ next to your name → type new name → Save. Home greeting updates instantly!'},
    {icon: '💡', label: 'Productivity tip',
     reply: `Tip for you, ${userName}: 🎯 The "2-minute rule" — if it takes under 2 mins, do it NOW. Small wins = big momentum! 🚀`},
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent>

      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />

        <View style={styles.sheet}>
          {/* Handle */}
          <View style={styles.handle} />

          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.onlineRow}>
              <View style={styles.onlineDot} />
              <Text style={styles.onlineText}>Bolt is online</Text>
            </View>
            <Pressable style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeTxt}>✕</Text>
            </Pressable>
          </View>

          {/* Robot + info */}
          <View style={styles.heroSection}>
            <RobotFace />
            <View style={styles.heroInfo}>
              <Text style={styles.botName}>Bolt</Text>
              <Text style={styles.botRole}>AI Productivity Guide</Text>
              <View style={styles.statRow}>
                <View style={[styles.statChip, {backgroundColor: '#22D3A514'}]}>
                  <Text style={[styles.statChipTxt, {color: C.success}]}>✓ {completed} done</Text>
                </View>
                <View style={[styles.statChip, {backgroundColor: '#FF557214'}]}>
                  <Text style={[styles.statChipTxt, {color: C.danger}]}>⚠ {overdue} late</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Chat */}
          <ScrollView
            style={styles.chat}
            contentContainerStyle={styles.chatPad}
            showsVerticalScrollIndicator={false}>
            {messages.map(msg => (
              <View
                key={msg.id}
                style={[
                  styles.bubbleRow,
                  msg.from === 'user' ? styles.bubbleRowRight : styles.bubbleRowLeft,
                ]}>
                {msg.from === 'bot' && (
                  <View style={styles.botAvatar}>
                    <Text style={styles.botAvatarIcon}>🤖</Text>
                  </View>
                )}
                <View style={[styles.bubble, msg.from === 'bot' ? styles.bubbleBot : styles.bubbleUser]}>
                  <Text style={[styles.bubbleTxt, msg.from === 'user' && styles.bubbleTxtUser]}>
                    {msg.text}
                  </Text>
                </View>
              </View>
            ))}
          </ScrollView>

          {/* Chips */}
          <View style={styles.chipsSection}>
            <Text style={styles.chipsHeading}>ASK ME ABOUT...</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
              {chips.map(chip => (
                <Pressable
                  key={chip.label}
                  style={({pressed}) => [styles.chip, pressed && styles.chipPressed]}
                  onPress={() => handleChip(chip)}>
                  <Text style={styles.chipIcon}>{chip.icon}</Text>
                  <Text style={styles.chipTxt}>{chip.label}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay:  {flex: 1, justifyContent: 'flex-end', backgroundColor: '#00000070'},
  backdrop: {flex: 1},

  sheet: {
    backgroundColor: C.bg,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    borderWidth: 1, borderBottomWidth: 0, borderColor: '#3A3A60',
    paddingBottom: 28, maxHeight: '88%',
  },

  handle: {width: 40, height: 4, borderRadius: 2, backgroundColor: C.border, alignSelf: 'center', marginTop: 12},

  headerRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 18, paddingVertical: 10,
  },
  onlineRow:  {flexDirection: 'row', alignItems: 'center', gap: 6},
  onlineDot:  {width: 8, height: 8, borderRadius: 4, backgroundColor: C.success},
  onlineText: {fontSize: 13, fontWeight: '700', color: C.success},
  closeBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: C.surface, borderWidth: 1, borderColor: C.border,
    alignItems: 'center', justifyContent: 'center',
  },
  closeTxt: {fontSize: 13, color: C.text2, fontWeight: '700'},

  heroSection: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 18, paddingBottom: 14, gap: 14,
  },
  heroInfo: {flex: 1},
  botName:  {fontSize: 22, fontWeight: '900', color: C.text1},
  botRole:  {fontSize: 13, color: C.text2, fontWeight: '600', marginTop: 2},
  statRow:  {flexDirection: 'row', gap: 8, marginTop: 10},
  statChip: {paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10},
  statChipTxt: {fontSize: 12, fontWeight: '800'},

  divider: {height: 1, backgroundColor: C.border},

  chat:    {maxHeight: 190},
  chatPad: {padding: 16, gap: 12},

  bubbleRow:      {flexDirection: 'row', alignItems: 'flex-end', gap: 6},
  bubbleRowLeft:  {alignSelf: 'flex-start', maxWidth: '90%'},
  bubbleRowRight: {alignSelf: 'flex-end',   maxWidth: '85%', flexDirection: 'row-reverse'},

  botAvatar: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: C.surface2, borderWidth: 1, borderColor: C.border,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  botAvatarIcon: {fontSize: 13},

  bubble:     {paddingHorizontal: 13, paddingVertical: 10, borderRadius: 16},
  bubbleBot:  {backgroundColor: C.surface2, borderWidth: 1, borderColor: C.border, borderBottomLeftRadius: 4},
  bubbleUser: {backgroundColor: C.accent, borderBottomRightRadius: 4},
  bubbleTxt:     {fontSize: 14, color: C.text1, lineHeight: 21, fontWeight: '500'},
  bubbleTxtUser: {color: '#FFF', fontWeight: '700'},

  chipsSection: {marginTop: 8, borderTopWidth: 1, borderTopColor: C.border, paddingTop: 12},
  chipsHeading: {fontSize: 10, fontWeight: '800', letterSpacing: 1.2, color: C.text2, paddingHorizontal: 18, marginBottom: 10},
  chipsRow:     {paddingHorizontal: 16, gap: 8},
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 12, paddingVertical: 9,
    borderRadius: 22, backgroundColor: C.surface2,
    borderWidth: 1, borderColor: C.border,
  },
  chipPressed: {opacity: 0.6},
  chipIcon: {fontSize: 13},
  chipTxt:  {fontSize: 12, fontWeight: '700', color: C.accent2},

  // ── Static Robot ──
  robotWrap: {width: 80, height: 118, alignItems: 'center'},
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
