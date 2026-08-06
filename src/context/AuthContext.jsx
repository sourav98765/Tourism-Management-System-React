import { createContext, useContext, useEffect, useState } from "react";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  linkWithPopup,
  onAuthStateChanged,
  reauthenticateWithPopup,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile
} from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db, firebaseReady } from "../config/firebase";
import { ensureUserProfile } from "../services/userService";

const AuthContext = createContext(null);
const TOKEN_KEY = "tms_google_drive_access_token";

function createGoogleProvider({ drive = false } = {}) {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: drive ? "consent" : "select_account" });
  if (drive) provider.addScope("https://www.googleapis.com/auth/drive.file");
  return provider;
}

function storeDriveToken(result) {
  const credential = GoogleAuthProvider.credentialFromResult(result);
  const token = credential?.accessToken || "";
  if (token) sessionStorage.setItem(TOKEN_KEY, token);
  return token;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(firebaseReady);
  const [driveAccessToken, setDriveAccessToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || "");

  useEffect(() => {
    if (!firebaseReady || !auth || !db) {
      setLoading(false);
      return undefined;
    }

    let unsubscribeProfile = () => {};
    const unsubscribeAuth = onAuthStateChanged(auth, async (nextUser) => {
      unsubscribeProfile();
      setUser(nextUser);
      setProfile(null);

      if (!nextUser) {
        setLoading(false);
        return;
      }

      try {
        await ensureUserProfile(nextUser);
        unsubscribeProfile = onSnapshot(doc(db, "users", nextUser.uid), (snapshot) => {
          setProfile(snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null);
          setLoading(false);
        });
      } catch (error) {
        console.error("Unable to initialize the user profile", error);
        setLoading(false);
      }
    });

    return () => {
      unsubscribeProfile();
      unsubscribeAuth();
    };
  }, []);

  const requireFirebase = () => {
    if (!firebaseReady || !auth) {
      throw new Error("Add your Firebase environment variables before using authentication.");
    }
  };

  const signInGoogle = async () => {
    requireFirebase();
    const result = await signInWithPopup(auth, createGoogleProvider({ drive: true }));
    setDriveAccessToken(storeDriveToken(result));
    return result.user;
  };

  const signInEmail = async (email, password) => {
    requireFirebase();
    return signInWithEmailAndPassword(auth, email, password);
  };

  const registerEmail = async ({ name, email, password }) => {
    requireFirebase();
    const result = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(result.user, { displayName: name.trim() });
    await ensureUserProfile(result.user);
    return result.user;
  };

  const connectDrive = async () => {
    requireFirebase();
    if (!auth.currentUser) throw new Error("Sign in before connecting Google Drive.");

    const provider = createGoogleProvider({ drive: true });
    const hasGoogleProvider = auth.currentUser.providerData.some((item) => item.providerId === "google.com");
    const result = hasGoogleProvider
      ? await reauthenticateWithPopup(auth.currentUser, provider)
      : await linkWithPopup(auth.currentUser, provider);

    const token = storeDriveToken(result);
    setDriveAccessToken(token);
    return token;
  };

  const logout = async () => {
    if (auth) await signOut(auth);
    sessionStorage.removeItem(TOKEN_KEY);
    setDriveAccessToken("");
  };

  const value = {
    user,
    profile,
    loading,
    firebaseReady,
    driveAccessToken,
    signInGoogle,
    signInEmail,
    registerEmail,
    connectDrive,
    logout,
    isAdmin: profile?.role === "admin"
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider.");
  return context;
}
