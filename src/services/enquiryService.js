import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where
} from "firebase/firestore";
import { db, firebaseReady } from "../config/firebase";
import { sortNewestFirst } from "../utils/formatters";

export function subscribeToAllEnquiries(callback, onError) {
  if (!firebaseReady || !db) {
    queueMicrotask(() => callback([]));
    return () => {};
  }

  return onSnapshot(
    collection(db, "enquiries"),
    (snapshot) => callback(sortNewestFirst(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })))),
    onError
  );
}

export function subscribeToUserEnquiries(userId, callback, onError) {
  if (!firebaseReady || !db || !userId) {
    queueMicrotask(() => callback([]));
    return () => {};
  }

  const enquiriesQuery = query(collection(db, "enquiries"), where("userId", "==", userId));
  return onSnapshot(
    enquiriesQuery,
    (snapshot) => callback(sortNewestFirst(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })))),
    onError
  );
}

export async function createEnquiry({ user, packageItem, message }) {
  if (!firebaseReady || !db) throw new Error("Firebase is not configured.");
  if (!user) throw new Error("Sign in before sending an enquiry.");
  if (!message.trim()) throw new Error("Write an enquiry message.");

  return addDoc(collection(db, "enquiries"), {
    userId: user.uid,
    name: user.displayName || user.email?.split("@")[0] || "Customer",
    email: user.email || "",
    packageId: packageItem.id,
    packageName: packageItem.name,
    message: message.trim(),
    resolved: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
}

export async function setEnquiryResolved(enquiryId, resolved) {
  if (!firebaseReady || !db) throw new Error("Firebase is not configured.");
  await updateDoc(doc(db, "enquiries", enquiryId), {
    resolved,
    updatedAt: serverTimestamp()
  });
}
