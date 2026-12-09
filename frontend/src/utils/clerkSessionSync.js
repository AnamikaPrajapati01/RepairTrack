const API_URL = import.meta.env.VITE_API_URL;

export const NEEDS_PHONE_KEY = "repairTrackNeedsPhone";
export const TOKEN_KEY = "repairTrackToken";
export const CLERK_ERROR_KEY = "repairTrackClerkError";

/**
 * Exchange an active Clerk session for a RepairTrack JWT payload.
 */
export async function exchangeClerkSession(getToken) {
  const token = await getToken();
  if (!token) {
    throw new Error("Unable to read Clerk session.");
  }

  const response = await fetch(`${API_URL}/auth/clerk`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Google Sign-In failed.");
  }

  return data;
}

/**
 * Persist RepairTrack auth, clear the Clerk session, then hard-navigate so
 * Clerk's afterSignOutUrl cannot dump the user back on /login.
 */
export async function finalizeClerkLogin(data, { signOut } = {}) {
  if (!data?.token || data.user?.role !== "customer") {
    throw new Error("Google Sign-In is available for customers only.");
  }

  sessionStorage.setItem(TOKEN_KEY, data.token);
  sessionStorage.removeItem(CLERK_ERROR_KEY);
  window.dispatchEvent(new Event("repairtrack-auth-changed"));

  const needsPhone = Boolean(data.user?.needsPhone);
  const destinationPath = needsPhone ? "/login" : "/dashboard";
  const destination = `${window.location.origin}${destinationPath}`;

  if (needsPhone) {
    sessionStorage.setItem(NEEDS_PHONE_KEY, "1");
  } else {
    sessionStorage.removeItem(NEEDS_PHONE_KEY);
  }

  if (typeof signOut === "function") {
    try {
      // Explicit redirectUrl overrides ClerkProvider afterSignOutUrl="/login".
      await signOut({ redirectUrl: destination });
      return;
    } catch {
      // Fall through to a normal navigation if Clerk sign-out fails.
    }
  }

  window.location.assign(destination);
}

export function readClerkLoginError() {
  const message = sessionStorage.getItem(CLERK_ERROR_KEY) || "";
  if (message) sessionStorage.removeItem(CLERK_ERROR_KEY);
  return message;
}

export function storeClerkLoginError(message) {
  sessionStorage.setItem(
    CLERK_ERROR_KEY,
    message || "Google Sign-In failed."
  );
}
