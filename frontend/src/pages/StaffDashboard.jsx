import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  API_URL,
  authHeaders,
  clearToken,
  getToken,
} from "../utils/staffHelpers";

function StaffDashboard() {
  const [redirectTo, setRedirectTo] = useState(null);

  useEffect(() => {
    const resolveDestination = async () => {
      const token = getToken();

      if (!token) {
        setRedirectTo("/login");
        return;
      }

      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          headers: authHeaders(token),
        });
        const data = await response.json();

        if (!response.ok || !data.user) {
          clearToken();
          setRedirectTo("/login");
          return;
        }

        if (data.user.role === "admin") {
          setRedirectTo("/admin-dashboard");
        } else if (data.user.role === "technician") {
          setRedirectTo("/technician-dashboard");
        } else {
          setRedirectTo("/dashboard");
        }
      } catch {
        clearToken();
        setRedirectTo("/login");
      }
    };

    resolveDestination();
  }, []);

  if (!redirectTo) {
    return (
      <div className="staff-loading-screen">
        <p>Redirecting...</p>
      </div>
    );
  }

  return <Navigate to={redirectTo} replace />;
}

export default StaffDashboard;
