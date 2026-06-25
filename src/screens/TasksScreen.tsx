import React, {useState} from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {SafeAreaView} from 'react-native-safe-area-context';

import {useTasks} from '../context/TaskContext';
import type {RootStackParamList} from '../navigation/RootNavigator';
import type {Task} from '../types/Task';

// ─── Design Tokens ─────────────────────────────────────────────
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

type TasksNavigationProp = NativeStackNavigationProp<RootStackParamList>;

// ─── Filter chip definitions ───────────────────────────────────
type FilterKey = 'All' | 'Pending' | 'Completed' | 'High' | 'Medium' | 'Low';

const FILTERS: FilterKey[] = ['All', 'Pending', 'Completed', 'High', 'Medium', 'Low'];

// ─── Priority helpers ──────────────────────────────────────────
function priorityStripeColor(priority: Task['priority']): string {
  if (priority === 'High')   {return C.danger;}
  if (priority === 'Medium') {return C.warn;}
  return C.success;
}

function priorityTextColor(priority: Task['priority']): string {
  if (priority === 'High')   {return C.danger;}
  if (priority === 'Medium') {return C.warn;}
  return C.success;
}

function priorityBgColor(priority: Task['priority']): string {
  if (priority === 'High')   {return '#FF557228';}
  if (priority === 'Medium') {return '#F59E0B28';}
  return '#22D3A528';
}

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function formatDueDate(dateStr: string): string {
  const todayKey = getTodayKey();
  if (dateStr === todayKey) {return 'Today';}
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const d = new Date(
      parseInt(parts[0], 10),
      parseInt(parts[1], 10) - 1,
      parseInt(parts[2], 10),
    );
    return d.toLocaleDateString('en-US', {month: 'short', day: 'numeric'});
  }
  return dateStr;
}

