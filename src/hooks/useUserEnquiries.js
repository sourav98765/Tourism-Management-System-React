import { useEffect, useState } from "react";
import { subscribeToUserEnquiries } from "../services/enquiryService";

export function useUserEnquiries(userId) {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(Boolean(userId));
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(Boolean(userId));
    const unsubscribe = subscribeToUserEnquiries(
      userId,
      (items) => {
        setEnquiries(items);
        setLoading(false);
      },
      (subscriptionError) => {
        setError(subscriptionError.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [userId]);

  return { enquiries, loading, error };
}
