import React, {useMemo} from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {CompositeNavigationProp} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import type {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';
import {SafeAreaView} from 'react-native-safe-area-context';

import {useTasks} from '../context/TaskContext';
import {useUser} from '../context/UserContext';
import type {RootStackParamList} from '../navigation/RootNavigator';
import type {BottomTabParamList} from '../navigation/BottomTabNavigator';
import type {Task} from '../types/Task';

// ─── Design Tokens ───────────────────────────────────────────────
const C = {
  bg:       '#0D0D1A',
  surface:  '#161627',
  surface2: '#1E1E35',
  border:   '#2A2A45',
  accent:   '#7C6FFF',
  accent2:  '#A78BFA',
  success:  '#22D3A5',
  warn:     '#F59E0B',
  danger:   '#FF5572',
  text1:    '#F0EEFF',
  text2:    '#9490B5',
};

type HomeNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<BottomTabParamList, 'Home'>,
  NativeStackNavigationProp<RootStackParamList>
>;

// ─── Helpers ─────────────────────────────────────────────────────
function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getGreeting(): {text: string; emoji: string} {
  const h = new Date().getHours();
  if (h < 12) {return {text: 'Good Morning', emoji: '☀️'};}
  if (h < 17) {return {text: 'Good Afternoon', emoji: '🌤️'};}
  return {text: 'Good Evening', emoji: '🌙'};
}

function getMotivation(pct: number): string {
  if (pct === 100) {return 'Incredible — all done! 🎉';}
  if (pct >= 75)   {return 'Almost there, keep pushing!';}
  if (pct >= 50)   {return 'Halfway through, great work!';}
  if (pct >= 25)   {return 'Good start, keep it up!';}
  return "Let's get things done today!";
}

function priorityStripeColor(p: Task['priority']): string {
  if (p === 'High')   {return C.danger;}
  if (p === 'Medium') {return C.warn;}
  return C.success;
}
function priorityBgColor(p: Task['priority']): string {
  if (p === 'High')   {return '#FF557230';}
  if (p === 'Medium') {return '#F59E0B30';}
  return '#22D3A530';
}
function priorityTextColor(p: Task['priority']): string {
  if (p === 'High')   {return C.danger;}
  if (p === 'Medium') {return C.warn;}
  return C.success;
}

// ─── Component ───────────────────────────────────────────────────
function HomeScreen(): React.JSX.Element {
  const navigation = useNavigation<HomeNavigationProp>();
  const {tasks, toggleTaskStatus} = useTasks();
  const {userName} = useUser();

  const todayKey = getTodayKey();
  const greeting = getGreeting();

  const stats = useMemo(() => {
    const completed  = tasks.filter(t => t.status === 'Completed').length;
    const pending    = tasks.filter(t => t.status === 'Pending').length;
    const overdue    = tasks.filter(t => t.status === 'Pending' && t.dueDate < todayKey).length;
    const todayTasks = tasks.filter(t => t.dueDate === todayKey);
    const pct = tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100);
    return {completed, pending, overdue, todayTasks, pct};
  }, [tasks, todayKey]);

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long', day: 'numeric', month: 'long',
  });

  const statCards = [
    {label: 'Total',   value: tasks.length,    accent: C.accent,  iconBg: '#7C6FFF25', icon: '◈'},
    {label: 'Pending', value: stats.pending,   accent: C.warn,    iconBg: '#F59E0B25', icon: '◷'},
    {label: 'Done',    value: stats.completed, accent: C.success, iconBg: '#22D3A525', icon: '✓'},
    {label: 'Overdue', value: stats.overdue,   accent: C.danger,  iconBg: '#FF557225', icon: '⚠'},
  ];

  const renderTodayTask = (task: Task): React.JSX.Element => {
    const done   = task.status === 'Completed';
    const stripe = done ? C.accent : priorityStripeColor(task.priority);
    return (
      <Pressable
        key={task.id}
        style={({pressed}) => [styles.todayCard, pressed && {opacity: 0.8}]}
        onPress={() => toggleTaskStatus(task.id)}>
        <View style={[styles.priorityStripe, {backgroundColor: stripe}]} />
        <Pressable
          style={[styles.checkCircle, done && {backgroundColor: C.accent, borderColor: C.accent}]}
          onPress={() => toggleTaskStatus(task.id)}>
          {done && <Text style={styles.checkMark}>✓</Text>}
        </Pressable>
        <View style={styles.todayTaskContent}>
          <Text style={[styles.todayTaskTitle, done && styles.todayTaskDone]} numberOfLines={1}>
            {task.title}
          </Text>
          <View style={styles.todayTaskMeta}>
            <View style={[styles.pill, {backgroundColor: priorityBgColor(task.priority)}]}>
              <Text style={[styles.pillText, {color: priorityTextColor(task.priority)}]}>
                {task.priority}
              </Text>
            </View>
            <View style={[styles.pill, {backgroundColor: '#7C6FFF20', marginLeft: 6}]}>
              <Text style={[styles.pillText, {color: C.accent2}]}>{task.category}</Text>
            </View>
          </View>
        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* ── Header ── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.greetingEmoji}>{greeting.emoji}</Text>
            <View>
              <Text style={styles.greetingText}>{greeting.text}, {userName}!</Text>
              <Text style={styles.dateText}>{formattedDate}</Text>
            </View>
          </View>
          <Pressable
            style={({pressed}) => [styles.avatarRing, pressed && {opacity: 0.75}]}
            onPress={() => navigation.navigate('Profile')}>
            <View style={styles.avatar}>
              <Text style={styles.avatarInitial}>{userName.charAt(0).toUpperCase()}</Text>
            </View>
          </Pressable>
        </View>

        {/* ── Bot teaser card ── */}
        <Pressable
          style={({pressed}) => [styles.botCard, pressed && {opacity: 0.85}]}
          onPress={() => navigation.navigate('Bot')}>
          {/* Robot face preview */}
          <View style={styles.botIconWrap}>
            {/* Head */}
            <View style={styles.miniHead}>
              <View style={styles.miniEyeRow}>
                <View style={styles.miniEye} />
                <View style={styles.miniEye} />
              </View>
              <View style={styles.miniMouth} />
            </View>
            {/* Antenna */}
            <View style={styles.miniAntenna} />
            <View style={styles.miniAntennaBulb} />
          </View>

          <View style={styles.botCardContent}>
            <Text style={styles.botCardTitle}>Bolt — AI Task Guide</Text>
            <Text style={styles.botCardSub} numberOfLines={1}>
              {stats.overdue > 0
                ? `⚠ ${stats.overdue} overdue · tap me for help!`
                : stats.pct === 100
                  ? '🎉 All done! Ask me what\'s next'
                  : `${stats.pct}% complete · tap for tips & guidance`}
            </Text>
          </View>

          <View style={styles.botChevron}>
            <Text style={styles.botChevronText}>›</Text>
          </View>
        </Pressable>

        {/* ── Hero Progress Card ── */}
        <View style={styles.heroCard}>
          <View style={styles.heroCircle} />
          <Text style={styles.heroLabel}>Overall Progress</Text>
          <View style={styles.heroRow}>
            <Text style={styles.heroTitle} numberOfLines={2}>{getMotivation(stats.pct)}</Text>
            <Text style={styles.heroPct}>{stats.pct}%</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, {width: `${stats.pct}%`}]} />
          </View>
          <Text style={styles.progressDesc}>{stats.completed} of {tasks.length} tasks completed</Text>
        </View>

        {/* ── Overview Grid ── */}
        <Text style={styles.sectionTitle}>Overview</Text>
        <View style={styles.statGrid}>
          {statCards.map(card => (
            <View key={card.label} style={[styles.statCard, {borderTopColor: card.accent}]}>
              <View style={[styles.statIconBox, {backgroundColor: card.iconBg}]}>
                <Text style={[styles.statIcon, {color: card.accent}]}>{card.icon}</Text>
              </View>
              <Text style={styles.statNumber}>{card.value}</Text>
              <Text style={styles.statLabel}>{card.label}</Text>
            </View>
          ))}
        </View>

        {/* ── Today's Tasks ── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today's Tasks</Text>
          {stats.todayTasks.length > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{stats.todayTasks.length}</Text>
            </View>
          )}
        </View>

        {stats.todayTasks.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>🎯</Text>
            <Text style={styles.emptyTitle}>All clear for today!</Text>
            <Text style={styles.emptyDesc}>No tasks scheduled. Add one to get started.</Text>
          </View>
        ) : (
          <View style={styles.todayList}>
            {stats.todayTasks.slice(0, 4).map(renderTodayTask)}
          </View>
        )}

        {/* ── Add Task Button ── */}
        <Pressable
          style={({pressed}) => [styles.addBtn, pressed && {opacity: 0.85}]}
          onPress={() => navigation.navigate('AddTask')}>
          <Text style={styles.addBtnIcon}>＋</Text>
          <Text style={styles.addBtnText}>Add New Task</Text>
        </Pressable>

      </ScrollView>

      {/* ── Floating Robot FAB ── */}
      <Pressable
        style={styles.robotFab}
        onPress={() => navigation.navigate('Bot')}>
        <Text style={styles.robotFabIcon}>🤖</Text>
      </Pressable>

    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: C.bg},

  scroll: {paddingHorizontal: 20, paddingTop: 14, paddingBottom: 130},

  // Header
  header: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  headerLeft: {flexDirection: 'row', alignItems: 'center', gap: 10},
  greetingEmoji: {fontSize: 28},
  greetingText: {fontSize: 22, fontWeight: '800', color: C.text1, letterSpacing: 0.3},
  dateText: {marginTop: 2, fontSize: 13, color: C.text2},
  avatarRing: {
    width: 52, height: 52, borderRadius: 26,
    borderWidth: 2, borderColor: C.accent,
    alignItems: 'center', justifyContent: 'center',
  },
  avatar: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center',
  },
  avatarInitial: {fontSize: 18, fontWeight: '800', color: '#FFF'},

  // Bot teaser card
  botCard: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface2,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: C.accent + '60',
    padding: 14,
    gap: 12,
  },
  botIconWrap: {
    width: 48, height: 48,
    borderRadius: 14,
    backgroundColor: '#7C6FFF18',
    borderWidth: 1,
    borderColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  miniHead: {
    width: 28, height: 22, borderRadius: 6,
    backgroundColor: C.surface,
    borderWidth: 1.5, borderColor: C.accent,
    alignItems: 'center', justifyContent: 'center',
    gap: 3,
  },
  miniEyeRow: {flexDirection: 'row', gap: 5},
  miniEye: {
    width: 5, height: 5, borderRadius: 3,
    backgroundColor: C.accent,
  },
  miniMouth: {
    width: 12, height: 2, borderRadius: 1,
    backgroundColor: C.success,
  },
  miniAntenna: {
    position: 'absolute', top: 3,
    width: 1.5, height: 6,
    backgroundColor: C.accent2,
  },
  miniAntennaBulb: {
    position: 'absolute', top: 0,
    width: 5, height: 5, borderRadius: 3,
    backgroundColor: C.accent,
  },
  botCardContent: {flex: 1},
  botCardTitle: {fontSize: 14, fontWeight: '800', color: C.text1},
  botCardSub: {fontSize: 12, color: C.text2, marginTop: 3, fontWeight: '500'},
  botChevron: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: C.accent + '25',
    alignItems: 'center', justifyContent: 'center',
  },
  botChevronText: {fontSize: 18, color: C.accent2, fontWeight: '700'},

  // Hero card
  heroCard: {
    marginTop: 18, padding: 22, borderRadius: 24,
    backgroundColor: C.surface, borderWidth: 1, borderColor: C.border,
    overflow: 'hidden', elevation: 6,
  },
  heroCircle: {
    position: 'absolute', right: -30, top: -30,
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: '#7C6FFF12',
  },
  heroLabel: {fontSize: 12, fontWeight: '700', letterSpacing: 1.2, color: C.accent2, textTransform: 'uppercase'},
  heroRow: {flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginTop: 10},
  heroTitle: {flex: 1, marginRight: 12, fontSize: 19, fontWeight: '800', color: C.text1, lineHeight: 26},
  heroPct: {fontSize: 36, fontWeight: '900', color: C.accent2},
  progressTrack: {height: 6, marginTop: 16, borderRadius: 3, backgroundColor: C.border, overflow: 'hidden'},
  progressFill: {height: '100%', borderRadius: 3, backgroundColor: C.accent},
  progressDesc: {marginTop: 10, fontSize: 13, color: C.text2},

  // Section
  sectionHeader: {flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 28, marginBottom: 14},
  sectionTitle: {fontSize: 18, fontWeight: '800', color: C.text1, marginTop: 26},
  countBadge: {marginTop: 26, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, backgroundColor: C.accent},
  countBadgeText: {fontSize: 12, fontWeight: '800', color: '#FFF'},

  // Stat grid
  statGrid: {flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 14},
  statCard: {
    width: '47%', padding: 16, borderRadius: 18,
    backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderTopWidth: 3,
  },
  statIconBox: {width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center'},
  statIcon: {fontSize: 18, fontWeight: '700'},
  statNumber: {marginTop: 12, fontSize: 30, fontWeight: '900', color: C.text1},
  statLabel: {marginTop: 2, fontSize: 13, color: C.text2, fontWeight: '600'},

  // Today tasks
  todayList: {gap: 10, marginTop: 0},
  todayCard: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 16, backgroundColor: C.surface,
    borderWidth: 1, borderColor: C.border, overflow: 'hidden',
  },
  priorityStripe: {width: 4, alignSelf: 'stretch'},
  checkCircle: {
    width: 32, height: 32, borderRadius: 16,
    borderWidth: 2, borderColor: C.border,
    backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center',
    marginHorizontal: 12,
  },
  checkMark: {fontSize: 14, fontWeight: '800', color: '#FFF'},
  todayTaskContent: {flex: 1, paddingVertical: 14, paddingRight: 14},
  todayTaskTitle: {fontSize: 15, fontWeight: '700', color: C.text1},
  todayTaskDone: {color: C.text2, textDecorationLine: 'line-through'},
  todayTaskMeta: {flexDirection: 'row', marginTop: 7},
  pill: {paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6},
  pillText: {fontSize: 11, fontWeight: '700'},

  // Empty
  emptyCard: {
    marginTop: 14, alignItems: 'center', padding: 34,
    borderRadius: 20, backgroundColor: C.surface,
    borderWidth: 1, borderColor: C.border,
  },
  emptyEmoji: {fontSize: 44},
  emptyTitle: {marginTop: 14, fontSize: 17, fontWeight: '800', color: C.text1},
  emptyDesc: {marginTop: 6, textAlign: 'center', fontSize: 13, color: C.text2, lineHeight: 19},

  // Add button
  addBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    marginTop: 24, paddingVertical: 17, borderRadius: 16,
    backgroundColor: C.accent, elevation: 8, gap: 8,
  },
  addBtnIcon: {fontSize: 22, color: '#FFF', fontWeight: '300', lineHeight: 24},
  addBtnText: {fontSize: 16, fontWeight: '800', color: '#FFF', letterSpacing: 0.3},

  // Floating robot FAB
  robotFab: {
    position: 'absolute',
    bottom: 95,
    right: 20,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 12,
    borderWidth: 2,
    borderColor: C.accent2,
  },
  robotFabIcon: {fontSize: 26},
});

export default HomeScreen;