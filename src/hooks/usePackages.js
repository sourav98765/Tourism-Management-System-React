import { useEffect, useState } from "react";
import { subscribeToPackages } from "../services/packageService";

export function usePackages() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = subscribeToPackages(
      (items) => {
        setPackages(items);
        setLoading(false);
      },
      (subscriptionError) => {
        setError(subscriptionError.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  return { packages, loading, error };
}
