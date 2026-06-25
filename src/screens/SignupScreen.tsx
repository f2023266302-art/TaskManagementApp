import React, {useState} from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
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

import {useAuth} from '../context/AuthContext';
import type {AuthStackParamList} from '../navigation/AuthNavigator';

type SignupNavigationProp =
  NativeStackNavigationProp<AuthStackParamList, 'Signup'>;

function SignupScreen(): React.JSX.Element {
  const navigation = useNavigation<SignupNavigationProp>();
  const {signUp, loading, error, clearError} = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] =
    useState('');
  const [validationError, setValidationError] =
    useState<string | null>(null);

  const handleSignup = async (): Promise<void> => {
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (
      trimmedName === '' ||
      trimmedEmail === '' ||
      password === '' ||
      confirmPassword === ''
    ) {
      setValidationError('Please complete all fields.');
      return;
    }

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(trimmedEmail)) {
      setValidationError(
        'Please enter a valid email address.',
      );
      return;
    }

    if (password.length < 6) {
      setValidationError(
        'Password must contain at least 6 characters.',
      );
      return;
    }

    if (password !== confirmPassword) {
      setValidationError(
        'Passwords do not match.',
      );
      return;
    }

    setValidationError(null);
    clearError();

    await signUp(
      trimmedName,
      trimmedEmail,
      password,
    );
  };

  const clearMessages = (): void => {
    setValidationError(null);
    clearError();
  };

  const displayedError = validationError ?? error;

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={
          Platform.OS === 'ios' ? 'padding' : undefined
        }>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>T</Text>
          </View>

          <Text style={styles.title}>
            Create your account
          </Text>

          <Text style={styles.subtitle}>
            Start organizing your tasks securely.
          </Text>

          <View style={styles.card}>
            <Text style={styles.label}>Full name</Text>

            <TextInput
              value={fullName}
              onChangeText={value => {
                setFullName(value);
                clearMessages();
              }}
              placeholder="Enter your full name"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="words"
              editable={!loading}
              style={styles.input}
            />

            <Text style={styles.label}>Email</Text>

            <TextInput
              value={email}
              onChangeText={value => {
                setEmail(value);
                clearMessages();
              }}
              placeholder="Enter your email"
              placeholderTextColor="#9CA3AF"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
              style={styles.input}
            />

            <Text style={styles.label}>Password</Text>

            <TextInput
              value={password}
              onChangeText={value => {
                setPassword(value);
                clearMessages();
              }}
              placeholder="At least 6 characters"
              placeholderTextColor="#9CA3AF"
              secureTextEntry
              autoCapitalize="none"
              editable={!loading}
              style={styles.input}
            />

            <Text style={styles.label}>
              Confirm password
            </Text>

            <TextInput
              value={confirmPassword}
              onChangeText={value => {
                setConfirmPassword(value);
                clearMessages();
              }}
              placeholder="Re-enter your password"
              placeholderTextColor="#9CA3AF"
              secureTextEntry
              autoCapitalize="none"
              editable={!loading}
              style={styles.input}
            />

            {displayedError !== null && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>
                  {displayedError}
                </Text>
              </View>
            )}

            <Pressable
              style={[
                styles.signupButton,
                loading && styles.disabledButton,
              ]}
              onPress={handleSignup}
              disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.signupButtonText}>
                  Create Account
                </Text>
              )}
            </Pressable>
          </View>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>
              Already have an account?
            </Text>

            <Pressable
              onPress={() => {
                clearError();
                navigation.navigate('Login');
              }}>
              <Text style={styles.footerLink}>
                Sign in
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6FA',
  },

  flex: {
    flex: 1,
  },

  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 30,
  },

  logoCircle: {
    width: 70,
    height: 70,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 35,
    backgroundColor: '#4F46E5',
    elevation: 5,
  },

  logoText: {
    fontSize: 29,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  title: {
    marginTop: 22,
    textAlign: 'center',
    fontSize: 28,
    fontWeight: '900',
    color: '#111827',
  },

  subtitle: {
    marginTop: 8,
    textAlign: 'center',
    fontSize: 15,
    lineHeight: 22,
    color: '#6B7280',
  },

  card: {
    marginTop: 26,
    padding: 20,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    elevation: 3,
  },

  label: {
    marginBottom: 8,
    fontSize: 14,
    fontWeight: '700',
    color: '#374151',
  },

  input: {
    height: 50,
    marginBottom: 16,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    fontSize: 15,
    color: '#111827',
  },

  errorBox: {
    marginBottom: 16,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#FEE2E2',
  },

  errorText: {
    textAlign: 'center',
    fontSize: 13,
    color: '#B91C1C',
  },

  signupButton: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#4F46E5',
  },

  disabledButton: {
    opacity: 0.65,
  },

  signupButtonText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 22,
  },

  footerText: {
    fontSize: 14,
    color: '#6B7280',
  },

  footerLink: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: '800',
    color: '#4F46E5',
  },
});

export default SignupScreen;
