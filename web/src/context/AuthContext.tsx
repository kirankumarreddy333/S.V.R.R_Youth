import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut as firebaseSignOut, updatePassword as firebaseUpdatePassword } from 'firebase/auth';
import type { User as FirebaseUser } from 'firebase/auth';
import { auth } from '../lib/firebase';

interface User {
  id: string;
  name: string;
  email?: string;
}

interface AuthContextType {
  user: User | null;
  login: (username: string, pass: string) => Promise<void>;
  logout: () => void;
  updatePassword: (newPass: string) => Promise<void>;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        const emailPrefix = firebaseUser.email?.split('@')[0];
        setUser({
          id: firebaseUser.uid,
          name: emailPrefix === 'rryouth7' ? 'RR_Youth' : (emailPrefix || 'Admin'),
          email: firebaseUser.email || undefined
        });
        setIsLoading(false);
      } else {
        setUser(null);
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const login = async (username: string, pass: string) => {
    const email = `${username.toLowerCase().trim()}@rryouth.com`;
    try {
      await signInWithEmailAndPassword(auth, email, pass);
    } catch (error: any) {
      // Auto-create the initial committee account if it doesn't exist
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential' || error.code === 'auth/invalid-login-credentials') {
        if (username.trim() === 'rryouth7' && pass === 'RRYouth_7') {
          try {
            await createUserWithEmailAndPassword(auth, email, pass);
            return;
          } catch (createError: any) {
            console.error("Failed to auto-create account:", createError);
            throw new Error(`Auto-create failed: ${createError.code || createError.message}`);
          }
        }
      }
      throw new Error(`Login failed: ${error.code || error.message}`);
    }
  };

  const logout = async () => {
    await firebaseSignOut(auth);
  };

  const updatePassword = async (newPass: string) => {
    if (auth.currentUser) {
      await firebaseUpdatePassword(auth.currentUser, newPass);
    } else {
      throw new Error("Not logged in");
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updatePassword, isAuthenticated: !!user, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
