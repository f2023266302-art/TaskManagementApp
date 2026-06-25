import React, {useMemo} from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useTasks} from '../context/TaskContext';

// ─── Design Tokens ────────────────────────────────────────────
const C = {
  bg:      '#0D0D1A',
  surface: '#161627',
  border:  '#2A2A45',
  accent:  '#7C6FFF',
  accent2: '#A78BFA',
  success: '#22D3A5',
  warn:    '#F59E0B',
  danger:  '#FF5572',
  text1:   '#F0EEFF',
  text2:   '#9490B5',
};

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// ─── Bar chart helper ─────────────────────────────────────────
function Bar({value, max, color}: {value: number; max: number; color: string}) {
  const pct = max === 0 ? 0 : Math.round((value / max) * 100);
  return (
    <View style={barStyles.track}>
      <View style={[barStyles.fill, {width: `${pct}%`, backgroundColor: color}]} />
    </View>
  );
}

const barStyles = StyleSheet.create({
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#2A2A45',
    overflow: 'hidden',
    flex: 1,
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
});

// ─── Component ────────────────────────────────────────────────
function StatisticsScreen(): React.JSX.Element {
  const {tasks} = useTasks();
  const todayKey = getTodayKey();

  const stats = useMemo(() => {
    const total     = tasks.length;
    const completed = tasks.filter(t => t.status === 'Completed').length;
    const pending   = tasks.filter(t => t.status === 'Pending').length;
    const overdue   = tasks.filter(t => t.status === 'Pending' && t.dueDate < todayKey).length;
    const high      = tasks.filter(t => t.priority === 'High').length;
    const medium    = tasks.filter(t => t.priority === 'Medium').length;
    const low       = tasks.filter(t => t.priority === 'Low').length;
    const pct       = total === 0 ? 0 : Math.round((completed / total) * 100);

    // Category breakdown
    const categoryMap: Record<string, number> = {};
    tasks.forEach(t => {
      categoryMap[t.category] = (categoryMap[t.category] ?? 0) + 1;
    });
    const categories = Object.entries(categoryMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return {total, completed, pending, overdue, high, medium, low, pct, categories};
  }, [tasks, todayKey]);

  // ── Top stat cards
  const topCards = [
    {label: 'Total',     value: stats.total,     color: C.accent,  icon: '◈', bg: '#7C6FFF18'},
    {label: 'Completed', value: stats.completed, color: C.success, icon: '✓', bg: '#22D3A518'},
    {label: 'Pending',   value: stats.pending,   color: C.warn,    icon: '◷', bg: '#F59E0B18'},
    {label: 'Overdue',   value: stats.overdue,   color: C.danger,  icon: '⚠', bg: '#FF557218'},
  ];

  // ── Priority rows
  const priorityRows = [
    {label: 'High',   value: stats.high,   color: C.danger,  pct: stats.total ? Math.round((stats.high / stats.total) * 100) : 0},
    {label: 'Medium', value: stats.medium, color: C.warn,    pct: stats.total ? Math.round((stats.medium / stats.total) * 100) : 0},
    {label: 'Low',    value: stats.low,    color: C.success, pct: stats.total ? Math.round((stats.low / stats.total) * 100) : 0},
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Statistics</Text>
          <Text style={styles.headerSubtitle}>Your productivity at a glance</Text>
        </View>

        {/* Completion ring card */}
        <View style={styles.ringCard}>
          <View style={styles.ringCircle}>
            <Text style={styles.ringPct}>{stats.pct}%</Text>
            <Text style={styles.ringLabel}>Done</Text>
          </View>

          <View style={styles.ringDetails}>
            <Text style={styles.ringTitle}>Completion Rate</Text>
            <Text style={styles.ringDesc}>
              {stats.completed} of {stats.total} tasks completed
            </Text>

            {/* Mini progress */}
            <View style={styles.miniBar}>
              <View
                style={[
                  styles.miniBarFill,
                  {width: `${stats.pct}%`},
                ]}
              />
            </View>

            <Text style={styles.ringHint}>
              {stats.overdue > 0
                ? `⚠ ${stats.overdue} task${stats.overdue > 1 ? 's' : ''} overdue`
                : stats.pct === 100
                  ? '🎉 All tasks complete!'
                  : `${stats.pending} remaining`}
            </Text>
          </View>
        </View>

        {/* 2×2 stat grid */}
        <View style={styles.statGrid}>
          {topCards.map(card => (
            <View key={card.label} style={[styles.statCard, {borderTopColor: card.color}]}>
              <View style={[styles.statIcon, {backgroundColor: card.bg}]}>
                <Text style={[styles.statIconText, {color: card.color}]}>{card.icon}</Text>
              </View>
              <Text style={styles.statNumber}>{card.value}</Text>
              <Text style={styles.statLabel}>{card.label}</Text>
            </View>
          ))}
        </View>

        {/* Priority Breakdown */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Priority Breakdown</Text>

          {stats.total === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No tasks to analyse yet.</Text>
            </View>
          ) : (
            <View style={styles.card}>
              {priorityRows.map((row, i) => (
                <View key={row.label} style={[styles.priorityRow, i > 0 && styles.priorityRowBorder]}>
                  <View style={styles.priorityLeft}>
                    <View style={[styles.priorityDot, {backgroundColor: row.color}]} />
                    <Text style={styles.priorityLabel}>{row.label}</Text>
                  </View>
                  <Bar value={row.value} max={stats.total} color={row.color} />
                  <View style={styles.priorityRight}>
                    <Text style={[styles.priorityValue, {color: row.color}]}>{row.value}</Text>
                    <Text style={styles.priorityPct}>{row.pct}%</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Category Breakdown */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Top Categories</Text>

          {stats.categories.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No categories to show yet.</Text>
            </View>
          ) : (
            <View style={styles.card}>
              {stats.categories.map(([cat, count], i) => {
                const pct = stats.total === 0 ? 0 : Math.round((count / stats.total) * 100);
                const hue = (i * 67 + 260) % 360;
                const color = `hsl(${hue}, 70%, 65%)`;
                return (
                  <View key={cat} style={[styles.catRow, i > 0 && styles.catRowBorder]}>
                    <View style={styles.catLeft}>
                      <View style={[styles.catDot, {backgroundColor: color}]} />
                      <Text style={styles.catLabel} numberOfLines={1}>{cat}</Text>
                    </View>
                    <Bar value={count} max={stats.total} color={color} />
                    <View style={styles.catRight}>
                      <Text style={[styles.catCount, {color}]}>{count}</Text>
                      <Text style={styles.catPct}>{pct}%</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bg,
  },

  scroll: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },

  header: {
    paddingTop: 20,
    paddingBottom: 8,
  },

  headerTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: C.text1,
  },

  headerSubtitle: {
    marginTop: 3,
    fontSize: 13,
    color: C.text2,
    fontWeight: '600',
  },

  // Completion ring card
  ringCard: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 22,
    padding: 20,
    gap: 20,
  },

  ringCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 5,
    borderColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  ringPct: {
    fontSize: 22,
    fontWeight: '900',
    color: C.text1,
  },

  ringLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: C.text2,
    marginTop: 1,
  },

  ringDetails: {
    flex: 1,
  },

  ringTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: C.text1,
  },

  ringDesc: {
    marginTop: 4,
    fontSize: 13,
    color: C.text2,
  },

  miniBar: {
    height: 5,
    borderRadius: 3,
    backgroundColor: C.border,
    marginTop: 12,
    overflow: 'hidden',
  },

  miniBarFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: C.accent,
  },

  ringHint: {
    marginTop: 8,
    fontSize: 12,
    color: C.text2,
    fontWeight: '600',
  },

  // Stat grid
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 18,
  },

  statCard: {
    width: '47%',
    padding: 16,
    borderRadius: 18,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderTopWidth: 3,
  },

  statIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  statIconText: {
    fontSize: 17,
    fontWeight: '700',
  },

  statNumber: {
    marginTop: 12,
    fontSize: 30,
    fontWeight: '900',
    color: C.text1,
  },

  statLabel: {
    marginTop: 2,
    fontSize: 13,
    fontWeight: '600',
    color: C.text2,
  },

  // Sections
  section: {
    marginTop: 26,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: C.text1,
    marginBottom: 12,
  },

  card: {
    backgroundColor: C.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },

  emptyCard: {
    padding: 24,
    alignItems: 'center',
    backgroundColor: C.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
  },

  emptyText: {
    fontSize: 14,
    color: C.text2,
  },

  // Priority rows
  priorityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 10,
  },

  priorityRowBorder: {
    borderTopWidth: 1,
    borderTopColor: C.border,
  },

  priorityLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 70,
    gap: 7,
  },

  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  priorityLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: C.text1,
  },

  priorityRight: {
    alignItems: 'flex-end',
    width: 40,
  },

  priorityValue: {
    fontSize: 14,
    fontWeight: '800',
  },

  priorityPct: {
    fontSize: 11,
    color: C.text2,
    fontWeight: '600',
  },

  // Category rows
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    gap: 10,
  },

  catRowBorder: {
    borderTopWidth: 1,
    borderTopColor: C.border,
  },

  catLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 90,
    gap: 7,
  },

  catDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    flexShrink: 0,
  },

  catLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: C.text1,
    flex: 1,
  },

  catRight: {
    alignItems: 'flex-end',
    width: 40,
  },

  catCount: {
    fontSize: 14,
    fontWeight: '800',
  },

  catPct: {
    fontSize: 11,
    color: C.text2,
    fontWeight: '600',
  },
});

export default StatisticsScreen;