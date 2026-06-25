import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import type {ReactNode} from 'react';
import {updateProfile} from '@react-native-firebase/auth';

import {useAuth} from './AuthContext';

interface UserContextValue {
  userName: string;
  setUserName: (name: string) => void;
}

interface UserProviderProps {
  children: ReactNode;
}

const UserContext = createContext<
  UserContextValue | undefined
>(undefined);

export function UserProvider({
  children,
}: UserProviderProps): React.JSX.Element {
  const {user} = useAuth();

  const [userName, setUserNameState] =
    useState<string>('User');

  useEffect(() => {
    const firebaseName = user?.displayName?.trim();

    if (firebaseName) {
      setUserNameState(firebaseName);
    } else {
      setUserNameState('User');
    }
  }, [user, user?.displayName]);

  const setUserName = (name: string): void => {
    const cleanedName = name.trim();

    if (cleanedName === '') {
      return;
    }

    setUserNameState(cleanedName);

    if (user !== null) {
      void updateProfile(user, {
        displayName: cleanedName,
      }).catch(caughtError => {
        console.warn(
          'Unable to update Firebase display name:',
          caughtError,
        );
      });
    }
  };

  return (
    <UserContext.Provider
      value={{
        userName,
        setUserName,
      }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser(): UserContextValue {
  const context = useContext(UserContext);

  if (context === undefined) {
    throw new Error(
      'useUser must be used inside UserProvider.',
    );
  }

  return context;
}