// ─── Component ─────────────────────────────────────────────────
function TasksScreen(): React.JSX.Element {
  const navigation = useNavigation<TasksNavigationProp>();
  const {tasks, toggleTaskStatus, deleteTask} = useTasks();

  const [searchText, setSearchText]   = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterKey>('All');

  const todayKey = getTodayKey();

  // Apply search + filter
  const filteredTasks = tasks.filter(task => {
    const matchSearch = task.title
      .toLowerCase()
      .includes(searchText.trim().toLowerCase());

    if (!matchSearch) {return false;}

    if (activeFilter === 'All')       {return true;}
    if (activeFilter === 'Pending')   {return task.status === 'Pending';}
    if (activeFilter === 'Completed') {return task.status === 'Completed';}
    return task.priority === activeFilter;
  });

  const confirmDelete = (task: Task): void => {
    Alert.alert(
      'Delete Task',
      `Delete "${task.title}"?`,
      [
        {text: 'Cancel', style: 'cancel'},
        {text: 'Delete', style: 'destructive', onPress: () => deleteTask(task.id)},
      ],
    );
  };

  const renderTask = ({item}: {item: Task}): React.JSX.Element => {
    const done       = item.status === 'Completed';
    const stripe     = done ? C.accent : priorityStripeColor(item.priority);
    const isOverdue  = item.status === 'Pending' && item.dueDate < todayKey;
    const dueDateStr = formatDueDate(item.dueDate);

    return (
      <View style={styles.taskCard}>
        {/* Left priority stripe */}
        <View style={[styles.stripe, {backgroundColor: stripe}]} />

        {/* Toggle button */}
        <Pressable
          style={[styles.checkCircle, done && {backgroundColor: C.accent, borderColor: C.accent}]}
          onPress={() => toggleTaskStatus(item.id)}>
          {done && <Text style={styles.checkMark}>✓</Text>}
        </Pressable>

        {/* Content */}
        <View style={styles.taskContent}>
          <Text
            style={[styles.taskTitle, done && styles.taskTitleDone]}
            numberOfLines={1}>
            {item.title}
          </Text>

          {item.description ? (
            <Text style={styles.taskDesc} numberOfLines={1}>
              {item.description}
            </Text>
          ) : null}

          {/* Pills row */}
          <View style={styles.pillRow}>
            <View style={[styles.pill, {backgroundColor: priorityBgColor(item.priority)}]}>
              <Text style={[styles.pillText, {color: priorityTextColor(item.priority)}]}>
                {item.priority}
              </Text>
            </View>

            <View style={[styles.pill, {backgroundColor: '#7C6FFF20', marginLeft: 6}]}>
              <Text style={[styles.pillText, {color: C.accent2}]}>
                {item.category}
              </Text>
            </View>
          </View>

          {/* Due date */}
          <Text style={[styles.dueDate, isOverdue && styles.dueDateOverdue]}>
            {isOverdue ? '⚠ Overdue · ' : '📅 '}{dueDateStr}
          </Text>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Pressable
            style={styles.editBtn}
            onPress={() => navigation.navigate('EditTask', {taskId: item.id})}>
            <Text style={styles.editBtnText}>✏️</Text>
          </Pressable>

          <Pressable
            style={styles.deleteBtn}
            onPress={() => confirmDelete(item)}>
            <Text style={styles.deleteBtnText}>🗑</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>

      {/* ── Header ── */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>My Tasks</Text>
          <Text style={styles.headerSubtitle}>
            {tasks.length === 0
              ? 'No tasks yet'
              : `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'} total`}
          </Text>
        </View>

        <Pressable
          style={({pressed}) => [styles.addFab, pressed && {opacity: 0.8}]}
          onPress={() => navigation.navigate('AddTask')}>
          <Text style={styles.addFabText}>＋</Text>
        </Pressable>
      </View>

      {/* ── Search bar ── */}
      <View style={styles.searchBar}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search tasks..."
          placeholderTextColor={C.text2}
          value={searchText}
          onChangeText={setSearchText}
        />
        {searchText.length > 0 && (
          <Pressable onPress={() => setSearchText('')}>
            <Text style={styles.clearBtn}>✕</Text>
          </Pressable>
        )}
      </View>

      {/* ── Filter chips ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}>
        {FILTERS.map(f => {
          const active = f === activeFilter;
          return (
            <Pressable
              key={f}
              style={[styles.filterChip, active && styles.filterChipActive]}
              onPress={() => setActiveFilter(f)}>
              <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                {f}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* ── Task list ── */}
      <FlatList
        data={filteredTasks}
        keyExtractor={item => item.id}
        renderItem={renderTask}
        contentContainerStyle={[
          styles.listContent,
          filteredTasks.length === 0 && styles.listEmpty,
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>
              {searchText || activeFilter !== 'All' ? '🔎' : '📋'}
            </Text>
            <Text style={styles.emptyTitle}>
              {searchText || activeFilter !== 'All'
                ? 'No matching tasks'
                : 'No tasks yet'}
            </Text>
            <Text style={styles.emptyMsg}>
              {searchText || activeFilter !== 'All'
                ? 'Try a different search or filter.'
                : 'Tap the + button to create your first task.'}
            </Text>

            {!searchText && activeFilter === 'All' && (
              <Pressable
                style={styles.emptyAddBtn}
                onPress={() => navigation.navigate('AddTask')}>
                <Text style={styles.emptyAddBtnText}>＋  Add Task</Text>
              </Pressable>
            )}
          </View>
        }
      />
    </SafeAreaView>
  );
}

// ─── Styles ────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bg,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 14,
  },

  headerTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: C.text1,
    letterSpacing: 0.3,
  },

  headerSubtitle: {
    marginTop: 3,
    fontSize: 13,
    color: C.text2,
    fontWeight: '600',
  },

  addFab: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
  },

  addFabText: {
    fontSize: 26,
    color: '#FFFFFF',
    fontWeight: '300',
    lineHeight: 30,
    marginTop: -2,
  },

  // Search bar
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 12,
  },

  searchIcon: {
    fontSize: 16,
    marginRight: 8,
  },

  searchInput: {
    flex: 1,
    fontSize: 15,
    color: C.text1,
    fontWeight: '500',
    padding: 0,
  },

  clearBtn: {
    fontSize: 14,
    color: C.text2,
    paddingHorizontal: 4,
  },

  // Filter chips
  filterRow: {
    paddingHorizontal: 20,
    gap: 8,
    paddingBottom: 14,
  },

  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
  },

  filterChipActive: {
    backgroundColor: C.accent,
    borderColor: C.accent,
  },

  filterChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: C.text2,
  },

  filterChipTextActive: {
    color: '#FFFFFF',
  },

  // List
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 110,
    gap: 12,
  },

  listEmpty: {
    flexGrow: 1,
  },

  // Task Card
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    overflow: 'hidden',
    elevation: 3,
  },

  stripe: {
    width: 4,
    alignSelf: 'stretch',
  },

  checkCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: C.border,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 12,
    flexShrink: 0,
  },

  checkMark: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  taskContent: {
    flex: 1,
    paddingVertical: 13,
    paddingRight: 8,
  },

  taskTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: C.text1,
  },

  taskTitleDone: {
    color: C.text2,
    textDecorationLine: 'line-through',
  },

  taskDesc: {
    marginTop: 3,
    fontSize: 12,
    color: C.text2,
    lineHeight: 17,
  },

  pillRow: {
    flexDirection: 'row',
    marginTop: 7,
  },

  pill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },

  pillText: {
    fontSize: 11,
    fontWeight: '700',
  },

  dueDate: {
    marginTop: 5,
    fontSize: 12,
    color: C.text2,
    fontWeight: '600',
  },

  dueDateOverdue: {
    color: C.danger,
  },

  // Actions
  actions: {
    paddingRight: 12,
    gap: 8,
  },

  editBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#7C6FFF20',
    alignItems: 'center',
    justifyContent: 'center',
  },

  editBtnText: {
    fontSize: 15,
  },

  deleteBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#FF557220',
    alignItems: 'center',
    justifyContent: 'center',
  },

  deleteBtnText: {
    fontSize: 15,
  },

  // Empty state
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 80,
    paddingTop: 40,
  },

  emptyEmoji: {
    fontSize: 52,
  },

  emptyTitle: {
    marginTop: 16,
    fontSize: 20,
    fontWeight: '800',
    color: C.text1,
  },

  emptyMsg: {
    marginTop: 8,
    maxWidth: 260,
    textAlign: 'center',
    fontSize: 14,
    color: C.text2,
    lineHeight: 20,
  },

  emptyAddBtn: {
    marginTop: 24,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: C.accent,
    elevation: 4,
  },

  emptyAddBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
});

export default TasksScreen;