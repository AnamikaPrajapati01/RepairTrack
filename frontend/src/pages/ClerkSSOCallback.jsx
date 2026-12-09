import { useCallback, useState } from "react";
import { HandleSSOCallback, useAuth, useClerk } from "@clerk/react";
import { useNavigate } from "react-router-dom";
import {
  exchangeClerkSession,
  finalizeClerkLogin,
  storeClerkLoginError,
} from "../utils/clerkSessionSync";
import "../pages/Auth.css";

function ClerkSSOCallback() {
  const navigate = useNavigate();
  const { getToken } = useAuth();
  const clerk = useClerk();
  const [error, setError] = useState("");
  const [finishing, setFinishing] = useState(false);

  const finishIntoApp = useCallback(async () => {
    if (finishing) return;
    setFinishing(true);
    setError("");

    try {
      const data = await exchangeClerkSession(getToken);
      await finalizeClerkLogin(data, {
        signOut: (options) => clerk.signOut(options),
      });
    } catch (err) {
      const message = err.message || "Google Sign-In failed.";
      setError(message);
      storeClerkLoginError(message);

      try {
        await clerk.signOut({ redirectUrl: "/login" });
      } catch {
        navigate("/login", { replace: true });
      }
    }
  }, [clerk, finishing, getToken, navigate]);

  return (
    <main className="auth-page">
      <div className="auth-card">
        <p className="auth-subtitle" style={{ marginBottom: 0 }}>
          Completing Google Sign-In…
        </p>
        {error ? <p className="error">{error}</p> : null}
        <HandleSSOCallback
          navigateToApp={() => {
            void finishIntoApp();
          }}
          navigateToSignIn={() => navigate("/login", { replace: true })}
          navigateToSignUp={() => navigate("/register", { replace: true })}
        />
      </div>
    </main>
  );
}

export default ClerkSSOCallback;
