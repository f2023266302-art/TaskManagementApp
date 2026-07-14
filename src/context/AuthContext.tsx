import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import type {ReactNode} from 'react';
import {
  getAuth,
  onAuthStateChanged,
} from '@react-native-firebase/auth';
import type {User} from '@react-native-firebase/auth';

import {
  loginUser,
  logoutUser,
  registerUser,
} from '../services/authService';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  error: string | null;
  signUp: (
    fullName: string,
    email: string,
    password: string,
  ) => Promise<void>;
  signIn: (
    email: string,
    password: string,
  ) => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
}

interface AuthProviderProps {
  children: ReactNode;
}

interface FirebaseError {
  code?: string;
}

const AuthContext = createContext<
  AuthContextValue | undefined
>(undefined);

function getAuthErrorMessage(error: unknown): string {
  if (
    typeof error !== 'object' ||
    error === null ||
    !('code' in error)
  ) {
    return 'Something went wrong. Please try again.';
  }

  const firebaseError = error as FirebaseError;

  switch (firebaseError.code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';

    case 'auth/weak-password':
      return 'Password must contain at least 6 characters.';

    case 'auth/email-already-in-use':
      return 'An account already exists with this email.';

    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'The email or password is incorrect.';

    case 'auth/network-request-failed':
      return 'Network error. Check your internet connection.';

    case 'auth/too-many-requests':
      return 'Too many attempts. Please try again later.';

    default:
      return 'Authentication failed. Please try again.';
  }
}

export function AuthProvider({
  children,
}: AuthProviderProps): React.JSX.Element {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    let unsubscribe: () => void = () => {};

    try {
      unsubscribe = onAuthStateChanged(
        getAuth(),
        currentUser => {
          setUser(currentUser);
          setLoading(false);
        },
        _authError => {
          // Firebase auth error during initialization — unblock the app
          setLoading(false);
        },
      );
    } catch (_initError) {
      // Firebase not ready — unblock the app so it doesn't stay black
      setLoading(false);
    }

    return unsubscribe;
  }, []);

  const clearError = (): void => {
    setError(null);
  };

  const signUp = async (
    fullName: string,
    email: string,
    password: string,
  ): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      await registerUser(
        fullName,
        email,
        password,
      );
    } catch (caughtError) {
      setError(
        getAuthErrorMessage(caughtError),
      );
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (
    email: string,
    password: string,
  ): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      await loginUser(
        email,
        password,
      );
    } catch (caughtError) {
      setError(
        getAuthErrorMessage(caughtError),
      );
    } finally {
      setLoading(false);
    }
  };

  const signOut = async (): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      await logoutUser();
    } catch (caughtError) {
      setError(
        getAuthErrorMessage(caughtError),
      );
    } finally {
      setLoading(false);
    }
  };

  const value: AuthContextValue = {
    user,
    loading,
    error,
    signUp,
    signIn,
    signOut,
    clearError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error(
      'useAuth must be used inside AuthProvider.',
    );
  }

  return context;
}
