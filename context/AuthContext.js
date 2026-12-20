"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth, googleProvider, signInWithPopup } from "../lib/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    if (!auth) {
      setAuthError("Firebase Authentication is not configured.");
      setLoading(false);
      return;
    }

    return onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);
        setLoading(false);
      },
      (error) => {
        setAuthError(error.message);
        setLoading(false);
      }
    );
  }, []);

  const signInWithGoogle = useCallback(() => {
    if (!auth) throw new Error("Firebase Authentication is not configured.");
    return signInWithPopup(auth, googleProvider);
  }, []);

  const signInWithEmail = useCallback((email, password) => {
    if (!auth) throw new Error("Firebase Authentication is not configured.");
    return signInWithEmailAndPassword(auth, email, password);
  }, []);

  const createEmailAccount = useCallback((email, password) => {
    if (!auth) throw new Error("Firebase Authentication is not configured.");
    return createUserWithEmailAndPassword(auth, email, password);
  }, []);

  const signOutUser = useCallback(() => {
    if (!auth) throw new Error("Firebase Authentication is not configured.");
    return signOut(auth);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      authError,
      signInWithGoogle,
      signInWithEmail,
      createEmailAccount,
      signOutUser,
    }),
    [
      user,
      loading,
      authError,
      signInWithGoogle,
      signInWithEmail,
      createEmailAccount,
      signOutUser,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
