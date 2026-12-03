import type { User } from 'firebase/auth';
import { createContext, useContext } from 'react';

export interface AuthContextValue {
  user: User | null;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextValue>({ user: null, loading: true });

export const useAuth = (): AuthContextValue => useContext(AuthContext);
