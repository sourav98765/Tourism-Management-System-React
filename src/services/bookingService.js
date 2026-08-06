import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  where
} from "firebase/firestore";
import { db, firebaseReady } from "../config/firebase";
import { sortNewestFirst } from "../utils/formatters";
import { createTicketCode } from "../utils/ticket";

const STATUS_FLOW = ["Pending", "Confirmed", "Ticket Issued", "Completed"];

export function subscribeToUserBookings(userId, callback, onError) {
  if (!firebaseReady || !db || !userId) {
    queueMicrotask(() => callback([]));
    return () => {};
  }

  const bookingsQuery = query(collection(db, "bookings"), where("userId", "==", userId));
  return onSnapshot(
    bookingsQuery,
    (snapshot) => callback(sortNewestFirst(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })))),
    onError
  );
}

export function subscribeToAllBookings(callback, onError) {
  if (!firebaseReady || !db) {
    queueMicrotask(() => callback([]));
    return () => {};
  }

  return onSnapshot(
    collection(db, "bookings"),
    (snapshot) => callback(sortNewestFirst(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })))),
    onError
  );
}

export async function createBooking({ user, packageItem, date, travelers }) {
  if (!firebaseReady || !db) throw new Error("Firebase is not configured.");
  if (!user) throw new Error("Sign in before booking a package.");

  const travelerCount = Number(travelers);
  if (!Number.isInteger(travelerCount) || travelerCount < 1) {
    throw new Error("Traveler count must be at least 1.");
  }

  if (travelerCount > Number(packageItem.seats || 0)) {
    throw new Error("The requested traveler count exceeds available seats.");
  }

  return addDoc(collection(db, "bookings"), {
    userId: user.uid,
    packageId: packageItem.id,
    packageSnapshot: {
      name: packageItem.name,
      destination: packageItem.destination,
      price: Number(packageItem.price),
      days: Number(packageItem.days)
    },
    name: user.displayName || user.email?.split("@")[0] || "Customer",
    email: user.email || "",
    travelers: travelerCount,
    date,
    status: "Pending",
    code: "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
}

export async function advanceBookingStatus(booking) {
  if (!firebaseReady || !db) throw new Error("Firebase is not configured.");

  const currentIndex = STATUS_FLOW.indexOf(booking.status);
  if (currentIndex === -1 || currentIndex === STATUS_FLOW.length - 1) {
    throw new Error("This booking has no further status transition.");
  }

  const nextStatus = STATUS_FLOW[currentIndex + 1];
  const bookingRef = doc(db, "bookings", booking.id);
  const packageRef = doc(db, "packages", booking.packageId);

  await runTransaction(db, async (transaction) => {
    const bookingSnapshot = await transaction.get(bookingRef);
    if (!bookingSnapshot.exists()) throw new Error("Booking no longer exists.");

    const currentBooking = bookingSnapshot.data();
    if (currentBooking.status !== booking.status) {
      throw new Error("Booking status changed. Refresh and try again.");
    }

    if (nextStatus === "Confirmed") {
      const packageSnapshot = await transaction.get(packageRef);
      if (!packageSnapshot.exists()) throw new Error("Package no longer exists.");

      const availableSeats = Number(packageSnapshot.data().seats || 0);
      const requestedSeats = Number(currentBooking.travelers || 1);
      if (availableSeats < requestedSeats) throw new Error("Not enough seats remain for this booking.");

      transaction.update(packageRef, {
        seats: availableSeats - requestedSeats,
        updatedAt: serverTimestamp()
      });
    }

    transaction.update(bookingRef, {
      status: nextStatus,
      code: nextStatus === "Ticket Issued" ? createTicketCode() : currentBooking.code || "",
      updatedAt: serverTimestamp()
    });
  });

  return nextStatus;
}

export async function cancelBooking(bookingId) {
  if (!firebaseReady || !db) throw new Error("Firebase is not configured.");

  await runTransaction(db, async (transaction) => {
    const bookingRef = doc(db, "bookings", bookingId);
    const snapshot = await transaction.get(bookingRef);
    if (!snapshot.exists()) throw new Error("Booking no longer exists.");

    const booking = snapshot.data();
    if (["Completed", "Cancelled"].includes(booking.status)) {
      throw new Error("This booking cannot be cancelled.");
    }

    if (["Confirmed", "Ticket Issued"].includes(booking.status)) {
      const packageRef = doc(db, "packages", booking.packageId);
      const packageSnapshot = await transaction.get(packageRef);
      if (packageSnapshot.exists()) {
        transaction.update(packageRef, {
          seats: Number(packageSnapshot.data().seats || 0) + Number(booking.travelers || 1),
          updatedAt: serverTimestamp()
        });
      }
    }

    transaction.update(bookingRef, {
      status: "Cancelled",
      updatedAt: serverTimestamp()
    });
  });
}
