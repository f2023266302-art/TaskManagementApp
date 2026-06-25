import React, {useState} from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useTasks} from '../context/TaskContext';
import {useUser} from '../context/UserContext';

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

function ProfileScreen(): React.JSX.Element {
  const {tasks} = useTasks();
  const {userName, setUserName} = useUser();

  const [notificationsOn, setNotificationsOn] = useState(true);
  const [soundOn, setSoundOn]                 = useState(false);
  const [darkMode, setDarkMode]               = useState(true);
  const [editingName, setEditingName]         = useState(false);
  const [draftName, setDraftName]             = useState(userName);

  const completed = tasks.filter(t => t.status === 'Completed').length;
  const pending   = tasks.filter(t => t.status === 'Pending').length;

  const streak = Math.min(tasks.filter(t => t.status === 'Completed').length, 7);

  const handleAbout = () =>
    Alert.alert('Task Manager', 'Version 1.0.0\nBuilt with React Native 💜');

  const handlePrivacy = () =>
    Alert.alert('Privacy', 'All your data is stored locally on your device. Nothing is sent to any server.');

  const handleSaveName = () => {
    const cleaned = draftName.trim();
    if (!cleaned) {
      Alert.alert('Invalid Name', 'Name cannot be empty.');
      return;
    }
    setUserName(cleaned);
    setEditingName(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* ── Name Edit Modal ── */}
        <Modal
          visible={editingName}
          transparent
          animationType="fade"
          onRequestClose={() => setEditingName(false)}>
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setEditingName(false)}>
            <Pressable style={styles.modalCard} onPress={() => {}}>
              <Text style={styles.modalTitle}>Edit Your Name</Text>
              <TextInput
                value={draftName}
                onChangeText={setDraftName}
                placeholder="Enter your name"
                placeholderTextColor={C.text2}
                style={styles.modalInput}
                autoFocus
                maxLength={30}
                returnKeyType="done"
                onSubmitEditing={handleSaveName}
              />
              <View style={styles.modalActions}>
                <Pressable
                  style={styles.modalCancelBtn}
                  onPress={() => { setDraftName(userName); setEditingName(false); }}>
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </Pressable>
                <Pressable style={styles.modalSaveBtn} onPress={handleSaveName}>
                  <Text style={styles.modalSaveText}>Save</Text>
                </Pressable>
              </View>
            </Pressable>
          </Pressable>
        </Modal>

        {/* ── Profile hero ── */}
        <View style={styles.hero}>
          <View style={styles.avatarRing}>
            <View style={styles.avatar}>
              <Text style={styles.avatarInitial}>
                {userName.charAt(0).toUpperCase()}
              </Text>
            </View>
          </View>

          {/* Name row with edit pencil */}
          <View style={styles.nameRow}>
            <Text style={styles.heroName}>{userName}</Text>
            <Pressable
              style={({pressed}) => [styles.editNameBtn, pressed && {opacity: 0.6}]}
              onPress={() => { setDraftName(userName); setEditingName(true); }}>
              <Text style={styles.editNameIcon}>✏️</Text>
            </Pressable>
          </View>

          <Text style={styles.heroSub}>Stay organised, stay productive</Text>

          {/* Mini streak bar */}
          <View style={styles.streakRow}>
            {Array.from({length: 7}, (_, i) => (
              <View
                key={i}
                style={[
                  styles.streakDot,
                  i < streak && {backgroundColor: C.accent},
                ]}
              />
            ))}
          </View>
          <Text style={styles.streakLabel}>{streak} / 7 task streak 🔥</Text>
        </View>

        {/* ── Quick stats ── */}
        <View style={styles.quickStats}>
          {[
            {label: 'Total',     value: tasks.length, color: C.accent},
            {label: 'Completed', value: completed,    color: C.success},
            {label: 'Pending',   value: pending,      color: C.warn},
          ].map(s => (
            <View key={s.label} style={styles.quickStat}>
              <Text style={[styles.quickStatNum, {color: s.color}]}>{s.value}</Text>
              <Text style={styles.quickStatLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* ── Preferences ── */}
        <Text style={styles.sectionTitle}>Preferences</Text>

        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>🔔</Text>
              <View>
                <Text style={styles.settingLabel}>Notifications</Text>
                <Text style={styles.settingHint}>Task reminders</Text>
              </View>
            </View>
            <Switch
              value={notificationsOn}
              onValueChange={setNotificationsOn}
              trackColor={{false: C.border, true: C.accent + '80'}}
              thumbColor={notificationsOn ? C.accent : C.text2}
            />
          </View>

          <View style={[styles.settingRow, styles.rowBorder]}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>🔊</Text>
              <View>
                <Text style={styles.settingLabel}>Sound Effects</Text>
                <Text style={styles.settingHint}>Play sounds on actions</Text>
              </View>
            </View>
            <Switch
              value={soundOn}
              onValueChange={setSoundOn}
              trackColor={{false: C.border, true: C.accent + '80'}}
              thumbColor={soundOn ? C.accent : C.text2}
            />
          </View>

          <View style={[styles.settingRow, styles.rowBorder]}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>🌙</Text>
              <View>
                <Text style={styles.settingLabel}>Dark Mode</Text>
                <Text style={styles.settingHint}>Always active</Text>
              </View>
            </View>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{false: C.border, true: C.accent + '80'}}
              thumbColor={darkMode ? C.accent : C.text2}
            />
          </View>
        </View>

        {/* ── About ── */}
        <Text style={styles.sectionTitle}>About</Text>

        <View style={styles.card}>
          <Pressable
            style={({pressed}) => [styles.settingRow, pressed && styles.pressed]}
            onPress={handleAbout}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>ℹ️</Text>
              <Text style={styles.settingLabel}>About App</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>

          <Pressable
            style={({pressed}) => [styles.settingRow, styles.rowBorder, pressed && styles.pressed]}
            onPress={handlePrivacy}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>🔒</Text>
              <Text style={styles.settingLabel}>Privacy Policy</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>

          <View style={[styles.settingRow, styles.rowBorder]}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>⚡</Text>
              <Text style={styles.settingLabel}>Version</Text>
            </View>
            <Text style={styles.versionBadge}>1.0.0</Text>
          </View>
        </View>

        {/* ── Made with love ── */}
        <Text style={styles.footer}>Made with 💜 using React Native</Text>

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

  // Hero
  hero: {
    alignItems: 'center',
    paddingTop: 28,
    paddingBottom: 10,
  },

  avatarRing: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2.5,
    borderColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatar: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarInitial: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  heroName: {
    fontSize: 22,
    fontWeight: '900',
    color: C.text1,
  },

  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    gap: 8,
  },

  editNameBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#7C6FFF20',
    alignItems: 'center',
    justifyContent: 'center',
  },

  editNameIcon: {
    fontSize: 14,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: '#00000088',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },

  modalCard: {
    width: '100%',
    backgroundColor: '#1E1E35',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    padding: 22,
  },

  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: C.text1,
    marginBottom: 16,
  },

  modalInput: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    fontWeight: '600',
    color: C.text1,
  },

  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },

  modalCancelBtn: {
    flex: 1,
    paddingVertical: 13,
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
  },

  modalCancelText: {
    fontSize: 15,
    fontWeight: '700',
    color: C.text2,
  },

  modalSaveBtn: {
    flex: 1,
    paddingVertical: 13,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: C.accent,
  },

  modalSaveText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  heroSub: {
    marginTop: 4,
    fontSize: 13,
    color: C.text2,
    fontWeight: '500',
  },

  streakRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 18,
  },

  streakDot: {
    width: 28,
    height: 8,
    borderRadius: 4,
    backgroundColor: C.border,
  },

  streakLabel: {
    marginTop: 8,
    fontSize: 13,
    color: C.text2,
    fontWeight: '600',
  },

  // Quick stats
  quickStats: {
    flexDirection: 'row',
    marginTop: 22,
    backgroundColor: C.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
    paddingVertical: 18,
  },

  quickStat: {
    flex: 1,
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: C.border,
  },

  quickStatNum: {
    fontSize: 26,
    fontWeight: '900',
  },

  quickStatLabel: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '600',
    color: C.text2,
  },

  // Sections
  sectionTitle: {
    marginTop: 26,
    marginBottom: 12,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1,
    color: C.text2,
    textTransform: 'uppercase',
  },

  card: {
    backgroundColor: C.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 16,
  },

  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },

  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: C.border,
  },

  pressed: {
    opacity: 0.6,
  },

  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },

  settingIcon: {
    fontSize: 20,
    width: 28,
    textAlign: 'center',
  },

  settingLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: C.text1,
  },

  settingHint: {
    fontSize: 12,
    color: C.text2,
    marginTop: 1,
  },

  chevron: {
    fontSize: 22,
    color: C.text2,
    fontWeight: '400',
  },

  versionBadge: {
    fontSize: 13,
    fontWeight: '700',
    color: C.accent2,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: '#7C6FFF20',
    borderRadius: 8,
  },

  footer: {
    marginTop: 30,
    textAlign: 'center',
    fontSize: 13,
    color: C.text2,
    fontWeight: '600',
  },
});

export default ProfileScreen;