import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  API_URL,
  authHeaders,
  clearToken,
  getToken,
} from "../utils/staffHelpers";

function useStaffRepairs(initialOptions = {}) {
  const navigate = useNavigate();
  const [repairs, setRepairs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(initialOptions.page || 1);
  const [limit] = useState(initialOptions.limit || 10);
  const [search, setSearch] = useState(initialOptions.search || "");
  const [status, setStatus] = useState(initialOptions.status || "");
  const [archived] = useState(!!initialOptions.archived);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [reloadToken, setReloadToken] = useState(0);
  const requestIdRef = useRef(0);

  const refresh = useCallback(() => {
    setReloadToken((current) => current + 1);
  }, []);

  useEffect(() => {
    const token = getToken();

    if (!token) {
      navigate("/login");
      return undefined;
    }

    const requestId = ++requestIdRef.current;
    let cancelled = false;

    const load = async () => {
      try {
        setError("");
        setLoading(true);

        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("limit", String(limit));
        if (search.trim()) params.set("search", search.trim());
        if (status) params.set("status", status);
        if (archived) params.set("archived", "true");

        const response = await fetch(`${API_URL}/repairs?${params.toString()}`, {
          headers: authHeaders(token),
        });
        const data = await response.json();

        if (cancelled || requestId !== requestIdRef.current) return;

        if (response.status === 401 || response.status === 403) {
          clearToken();
          navigate("/login");
          throw new Error(data.message || "Unauthorized.");
        }

        if (!response.ok) {
          throw new Error(data.message || "Failed to load repairs.");
        }

        setRepairs(data.repairs || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
      } catch (err) {
        if (!cancelled && requestId === requestIdRef.current) {
          setError(err.message);
        }
      } finally {
        if (!cancelled && requestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [archived, limit, navigate, page, reloadToken, search, status]);

  return {
    repairs,
    setRepairs,
    loading,
    error,
    setError,
    fetchRepairs: refresh,
    page,
    setPage,
    limit,
    search,
    setSearch,
    status,
    setStatus,
    total,
    totalPages,
    archived,
  };
}

export default useStaffRepairs;
