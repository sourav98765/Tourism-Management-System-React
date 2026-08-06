import { useEffect, useState } from "react";
import { subscribeToUserBookings } from "../services/bookingService";

export function useUserBookings(userId) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(Boolean(userId));
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(Boolean(userId));
    const unsubscribe = subscribeToUserBookings(
      userId,
      (items) => {
        setBookings(items);
        setLoading(false);
      },
      (subscriptionError) => {
        setError(subscriptionError.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [userId]);

  return { bookings, loading, error };
}
