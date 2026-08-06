import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch
} from "firebase/firestore";
import { db, firebaseReady } from "../config/firebase";
import { demoPackages } from "../data/demoData";
import { sortNewestFirst } from "../utils/formatters";

export function subscribeToPackages(callback, onError) {
  if (!firebaseReady || !db) {
    queueMicrotask(() => callback(demoPackages));
    return () => {};
  }

  return onSnapshot(
    collection(db, "packages"),
    (snapshot) => {
      const packages = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
      callback(sortNewestFirst(packages));
    },
    onError
  );
}

export async function savePackage(packageData) {
  if (!firebaseReady || !db) throw new Error("Firebase is not configured.");

  const payload = {
    name: packageData.name.trim(),
    destination: packageData.destination.trim(),
    category: packageData.category,
    days: Number(packageData.days),
    price: Number(packageData.price),
    rating: Number(packageData.rating || 0),
    seats: Number(packageData.seats),
    active: packageData.active !== false,
    blurb: packageData.blurb.trim(),
    itinerary: packageData.itinerary.filter(Boolean).map((item) => item.trim()),
    brochureUrl: packageData.brochureUrl || "",
    brochureFileId: packageData.brochureFileId || "",
    updatedAt: serverTimestamp()
  };

  if (packageData.id) {
    await updateDoc(doc(db, "packages", packageData.id), payload);
    return packageData.id;
  }

  const reference = await addDoc(collection(db, "packages"), {
    ...payload,
    createdAt: serverTimestamp()
  });
  return reference.id;
}

export async function togglePackageActive(packageId, active) {
  if (!firebaseReady || !db) throw new Error("Firebase is not configured.");
  await updateDoc(doc(db, "packages", packageId), {
    active,
    updatedAt: serverTimestamp()
  });
}

export async function removePackage(packageId) {
  if (!firebaseReady || !db) throw new Error("Firebase is not configured.");
  await deleteDoc(doc(db, "packages", packageId));
}

export async function seedDemoPackages() {
  if (!firebaseReady || !db) throw new Error("Firebase is not configured.");

  const batch = writeBatch(db);
  demoPackages.forEach((item) => {
    const { id, ...data } = item;
    batch.set(doc(db, "packages", id), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  });
  await batch.commit();
}

export async function savePackageWithId(packageId, data) {
  if (!firebaseReady || !db) throw new Error("Firebase is not configured.");
  await setDoc(doc(db, "packages", packageId), data, { merge: true });
}
