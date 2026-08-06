import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { db, firebaseReady } from "../config/firebase";

export async function ensureUserProfile(user) {
  if (!firebaseReady || !db || !user) return null;

  const reference = doc(db, "users", user.uid);
  const snapshot = await getDoc(reference);

  if (!snapshot.exists()) {
    const profile = {
      displayName: user.displayName || "",
      email: user.email || "",
      photoURL: user.photoURL || "",
      role: "customer",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    await setDoc(reference, profile);
    return { id: user.uid, ...profile };
  }

  await setDoc(
    reference,
    {
      displayName: user.displayName || snapshot.data().displayName || "",
      email: user.email || snapshot.data().email || "",
      photoURL: user.photoURL || snapshot.data().photoURL || "",
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );

  return { id: snapshot.id, ...snapshot.data() };
}
