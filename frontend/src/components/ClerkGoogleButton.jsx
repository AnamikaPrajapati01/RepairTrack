import { useEffect, useRef, useState } from "react";
import { useAuth, useClerk, useSignIn } from "@clerk/react";
import {
  exchangeClerkSession,
  finalizeClerkLogin,
  storeClerkLoginError,
} from "../utils/clerkSessionSync";

function ClerkGoogleButton({ mode = "login", onError, disabled }) {
  const { isSignedIn, getToken, isLoaded: authLoaded } = useAuth();
  const { signIn } = useSignIn();
  const clerk = useClerk();
  const [busy, setBusy] = useState(false);
  const syncAttemptRef = useRef(0);

  const futureSignIn =
    (signIn && typeof signIn.sso === "function" && signIn) ||
    clerk?.client?.signIn?.__internal_future ||
    null;

  const clerkReady = Boolean(
    authLoaded && clerk?.loaded && typeof futureSignIn?.sso === "function"
  );

  useEffect(() => {
    if (!isSignedIn) return undefined;

    const attempt = ++syncAttemptRef.current;
    let cancelled = false;

    const syncClerkSession = async () => {
      setBusy(true);

      try {
        const data = await exchangeClerkSession(getToken);

        if (cancelled || attempt !== syncAttemptRef.current) return;

        await finalizeClerkLogin(data, {
          signOut: (options) => clerk.signOut(options),
        });
      } catch (error) {
        if (cancelled || attempt !== syncAttemptRef.current) return;

        const message = error.message || "Google Sign-In failed.";
        storeClerkLoginError(message);

        try {
          await clerk.signOut({ redirectUrl: "/login" });
        } catch {
          // ignore
        }

        onError?.(message);
        setBusy(false);
      }
    };

    syncClerkSession();

    return () => {
      cancelled = true;
    };
  }, [clerk, getToken, isSignedIn, onError]);

  const handleGoogleClick = async () => {
    onError?.("");

    if (!clerkReady || !futureSignIn) {
      onError?.(
        "Google Sign-In is still loading. Refresh the page after confirming your Clerk keys."
      );
      return;
    }

    setBusy(true);

    try {
      const origin = window.location.origin;
      const redirectCallbackUrl = `${origin}${
        mode === "register" ? "/register/sso-callback" : "/login/sso-callback"
      }`;
      // Land back on the callback/login completion path, not a naked /login,
      // so we can exchange the Clerk session before Clerk's afterSignOutUrl runs.
      const redirectUrl = `${origin}${
        mode === "register" ? "/register" : "/login"
      }`;

      const result = await futureSignIn.sso({
        strategy: "oauth_google",
        redirectUrl,
        redirectCallbackUrl,
      });

      if (result?.error) {
        throw result.error;
      }
    } catch (error) {
      setBusy(false);
      const message =
        error?.errors?.[0]?.longMessage ||
        error?.errors?.[0]?.message ||
        error?.message ||
        "Google Sign-In failed. In Clerk Dashboard enable Google under Social connections, and add http://localhost:5173 to allowed origins.";
      onError?.(message);
    }
  };

  return (
    <div className="google-signin-wrap">
      <button
        type="button"
        className="clerk-google-btn"
        onClick={handleGoogleClick}
        disabled={disabled || busy || !clerkReady}
        aria-busy={busy}
      >
        <span className="clerk-google-icon" aria-hidden="true">
          G
        </span>
        {busy
          ? "Connecting..."
          : !clerkReady
            ? "Preparing Google…"
            : "Continue with Google"}
      </button>
    </div>
  );
}

export default ClerkGoogleButton;
