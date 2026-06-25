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

type LoginNavigationProp =
  NativeStackNavigationProp<AuthStackParamList, 'Login'>;

function LoginScreen(): React.JSX.Element {
  const navigation = useNavigation<LoginNavigationProp>();
  const {signIn, loading, error, clearError} = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] =
    useState<string | null>(null);

  const handleLogin = async (): Promise<void> => {
    const trimmedEmail = email.trim();

    if (trimmedEmail === '' || password === '') {
      setValidationError(
        'Please enter both email and password.',
      );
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

    setValidationError(null);
    clearError();

    await signIn(trimmedEmail, password);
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

          <Text style={styles.title}>Welcome back</Text>

          <Text style={styles.subtitle}>
            Sign in to continue managing your tasks.
          </Text>

          <View style={styles.card}>
            <Text style={styles.label}>Email</Text>

            <TextInput
              value={email}
              onChangeText={value => {
                setEmail(value);
                setValidationError(null);
                clearError();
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
                setValidationError(null);
                clearError();
              }}
              placeholder="Enter your password"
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
                styles.loginButton,
                loading && styles.disabledButton,
              ]}
              onPress={handleLogin}
              disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.loginButtonText}>
                  Sign In
                </Text>
              )}
            </Pressable>
          </View>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>
              Don&apos;t have an account?
            </Text>

            <Pressable
              onPress={() => {
                clearError();
                navigation.navigate('Signup');
              }}>
              <Text style={styles.footerLink}>
                Create one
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
    width: 74,
    height: 74,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 37,
    backgroundColor: '#4F46E5',
    elevation: 5,
  },

  logoText: {
    fontSize: 30,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  title: {
    marginTop: 24,
    textAlign: 'center',
    fontSize: 30,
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
    marginTop: 28,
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
    marginBottom: 18,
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

  loginButton: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#4F46E5',
  },

  disabledButton: {
    opacity: 0.65,
  },

  loginButtonText: {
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

export default LoginScreen;
