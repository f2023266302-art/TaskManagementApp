import React, {
  createContext,
  ReactNode,
  useContext,
  useState,
} from 'react';

interface UserContextValue {
  userName: string;
  setUserName: (name: string) => void;
}

const UserContext = createContext<UserContextValue | undefined>(undefined);

export function UserProvider({children}: {children: ReactNode}): React.JSX.Element {
  const [userName, setUserName] = useState('Izza');

  return (
    <UserContext.Provider value={{userName, setUserName}}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser(): UserContextValue {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error('useUser must be used inside UserProvider');
  }
  return ctx;
}
