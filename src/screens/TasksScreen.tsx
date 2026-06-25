import React, {useState} from 'react';
import {
  ActivityIndicator,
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

const C = {
  bg: '#0D0D1A',
  surface: '#161627',
  surface2: '#1E1E35',
  border: '#2A2A45',
  accent: '#7C6FFF',
  accent2: '#A78BFA',
  success: '#22D3A5',
  warn: '#F59E0B',
  danger: '#FF5572',
  text1: '#F0EEFF',
  text2: '#9490B5',
};

type TasksNavigationProp =
  NativeStackNavigationProp<RootStackParamList>;

type FilterKey =
  | 'All'
  | 'Pending'
  | 'Completed'
  | 'High'
  | 'Medium'
  | 'Low';

const FILTERS: FilterKey[] = [
  'All',
  'Pending',
  'Completed',
  'High',
  'Medium',
  'Low',
];

function priorityStripeColor(
  priority: Task['priority'],
): string {
  if (priority === 'High') {
    return C.danger;
  }

  if (priority === 'Medium') {
    return C.warn;
  }

  return C.success;
}

function priorityTextColor(
  priority: Task['priority'],
): string {
  if (priority === 'High') {
    return C.danger;
  }

  if (priority === 'Medium') {
    return C.warn;
  }

  return C.success;
}

function priorityBgColor(
  priority: Task['priority'],
): string {
  if (priority === 'High') {
    return '#FF557228';
  }

  if (priority === 'Medium') {
    return '#F59E0B28';
  }

  return '#22D3A528';
}

function getTodayKey(): string {
  const date = new Date();

  return `${date.getFullYear()}-${String(
    date.getMonth() + 1,
  ).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;
}

function formatDueDate(dateString: string): string {
  const todayKey = getTodayKey();

  if (dateString === todayKey) {
    return 'Today';
  }

  const parts = dateString.split('-');

  if (parts.length === 3) {
    const date = new Date(
      parseInt(parts[0], 10),
      parseInt(parts[1], 10) - 1,
      parseInt(parts[2], 10),
    );

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  }

  return dateString;
}

function TasksScreen(): React.JSX.Element {
  const navigation =
    useNavigation<TasksNavigationProp>();

  const {
    tasks,
    loading,
    error,
    toggleTaskStatus,
    deleteTask,
    retryTasks,
  } = useTasks();

  const [searchText, setSearchText] = useState('');
  const [activeFilter, setActiveFilter] =
    useState<FilterKey>('All');

  const todayKey = getTodayKey();

  const filteredTasks = tasks.filter(task => {
    const matchSearch = task.title
      .toLowerCase()
      .includes(searchText.trim().toLowerCase());

    if (!matchSearch) {
      return false;
    }

    if (activeFilter === 'All') {
      return true;
    }

    if (activeFilter === 'Pending') {
      return task.status === 'Pending';
    }

    if (activeFilter === 'Completed') {
      return task.status === 'Completed';
    }

    return task.priority === activeFilter;
  });

  const confirmDelete = (task: Task): void => {
    Alert.alert(
      'Delete Task',
      `Delete "${task.title}"?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteTask(task.id),
        },
      ],
    );
  };

  const renderTask = ({
    item,
  }: {
    item: Task;
  }): React.JSX.Element => {
    const done = item.status === 'Completed';

    const stripe = done
      ? C.accent
      : priorityStripeColor(item.priority);

    const isOverdue =
      item.status === 'Pending' &&
      item.dueDate < todayKey;

    const dueDateString = formatDueDate(
      item.dueDate,
    );

    return (
      <View style={styles.taskCard}>
        <View
          style={[
            styles.stripe,
            {backgroundColor: stripe},
          ]}
        />

        <Pressable
          style={[
            styles.checkCircle,
            done && styles.completedCheckCircle,
          ]}
          onPress={() =>
            toggleTaskStatus(item.id)
          }>
          {done && (
            <Text style={styles.checkMark}>
              ✓
            </Text>
          )}
        </Pressable>

        <View style={styles.taskContent}>
          <Text
            style={[
              styles.taskTitle,
              done && styles.taskTitleDone,
            ]}
            numberOfLines={1}>
            {item.title}
          </Text>

          {item.description ? (
            <Text
              style={styles.taskDesc}
              numberOfLines={1}>
              {item.description}
            </Text>
          ) : null}

          <View style={styles.pillRow}>
            <View
              style={[
                styles.pill,
                {
                  backgroundColor:
                    priorityBgColor(
                      item.priority,
                    ),
                },
              ]}>
              <Text
                style={[
                  styles.pillText,
                  {
                    color: priorityTextColor(
                      item.priority,
                    ),
                  },
                ]}>
                {item.priority}
              </Text>
            </View>

            <View
              style={[
                styles.pill,
                styles.categoryPill,
              ]}>
              <Text
                style={[
                  styles.pillText,
                  styles.categoryPillText,
                ]}>
                {item.category}
              </Text>
            </View>
          </View>

          <Text
            style={[
              styles.dueDate,
              isOverdue &&
                styles.dueDateOverdue,
            ]}>
            {isOverdue
              ? '⚠ Overdue · '
              : '📅 '}
            {dueDateString}
          </Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            style={styles.editBtn}
            onPress={() =>
              navigation.navigate('EditTask', {
                taskId: item.id,
              })
            }>
            <Text style={styles.editBtnText}>
              ✏️
            </Text>
          </Pressable>

          <Pressable
            style={styles.deleteBtn}
            onPress={() => confirmDelete(item)}>
            <Text style={styles.deleteBtnText}>
              🗑
            </Text>
          </Pressable>
        </View>
      </View>
    );
  };

  const renderMainContent =
    (): React.JSX.Element => {
      if (loading && tasks.length === 0) {
        return (
          <View style={styles.stateContainer}>
            <ActivityIndicator
              size="large"
              color={C.accent}
            />

            <Text style={styles.stateTitle}>
              Loading your tasks
            </Text>

            <Text style={styles.stateMessage}>
              Syncing securely with Firestore.
            </Text>
          </View>
        );
      }

      if (
        error !== null &&
        tasks.length === 0
      ) {
        return (
          <View style={styles.stateContainer}>
            <Text style={styles.stateEmoji}>
              ⚠️
            </Text>

            <Text style={styles.stateTitle}>
              Could not load tasks
            </Text>

            <Text style={styles.stateMessage}>
              {error}
            </Text>

            <Pressable
              style={styles.retryButton}
              onPress={retryTasks}>
              <Text style={styles.retryButtonText}>
                Try Again
              </Text>
            </Pressable>
          </View>
        );
      }

      return (
        <>
          {error !== null && (
            <View style={styles.errorBanner}>
              <View style={styles.errorBannerText}>
                <Text
                  style={styles.errorBannerTitle}>
                  Sync issue
                </Text>

                <Text
                  style={styles.errorBannerMessage}
                  numberOfLines={2}>
                  {error}
                </Text>
              </View>

              <Pressable
                style={styles.bannerRetryButton}
                onPress={retryTasks}>
                <Text
                  style={
                    styles.bannerRetryButtonText
                  }>
                  Retry
                </Text>
              </Pressable>
            </View>
          )}

          <FlatList
            data={filteredTasks}
            keyExtractor={item => item.id}
            renderItem={renderTask}
            contentContainerStyle={[
              styles.listContent,
              filteredTasks.length === 0 &&
                styles.listEmpty,
            ]}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View
                style={styles.emptyContainer}>
                <Text style={styles.emptyEmoji}>
                  {searchText ||
                  activeFilter !== 'All'
                    ? '🔎'
                    : '📋'}
                </Text>

                <Text style={styles.emptyTitle}>
                  {searchText ||
                  activeFilter !== 'All'
                    ? 'No matching tasks'
                    : 'No tasks yet'}
                </Text>

                <Text style={styles.emptyMsg}>
                  {searchText ||
                  activeFilter !== 'All'
                    ? 'Try a different search or filter.'
                    : 'Tap the + button to create your first task.'}
                </Text>

                {!searchText &&
                  activeFilter === 'All' && (
                    <Pressable
                      style={styles.emptyAddBtn}
                      onPress={() =>
                        navigation.navigate(
                          'AddTask',
                        )
                      }>
                      <Text
                        style={
                          styles.emptyAddBtnText
                        }>
                        ＋ Add Task
                      </Text>
                    </Pressable>
                  )}
              </View>
            }
          />
        </>
      );
    };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>
            My Tasks
          </Text>

          <Text style={styles.headerSubtitle}>
            {loading
              ? 'Syncing tasks...'
              : tasks.length === 0
                ? 'No tasks yet'
                : `${tasks.length} ${
                    tasks.length === 1
                      ? 'task'
                      : 'tasks'
                  } total`}
          </Text>
        </View>

        <Pressable
          style={({pressed}) => [
            styles.addFab,
            pressed && styles.pressed,
          ]}
          onPress={() =>
            navigation.navigate('AddTask')
          }>
          <Text style={styles.addFabText}>
            ＋
          </Text>
        </Pressable>
      </View>

      <View style={styles.searchBar}>
        <Text style={styles.searchIcon}>
          🔍
        </Text>

        <TextInput
          style={styles.searchInput}
          placeholder="Search tasks..."
          placeholderTextColor={C.text2}
          value={searchText}
          onChangeText={setSearchText}
        />

        {searchText.length > 0 && (
          <Pressable
            onPress={() => setSearchText('')}>
            <Text style={styles.clearBtn}>
              ✕
            </Text>
          </Pressable>
        )}
      </View>

      <ScrollView
        horizontal
        style={styles.filterScroll}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}>
        {FILTERS.map(filter => {
          const active =
            filter === activeFilter;

          return (
            <Pressable
              key={filter}
              style={[
                styles.filterChip,
                active &&
                  styles.filterChipActive,
              ]}
              onPress={() =>
                setActiveFilter(filter)
              }>
              <Text
                style={[
                  styles.filterChipText,
                  active &&
                    styles.filterChipTextActive,
                ]}>
                {filter}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.contentArea}>
        {renderMainContent()}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bg,
  },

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
    fontWeight: '600',
    color: C.text2,
  },

  addFab: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
    backgroundColor: C.accent,
    elevation: 8,
  },

  addFabText: {
    marginTop: -2,
    fontSize: 26,
    fontWeight: '300',
    lineHeight: 30,
    color: '#FFFFFF',
  },

  pressed: {
    opacity: 0.8,
  },

  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 14,
    backgroundColor: C.surface,
  },

  searchIcon: {
    marginRight: 8,
    fontSize: 16,
  },

  searchInput: {
    flex: 1,
    padding: 0,
    fontSize: 15,
    fontWeight: '500',
    color: C.text1,
  },

  clearBtn: {
    paddingHorizontal: 4,
    fontSize: 14,
    color: C.text2,
  },

  filterScroll: {
    flexGrow: 0,
    flexShrink: 0,
    maxHeight: 52,
  },

  filterRow: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 14,
    gap: 8,
  },

  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 20,
    backgroundColor: C.surface,
  },

  filterChipActive: {
    borderColor: C.accent,
    backgroundColor: C.accent,
  },

  filterChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: C.text2,
  },

  filterChipTextActive: {
    color: '#FFFFFF',
  },

  contentArea: {
    flex: 1,
  },

  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 110,
    gap: 12,
  },

  listEmpty: {
    flexGrow: 1,
  },

  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 16,
    backgroundColor: C.surface,
    elevation: 3,
  },

  stripe: {
    width: 4,
    alignSelf: 'stretch',
  },

  checkCircle: {
    flexShrink: 0,
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 12,
    borderWidth: 2,
    borderColor: C.border,
    borderRadius: 15,
    backgroundColor: 'transparent',
  },

  completedCheckCircle: {
    borderColor: C.accent,
    backgroundColor: C.accent,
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
    lineHeight: 17,
    color: C.text2,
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

  categoryPill: {
    marginLeft: 6,
    backgroundColor: '#7C6FFF20',
  },

  categoryPillText: {
    color: C.accent2,
  },

  pillText: {
    fontSize: 11,
    fontWeight: '700',
  },

  dueDate: {
    marginTop: 5,
    fontSize: 12,
    fontWeight: '600',
    color: C.text2,
  },

  dueDateOverdue: {
    color: C.danger,
  },

  actions: {
    paddingRight: 12,
    gap: 8,
  },

  editBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: '#7C6FFF20',
  },

  editBtnText: {
    fontSize: 15,
  },

  deleteBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: '#FF557220',
  },

  deleteBtnText: {
    fontSize: 15,
  },

  stateContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
    paddingBottom: 80,
  },

  stateEmoji: {
    fontSize: 52,
  },

  stateTitle: {
    marginTop: 18,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '800',
    color: C.text1,
  },

  stateMessage: {
    marginTop: 8,
    maxWidth: 300,
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 20,
    color: C.text2,
  },

  retryButton: {
    marginTop: 22,
    paddingHorizontal: 26,
    paddingVertical: 13,
    borderRadius: 13,
    backgroundColor: C.accent,
  },

  retryButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 13,
    borderWidth: 1,
    borderColor: '#FF557250',
    borderRadius: 13,
    backgroundColor: '#FF557218',
  },

  errorBannerText: {
    flex: 1,
    marginRight: 12,
  },

  errorBannerTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: C.danger,
  },

  errorBannerMessage: {
    marginTop: 2,
    fontSize: 12,
    lineHeight: 17,
    color: C.text2,
  },

  bannerRetryButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9,
    backgroundColor: C.danger,
  },

  bannerRetryButtonText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 40,
    paddingBottom: 80,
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
    lineHeight: 20,
    color: C.text2,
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
    letterSpacing: 0.3,
    color: '#FFFFFF',
  },
});

export default TasksScreen;
