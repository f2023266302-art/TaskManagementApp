import React, {useState} from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {SafeAreaView} from 'react-native-safe-area-context';

import {useTasks} from '../context/TaskContext';
import type {TaskPriority} from '../types/Task';
import type {RootStackParamList} from '../navigation/RootNavigator';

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

type Props = NativeStackScreenProps<RootStackParamList, 'EditTask'>;

const PRIORITIES: TaskPriority[] = ['Low', 'Medium', 'High'];

function priorityAccent(p: TaskPriority): string {
  if (p === 'High')   {return C.danger;}
  if (p === 'Medium') {return C.warn;}
  return C.success;
}

function EditTaskScreen({navigation, route}: Props): React.JSX.Element {
  const {tasks, updateTask} = useTasks();

  const selectedTask = tasks.find(t => t.id === route.params.taskId);

  const [title, setTitle]             = useState(selectedTask?.title ?? '');
  const [description, setDescription] = useState(selectedTask?.description ?? '');
  const [category, setCategory]       = useState(selectedTask?.category ?? 'Personal');
  const [priority, setPriority]       = useState<TaskPriority>(selectedTask?.priority ?? 'Medium');
  const [dueDate, setDueDate]         = useState(selectedTask?.dueDate ?? '');

  // ── Not found ──
  if (!selectedTask) {
    return (
      <SafeAreaView style={styles.notFoundContainer}>
        <Text style={styles.notFoundEmoji}>🔍</Text>
        <Text style={styles.notFoundTitle}>Task not found</Text>
        <Text style={styles.notFoundSub}>This task may have been deleted.</Text>
        <Pressable
          style={styles.backBtn}
          onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>← Go Back</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const handleUpdate = (): void => {
    const cleanTitle = title.trim();
    const cleanDate  = dueDate.trim();

    if (!cleanTitle) {
      Alert.alert('Missing Title', 'Please enter a task title.');
      return;
    }
    if (!cleanDate) {
      Alert.alert('Missing Date', 'Please enter a due date.');
      return;
    }

    const parsed = new Date(`${cleanDate}T23:59:59`);
    if (Number.isNaN(parsed.getTime())) {
      Alert.alert('Invalid Date', 'Use the format YYYY-MM-DD.');
      return;
    }
    if (parsed < new Date()) {
      Alert.alert('Invalid Date', 'Due date cannot be in the past.');
      return;
    }

    updateTask(selectedTask.id, {
      title: cleanTitle,
      description: description.trim(),
      category: category.trim() || 'Personal',
      priority,
      dueDate: cleanDate,
    });

    Alert.alert('Updated ✓', 'Task updated successfully.', [
      {text: 'OK', onPress: () => navigation.goBack()},
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>

        {/* Title */}
        <Text style={styles.sectionLabel}>TASK TITLE <Text style={styles.required}>*</Text></Text>
        <View style={styles.inputWrapper}>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Task title"
            placeholderTextColor={C.text2}
            style={styles.input}
            maxLength={80}
          />
        </View>

        {/* Description */}
        <Text style={styles.sectionLabel}>DESCRIPTION</Text>
        <View style={styles.inputWrapper}>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Add details (optional)"
            placeholderTextColor={C.text2}
            style={[styles.input, styles.textArea]}
            multiline
            textAlignVertical="top"
            maxLength={300}
          />
        </View>

        {/* Category */}
        <Text style={styles.sectionLabel}>CATEGORY</Text>
        <View style={styles.inputWrapper}>
          <Text style={styles.inputIcon}>🏷</Text>
          <TextInput
            value={category}
            onChangeText={setCategory}
            placeholder="e.g. Work, Study, Personal"
            placeholderTextColor={C.text2}
            style={[styles.input, styles.inputWithIcon]}
          />
        </View>

        {/* Priority */}
        <Text style={styles.sectionLabel}>PRIORITY</Text>
        <View style={styles.priorityRow}>
          {PRIORITIES.map(p => {
            const active = priority === p;
            const accent = priorityAccent(p);
            return (
              <Pressable
                key={p}
                style={[
                  styles.priorityBtn,
                  active ? {backgroundColor: accent + '30', borderColor: accent} : null,
                ]}
                onPress={() => setPriority(p)}>
                <View style={[styles.priorityDot, {backgroundColor: active ? accent : C.border}]} />
                <Text style={[styles.priorityBtnText, active && {color: accent}]}>{p}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* Due Date */}
        <Text style={styles.sectionLabel}>DUE DATE <Text style={styles.required}>*</Text></Text>
        <View style={styles.inputWrapper}>
          <Text style={styles.inputIcon}>📅</Text>
          <TextInput
            value={dueDate}
            onChangeText={setDueDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={C.text2}
            style={[styles.input, styles.inputWithIcon]}
            maxLength={10}
            keyboardType="numbers-and-punctuation"
          />
        </View>

        {/* Update button */}
        <Pressable
          style={({pressed}) => [styles.updateBtn, pressed && {opacity: 0.85}]}
          onPress={handleUpdate}>
          <Text style={styles.updateBtnText}>✓  Update Task</Text>
        </Pressable>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bg,
  },

  content: {
    padding: 22,
    paddingBottom: 44,
  },

  sectionLabel: {
    marginTop: 22,
    marginBottom: 8,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.1,
    color: C.text2,
  },

  required: {
    color: C.danger,
  },

  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    minHeight: 52,
  },

  inputIcon: {
    fontSize: 16,
    marginRight: 10,
  },

  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: C.text1,
    paddingVertical: 14,
  },

  inputWithIcon: {
    paddingVertical: 14,
  },

  textArea: {
    minHeight: 100,
    paddingTop: 14,
    paddingBottom: 14,
    textAlignVertical: 'top',
  },

  priorityRow: {
    flexDirection: 'row',
    gap: 10,
  },

  priorityBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: C.border,
    backgroundColor: C.surface,
  },

  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  priorityBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: C.text2,
  },

  updateBtn: {
    marginTop: 34,
    paddingVertical: 17,
    alignItems: 'center',
    borderRadius: 16,
    backgroundColor: C.accent,
    elevation: 8,
  },

  updateBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },

  // Not found
  notFoundContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.bg,
    padding: 32,
  },

  notFoundEmoji: {
    fontSize: 52,
  },

  notFoundTitle: {
    marginTop: 16,
    fontSize: 22,
    fontWeight: '800',
    color: C.text1,
  },

  notFoundSub: {
    marginTop: 8,
    fontSize: 14,
    color: C.text2,
    textAlign: 'center',
  },

  backBtn: {
    marginTop: 24,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: C.accent,
    elevation: 4,
  },

  backBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});

export default EditTaskScreen;