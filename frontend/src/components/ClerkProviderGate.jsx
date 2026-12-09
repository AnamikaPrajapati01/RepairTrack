import { ClerkProvider } from "@clerk/react";

function ClerkProviderGate({ children }) {
  const publishableKey = String(
    import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || ""
  ).trim();

  if (!publishableKey) {
    return children;
  }

  return (
    <ClerkProvider
      publishableKey={publishableKey}
      signInUrl="/login"
      signUpUrl="/register"
      afterSignOutUrl="/login"
      signInFallbackRedirectUrl="/login"
      signUpFallbackRedirectUrl="/register"
    >
      {children}
    </ClerkProvider>
  );
}

export default ClerkProviderGate;
