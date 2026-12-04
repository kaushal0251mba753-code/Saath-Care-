import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  GoogleAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../lib/firebase';
import {
  deleteUserDocument,
  subscribeUserProfile,
  syncUserProfile,
} from '../services/firestoreService';
import type { UserProfile } from '../types';
import { useTheme } from './ThemeContext';

interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  country: string;
  rememberMe: boolean;
}

interface AuthContextValue {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  authReady: boolean;
  isFirebaseReady: boolean;
  registerWithEmail: (input: RegisterInput) => Promise<void>;
  loginWithEmail: (email: string, password: string, rememberMe: boolean) => Promise<void>;
  loginWithGoogle: (rememberMe?: boolean) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  refreshVerificationStatus: () => Promise<boolean>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  deleteAccount: (currentPassword?: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

const IDLE_TIMEOUT_MS = 60 * 60 * 1000; // 60 minutes inactivity safety timeout

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const { setTheme } = useTheme();

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setAuthReady(true);
      return;
    }

    let unsubProfile: (() => void) | undefined;

    const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = undefined;
      }

      setUser(fbUser);

      if (fbUser) {
        try {
          const synced = await syncUserProfile(fbUser);
          setProfile(synced);
          if (synced?.preferences?.theme) {
            setTheme(synced.preferences.theme);
          }
          if (synced && !synced.isActive) {
            await signOut(auth);
            setUser(null);
            setProfile(null);
            setAuthReady(true);
            return;
          }
          unsubProfile = subscribeUserProfile(fbUser.uid, (liveProfile) => {
            if (liveProfile && !liveProfile.isActive) {
              void signOut(auth);
              setProfile(null);
            } else {
              setProfile(liveProfile);
            }
          });
        } catch (err) {
          console.error('Failed to sync profile:', err);
        }
      } else {
        setProfile(null);
      }

      setAuthReady(true);
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, [setTheme]);

  // Automatic logout on session expiration / extended inactivity
  useEffect(() => {
    if (!user) return;
    let timeoutId = window.setTimeout(() => {
      void signOut(auth);
    }, IDLE_TIMEOUT_MS);

    const resetTimer = () => {
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        void signOut(auth);
      }, IDLE_TIMEOUT_MS);
    };

    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));

    return () => {
      window.clearTimeout(timeoutId);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [user]);

  const applyPersistence = async (rememberMe: boolean) => {
    await setPersistence(
      auth,
      rememberMe ? browserLocalPersistence : browserSessionPersistence
    );
  };

  const registerWithEmail = useCallback(async (input: RegisterInput) => {
    await applyPersistence(input.rememberMe);
    const cred = await createUserWithEmailAndPassword(auth, input.email.trim(), input.password);
    await updateProfile(cred.user, { displayName: input.fullName.trim() });
    await sendEmailVerification(cred.user);
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York';
    const synced = await syncUserProfile(cred.user, {
      fullName: input.fullName.trim(),
      phone: input.phone.trim(),
      country: input.country.trim(),
      timezone,
    });
    setProfile(synced);
  }, []);

  const loginWithEmail = useCallback(
    async (email: string, password: string, rememberMe: boolean) => {
      await applyPersistence(rememberMe);
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const synced = await syncUserProfile(cred.user);
      if (!synced.isActive) {
        await signOut(auth);
        throw new Error('This account has been deactivated. Please contact SaathCare Support.');
      }
      setProfile(synced);
    },
    []
  );

  const loginWithGoogle = useCallback(async (rememberMe = true) => {
    await applyPersistence(rememberMe);
    const cred = await signInWithPopup(auth, googleProvider);
    const synced = await syncUserProfile(cred.user);
    if (!synced.isActive) {
      await signOut(auth);
      throw new Error('This account has been deactivated. Please contact SaathCare Support.');
    }
    setProfile(synced);
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const resendVerification = useCallback(async () => {
    if (!auth.currentUser) throw new Error('Not signed in');
    await sendEmailVerification(auth.currentUser);
  }, []);

  const refreshVerificationStatus = useCallback(async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    const updatedUser = auth.currentUser;
    setUser(updatedUser);
    if (updatedUser.emailVerified) {
      const synced = await syncUserProfile(updatedUser);
      setProfile(synced);
    }
    return Boolean(updatedUser.emailVerified);
  }, []);

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      const currentUser = auth.currentUser;
      if (!currentUser || !currentUser.email) {
        throw new Error('You must be signed in with an email account to change your password.');
      }
      const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
      await reauthenticateWithCredential(currentUser, credential);
      await updatePassword(currentUser, newPassword);
    },
    []
  );

  const deleteAccount = useCallback(async (currentPassword?: string) => {
    const currentUser = auth.currentUser;
    if (!currentUser) throw new Error('Not signed in');

    const isPasswordProvider = currentUser.providerData.some(
      (p) => p.providerId === 'password'
    );

    if (isPasswordProvider && currentPassword && currentUser.email) {
      const cred = EmailAuthProvider.credential(currentUser.email, currentPassword);
      await reauthenticateWithCredential(currentUser, cred);
    } else if (currentUser.providerData.some((p) => p.providerId === 'google.com')) {
      await reauthenticateWithPopup(currentUser, googleProvider);
    }

    const uid = currentUser.uid;
    await deleteUserDocument(uid);
    await deleteUser(currentUser);
    setUser(null);
    setProfile(null);
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setUser(null);
    setProfile(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        isFirebaseReady: isFirebaseConfigured,
        registerWithEmail,
        loginWithEmail,
        loginWithGoogle,
        resetPassword,
        resendVerification,
        refreshVerificationStatus,
        changePassword,
        deleteAccount,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

export function mapAuthErrorMessage(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Contact support for assistance.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Please try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in window was closed before completing.';
    case 'auth/requires-recent-login':
      return 'For security, please verify your password or sign in again before completing this action.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not yet enabled in Firebase Console (Authentication -> Sign-in method). You can enable it there or use Sign in with Google right now.';
    default:
      return err instanceof Error ? err.message : 'Authentication failed. Please try again.';
  }
}
