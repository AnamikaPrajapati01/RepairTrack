import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  API_URL,
  authHeaders,
  clearToken,
  getToken,
} from "../utils/staffHelpers";

function useStaffRepairs() {
  const navigate = useNavigate();
  const [repairs, setRepairs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRepairs = useCallback(async () => {
    const token = getToken();

    if (!token) {
      navigate("/login");
      return [];
    }

    const response = await fetch(`${API_URL}/repairs`, {
      headers: authHeaders(token),
    });
    const data = await response.json();

    if (response.status === 401 || response.status === 403) {
      clearToken();
      navigate("/login");
      throw new Error(data.message || "Unauthorized.");
    }

    if (!response.ok) {
      throw new Error(data.message || "Failed to load repairs.");
    }

    const nextRepairs = data.repairs || [];
    setRepairs(nextRepairs);
    return nextRepairs;
  }, [navigate]);

  useEffect(() => {
    const load = async () => {
      try {
        setError("");
        await fetchRepairs();
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [fetchRepairs]);

  return { repairs, setRepairs, loading, error, setError, fetchRepairs };
}

export default useStaffRepairs;
