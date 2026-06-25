import React, {useMemo, useState} from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useTasks} from '../context/TaskContext';
import type {Task} from '../types/Task';

// ─── Design Tokens ────────────────────────────────────────────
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

// ─── Helpers ──────────────────────────────────────────────────
function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

function formatMonthYear(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

function priorityStripeColor(priority: Task['priority']): string {
  if (priority === 'High')   {return C.danger;}
  if (priority === 'Medium') {return C.warn;}
  return C.success;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

// ─── Component ────────────────────────────────────────────────
function CalendarScreen(): React.JSX.Element {
  const {tasks} = useTasks();
  const todayKey = getTodayKey();

  const now = new Date();
  const [viewYear, setViewYear]   = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDay, setSelectedDay] = useState<string | null>(todayKey);

  // Map: dateKey → tasks
  const tasksByDate = useMemo(() => {
    const map: Record<string, Task[]> = {};
    tasks.forEach(t => {
      if (!map[t.dueDate]) {map[t.dueDate] = [];}
      map[t.dueDate].push(t);
    });
    return map;
  }, [tasks]);

  const daysInMonth  = getDaysInMonth(viewYear, viewMonth);
  const firstWeekday = getFirstDayOfMonth(viewYear, viewMonth);

  const goBack = () => {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11); }
    else { setViewMonth(m => m - 1); }
    setSelectedDay(null);
  };

  const goNext = () => {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0); }
    else { setViewMonth(m => m + 1); }
    setSelectedDay(null);
  };

  const selectedTasks = selectedDay ? (tasksByDate[selectedDay] ?? []) : [];

  const renderDay = (dayNum: number) => {
    const key = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    const isToday    = key === todayKey;
    const isSelected = key === selectedDay;
    const hasTasks   = !!tasksByDate[key]?.length;
    const dotColor   = tasksByDate[key]?.some(t => t.status === 'Pending' && t.dueDate < todayKey)
      ? C.danger
      : tasksByDate[key]?.some(t => t.status === 'Completed')
        ? C.success
        : C.accent;

    return (
      <Pressable
        key={key}
        style={[
          styles.dayCell,
          isSelected && styles.dayCellSelected,
          isToday && !isSelected && styles.dayCellToday,
        ]}
        onPress={() => setSelectedDay(key)}>
        <Text style={[
          styles.dayText,
          isSelected && styles.dayTextSelected,
          isToday && !isSelected && styles.dayTextToday,
        ]}>
          {dayNum}
        </Text>
        {hasTasks && (
          <View style={[styles.dot, {backgroundColor: isSelected ? '#FFF' : dotColor}]} />
        )}
      </Pressable>
    );
  };

  // Build calendar grid
  const cells: React.JSX.Element[] = [];
  // Empty leading cells
  for (let i = 0; i < firstWeekday; i++) {
    cells.push(<View key={`empty-${i}`} style={styles.dayCell} />);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(renderDay(d));
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Calendar</Text>
          <Text style={styles.headerSubtitle}>
            {tasks.length} task{tasks.length !== 1 ? 's' : ''} scheduled
          </Text>
        </View>

        {/* Month nav */}
        <View style={styles.monthNav}>
          <Pressable style={styles.navBtn} onPress={goBack}>
            <Text style={styles.navBtnText}>‹</Text>
          </Pressable>
          <Text style={styles.monthLabel}>{formatMonthYear(viewYear, viewMonth)}</Text>
          <Pressable style={styles.navBtn} onPress={goNext}>
            <Text style={styles.navBtnText}>›</Text>
          </Pressable>
        </View>

        {/* Calendar card */}
        <View style={styles.calendarCard}>
          {/* Weekday row */}
          <View style={styles.weekdayRow}>
            {WEEKDAYS.map(d => (
              <Text key={d} style={styles.weekdayText}>{d}</Text>
            ))}
          </View>

          {/* Day grid */}
          <View style={styles.dayGrid}>
            {cells}
          </View>
        </View>

        {/* Legend */}
        <View style={styles.legend}>
          {[
            {color: C.accent,   label: 'Has tasks'},
            {color: C.success,  label: 'Completed'},
            {color: C.danger,   label: 'Overdue'},
          ].map(l => (
            <View key={l.label} style={styles.legendItem}>
              <View style={[styles.legendDot, {backgroundColor: l.color}]} />
              <Text style={styles.legendText}>{l.label}</Text>
            </View>
          ))}
        </View>

        {/* Selected day tasks */}
        {selectedDay && (
          <View style={styles.dayDetail}>
            <Text style={styles.dayDetailTitle}>
              {new Date(selectedDay + 'T12:00:00').toLocaleDateString('en-US', {
                weekday: 'long', month: 'long', day: 'numeric',
              })}
            </Text>

            {selectedTasks.length === 0 ? (
              <View style={styles.noTasksCard}>
                <Text style={styles.noTasksEmoji}>🌿</Text>
                <Text style={styles.noTasksText}>No tasks on this day</Text>
              </View>
            ) : (
              selectedTasks.map(task => {
                const done   = task.status === 'Completed';
                const stripe = done ? C.accent : priorityStripeColor(task.priority);
                return (
                  <View key={task.id} style={styles.taskRow}>
                    <View style={[styles.taskStripe, {backgroundColor: stripe}]} />
                    <View style={styles.taskRowContent}>
                      <Text style={[styles.taskRowTitle, done && styles.taskRowDone]}>
                        {task.title}
                      </Text>
                      <Text style={styles.taskRowMeta}>
                        {task.category}  ·  {task.priority}  ·  {done ? '✓ Done' : '○ Pending'}
                      </Text>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        )}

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
    paddingBottom: 6,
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

  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
    marginBottom: 12,
  },

  navBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  navBtnText: {
    fontSize: 20,
    color: C.text1,
    fontWeight: '700',
    lineHeight: 24,
  },

  monthLabel: {
    fontSize: 17,
    fontWeight: '800',
    color: C.text1,
  },

  calendarCard: {
    backgroundColor: C.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    padding: 16,
  },

  weekdayRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
  },

  weekdayText: {
    width: 36,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
    color: C.text2,
  },

  dayGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },

  dayCell: {
    width: '14.285%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    marginVertical: 2,
  },

  dayCellToday: {
    borderWidth: 1.5,
    borderColor: C.accent,
  },

  dayCellSelected: {
    backgroundColor: C.accent,
  },

  dayText: {
    fontSize: 14,
    fontWeight: '600',
    color: C.text1,
  },

  dayTextToday: {
    color: C.accent2,
    fontWeight: '800',
  },

  dayTextSelected: {
    color: '#FFFFFF',
    fontWeight: '800',
  },

  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginTop: 2,
  },

  legend: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 14,
    paddingHorizontal: 4,
  },

  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  legendText: {
    fontSize: 12,
    color: C.text2,
    fontWeight: '600',
  },

  dayDetail: {
    marginTop: 22,
  },

  dayDetailTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: C.text1,
    marginBottom: 12,
  },

  noTasksCard: {
    alignItems: 'center',
    paddingVertical: 28,
    borderRadius: 16,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
  },

  noTasksEmoji: {
    fontSize: 36,
  },

  noTasksText: {
    marginTop: 10,
    fontSize: 14,
    color: C.text2,
    fontWeight: '600',
  },

  taskRow: {
    flexDirection: 'row',
    borderRadius: 14,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 10,
    overflow: 'hidden',
  },

  taskStripe: {
    width: 4,
  },

  taskRowContent: {
    flex: 1,
    padding: 13,
  },

  taskRowTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: C.text1,
  },

  taskRowDone: {
    color: C.text2,
    textDecorationLine: 'line-through',
  },

  taskRowMeta: {
    marginTop: 5,
    fontSize: 12,
    color: C.text2,
    fontWeight: '500',
  },
});

export default CalendarScreen;