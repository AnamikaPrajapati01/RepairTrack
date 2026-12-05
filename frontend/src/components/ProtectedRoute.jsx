import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { API_URL, authHeaders, clearToken, getToken } from "../utils/staffHelpers";

function ProtectedRoute({ allowedRoles, children }) {
  const [state, setState] = useState({
    loading: true,
    user: null,
    redirectTo: null,
  });

  const allowedKey = allowedRoles.join(",");

  useEffect(() => {
    const roles = allowedKey.split(",");

    const verifyAccess = async () => {
      const token = getToken();

      if (!token) {
        setState({ loading: false, user: null, redirectTo: "/login" });
        return;
      }

      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          headers: authHeaders(token),
        });
        const data = await response.json();

        if (!response.ok || !data.user) {
          clearToken();
          setState({ loading: false, user: null, redirectTo: "/login" });
          return;
        }

        const role = data.user.role;

        if (!roles.includes(role)) {
          const fallback =
            role === "admin"
              ? "/admin-dashboard"
              : role === "technician"
                ? "/technician-dashboard"
                : "/dashboard";

          setState({
            loading: false,
            user: data.user,
            redirectTo: fallback,
          });
          return;
        }

        setState({ loading: false, user: data.user, redirectTo: null });
      } catch {
        clearToken();
        setState({ loading: false, user: null, redirectTo: "/login" });
      }
    };

    verifyAccess();
  }, [allowedKey]);

  if (state.loading) {
    return (
      <div className="staff-loading-screen">
        <p>Checking access...</p>
      </div>
    );
  }

  if (state.redirectTo) {
    return <Navigate to={state.redirectTo} replace />;
  }

  return typeof children === "function"
    ? children(state.user)
    : children;
}

export default ProtectedRoute;
