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

import {useAuth} from '../context/AuthContext';
import {useTasks} from '../context/TaskContext';
import {useUser} from '../context/UserContext';

// ─── Design Tokens ────────────────────────────────────────────
const C = {
  bg: '#0D0D1A',
  surface: '#161627',
  border: '#2A2A45',
  accent: '#7C6FFF',
  accent2: '#A78BFA',
  success: '#22D3A5',
  warn: '#F59E0B',
  danger: '#FF5572',
  text1: '#F0EEFF',
  text2: '#9490B5',
};

function ProfileScreen(): React.JSX.Element {
  const {tasks} = useTasks();
  const {userName, setUserName} = useUser();
  const {user, signOut, loading: authLoading} = useAuth();

  const [notificationsOn, setNotificationsOn] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(userName);

  const completed = tasks.filter(
    task => task.status === 'Completed',
  ).length;

  const pending = tasks.filter(
    task => task.status === 'Pending',
  ).length;

  const streak = Math.min(completed, 7);

  const handleAbout = (): void => {
    Alert.alert(
      'Task Manager',
      'Version 1.0.0\nBuilt with React Native 💜',
    );
  };

  const handlePrivacy = (): void => {
    Alert.alert(
      'Privacy',
      'Your account is secured with Firebase Authentication. Task cloud storage will be connected in the next phase.',
    );
  };

  const handleSaveName = (): void => {
    const cleaned = draftName.trim();

    if (!cleaned) {
      Alert.alert(
        'Invalid Name',
        'Name cannot be empty.',
      );
      return;
    }

    setUserName(cleaned);
    setEditingName(false);
  };

  const handleSignOut = (): void => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: () => {
            void signOut();
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}>
        <Modal
          visible={editingName}
          transparent
          animationType="fade"
          onRequestClose={() => setEditingName(false)}>
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setEditingName(false)}>
            <Pressable
              style={styles.modalCard}
              onPress={() => {}}>
              <Text style={styles.modalTitle}>
                Edit Your Name
              </Text>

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
                  onPress={() => {
                    setDraftName(userName);
                    setEditingName(false);
                  }}>
                  <Text style={styles.modalCancelText}>
                    Cancel
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.modalSaveBtn}
                  onPress={handleSaveName}>
                  <Text style={styles.modalSaveText}>
                    Save
                  </Text>
                </Pressable>
              </View>
            </Pressable>
          </Pressable>
        </Modal>

        <View style={styles.hero}>
          <View style={styles.avatarRing}>
            <View style={styles.avatar}>
              <Text style={styles.avatarInitial}>
                {userName.charAt(0).toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.nameRow}>
            <Text style={styles.heroName}>
              {userName}
            </Text>

            <Pressable
              style={({pressed}) => [
                styles.editNameBtn,
                pressed && styles.pressed,
              ]}
              onPress={() => {
                setDraftName(userName);
                setEditingName(true);
              }}>
              <Text style={styles.editNameIcon}>
                ✏️
              </Text>
            </Pressable>
          </View>

          <Text style={styles.heroSub}>
            {user?.email ??
              'Stay organised, stay productive'}
          </Text>

          <View style={styles.streakRow}>
            {Array.from({length: 7}, (_, index) => (
              <View
                key={index}
                style={[
                  styles.streakDot,
                  index < streak && styles.activeStreakDot,
                ]}
              />
            ))}
          </View>

          <Text style={styles.streakLabel}>
            {streak} / 7 task streak 🔥
          </Text>
        </View>

        <View style={styles.quickStats}>
          {[
            {
              label: 'Total',
              value: tasks.length,
              color: C.accent,
            },
            {
              label: 'Completed',
              value: completed,
              color: C.success,
            },
            {
              label: 'Pending',
              value: pending,
              color: C.warn,
            },
          ].map(stat => (
            <View
              key={stat.label}
              style={styles.quickStat}>
              <Text
                style={[
                  styles.quickStatNum,
                  {color: stat.color},
                ]}>
                {stat.value}
              </Text>

              <Text style={styles.quickStatLabel}>
                {stat.label}
              </Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>
          Preferences
        </Text>

        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>
                🔔
              </Text>

              <View>
                <Text style={styles.settingLabel}>
                  Notifications
                </Text>

                <Text style={styles.settingHint}>
                  Task reminders
                </Text>
              </View>
            </View>

            <Switch
              value={notificationsOn}
              onValueChange={setNotificationsOn}
              trackColor={{
                false: C.border,
                true: C.accent + '80',
              }}
              thumbColor={
                notificationsOn ? C.accent : C.text2
              }
            />
          </View>

          <View
            style={[
              styles.settingRow,
              styles.rowBorder,
            ]}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>
                🔊
              </Text>

              <View>
                <Text style={styles.settingLabel}>
                  Sound Effects
                </Text>

                <Text style={styles.settingHint}>
                  Play sounds on actions
                </Text>
              </View>
            </View>

            <Switch
              value={soundOn}
              onValueChange={setSoundOn}
              trackColor={{
                false: C.border,
                true: C.accent + '80',
              }}
              thumbColor={soundOn ? C.accent : C.text2}
            />
          </View>

          <View
            style={[
              styles.settingRow,
              styles.rowBorder,
            ]}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>
                🌙
              </Text>

              <View>
                <Text style={styles.settingLabel}>
                  Dark Mode
                </Text>

                <Text style={styles.settingHint}>
                  Always active
                </Text>
              </View>
            </View>

            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{
                false: C.border,
                true: C.accent + '80',
              }}
              thumbColor={darkMode ? C.accent : C.text2}
            />
          </View>
        </View>

        <Text style={styles.sectionTitle}>
          Account
        </Text>

        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>
                ✉️
              </Text>

              <View style={styles.accountTextContainer}>
                <Text style={styles.settingLabel}>
                  Signed in as
                </Text>

                <Text
                  style={styles.settingHint}
                  numberOfLines={1}>
                  {user?.email ?? 'No email available'}
                </Text>
              </View>
            </View>
          </View>

          <Pressable
            style={({pressed}) => [
              styles.settingRow,
              styles.rowBorder,
              pressed && styles.pressed,
              authLoading && styles.disabledRow,
            ]}
            onPress={handleSignOut}
            disabled={authLoading}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>
                🚪
              </Text>

              <Text style={styles.signOutLabel}>
                {authLoading
                  ? 'Signing out...'
                  : 'Sign Out'}
              </Text>
            </View>

            <Text style={styles.signOutChevron}>
              ›
            </Text>
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>
          About
        </Text>

        <View style={styles.card}>
          <Pressable
            style={({pressed}) => [
              styles.settingRow,
              pressed && styles.pressed,
            ]}
            onPress={handleAbout}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>
                ℹ️
              </Text>

              <Text style={styles.settingLabel}>
                About App
              </Text>
            </View>

            <Text style={styles.chevron}>›</Text>
          </Pressable>

          <Pressable
            style={({pressed}) => [
              styles.settingRow,
              styles.rowBorder,
              pressed && styles.pressed,
            ]}
            onPress={handlePrivacy}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>
                🔒
              </Text>

              <Text style={styles.settingLabel}>
                Privacy Policy
              </Text>
            </View>

            <Text style={styles.chevron}>›</Text>
          </Pressable>

          <View
            style={[
              styles.settingRow,
              styles.rowBorder,
            ]}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>
                ⚡
              </Text>

              <Text style={styles.settingLabel}>
                Version
              </Text>
            </View>

            <Text style={styles.versionBadge}>
              1.0.0
            </Text>
          </View>
        </View>

        <Text style={styles.footer}>
          Made with 💜 using React Native
        </Text>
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

  hero: {
    alignItems: 'center',
    paddingTop: 28,
    paddingBottom: 10,
  },

  avatarRing: {
    width: 88,
    height: 88,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: C.accent,
    borderRadius: 44,
  },

  avatar: {
    width: 74,
    height: 74,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 37,
    backgroundColor: C.accent,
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
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: '#7C6FFF20',
  },

  editNameIcon: {
    fontSize: 14,
  },

  modalOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
    backgroundColor: '#00000088',
  },

  modalCard: {
    width: '100%',
    padding: 22,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 20,
    backgroundColor: '#1E1E35',
  },

  modalTitle: {
    marginBottom: 16,
    fontSize: 17,
    fontWeight: '800',
    color: C.text1,
  },

  modalInput: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    backgroundColor: C.surface,
    fontSize: 16,
    fontWeight: '600',
    color: C.text1,
  },

  modalActions: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 10,
  },

  modalCancelBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
  },

  modalCancelText: {
    fontSize: 15,
    fontWeight: '700',
    color: C.text2,
  },

  modalSaveBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 13,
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
    fontWeight: '500',
    color: C.text2,
  },

  streakRow: {
    flexDirection: 'row',
    marginTop: 18,
    gap: 8,
  },

  streakDot: {
    width: 28,
    height: 8,
    borderRadius: 4,
    backgroundColor: C.border,
  },

  activeStreakDot: {
    backgroundColor: C.accent,
  },

  streakLabel: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: '600',
    color: C.text2,
  },

  quickStats: {
    flexDirection: 'row',
    marginTop: 22,
    paddingVertical: 18,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 18,
    backgroundColor: C.surface,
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
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 18,
    backgroundColor: C.surface,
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

  disabledRow: {
    opacity: 0.5,
  },

  settingLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  settingIcon: {
    width: 28,
    textAlign: 'center',
    fontSize: 20,
  },

  settingLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: C.text1,
  },

  settingHint: {
    marginTop: 1,
    fontSize: 12,
    color: C.text2,
  },

  accountTextContainer: {
    flex: 1,
  },

  signOutLabel: {
    fontSize: 15,
    fontWeight: '800',
    color: C.danger,
  },

  signOutChevron: {
    fontSize: 22,
    fontWeight: '400',
    color: C.danger,
  },

  chevron: {
    fontSize: 22,
    fontWeight: '400',
    color: C.text2,
  },

  versionBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#7C6FFF20',
    fontSize: 13,
    fontWeight: '700',
    color: C.accent2,
  },

  footer: {
    marginTop: 30,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '600',
    color: C.text2,
  },
});

export default ProfileScreen;
