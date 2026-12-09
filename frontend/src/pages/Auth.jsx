import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ClerkGoogleButton from "../components/ClerkGoogleButton";
import PasswordField from "../components/PasswordField";
import {
  NEEDS_PHONE_KEY,
  TOKEN_KEY,
  readClerkLoginError,
} from "../utils/clerkSessionSync";
import "./Auth.css";

const API_URL = import.meta.env.VITE_API_URL;
const clerkEnabled = Boolean(
  String(import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || "").trim()
);

function Auth({ mode }) {
  const isRegister = mode === "register";
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from;

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  const [error, setError] = useState(() => readClerkLoginError());
  const [loading, setLoading] = useState(false);
  const [pendingPhoneToken, setPendingPhoneToken] = useState(() => {
    const needsPhone = sessionStorage.getItem(NEEDS_PHONE_KEY) === "1";
    const token = sessionStorage.getItem(TOKEN_KEY) || "";
    return needsPhone && token ? token : "";
  });
  const [phoneDraft, setPhoneDraft] = useState("");

  useEffect(() => {
    const needsPhone = sessionStorage.getItem(NEEDS_PHONE_KEY) === "1";
    const token = sessionStorage.getItem(TOKEN_KEY) || "";

    if (needsPhone && token) {
      setPendingPhoneToken(token);
      return;
    }

    // Already logged in via Google/password — don't leave the user on /login.
    if (!isRegister && token && !needsPhone) {
      navigate(redirectTo || "/dashboard", { replace: true });
    }
  }, [isRegister, navigate, redirectTo]);

  const finishCustomerLogin = (token, options = {}) => {
    sessionStorage.setItem(TOKEN_KEY, token);
    window.dispatchEvent(new Event("repairtrack-auth-changed"));

    if (options.needsPhone) {
      sessionStorage.setItem(NEEDS_PHONE_KEY, "1");
      setPendingPhoneToken(token);
      setPhoneDraft("");
      setError("");
      return;
    }

    sessionStorage.removeItem(NEEDS_PHONE_KEY);
    setPendingPhoneToken("");
    navigate(options.redirectPath || redirectTo || "/dashboard", {
      state: {
        repairId: location.state?.repairId,
        phone: location.state?.phone,
      },
    });
  };

  const redirectByRole = async (token) => {
    const userResponse = await fetch(`${API_URL}/auth/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const userData = await userResponse.json();

    if (!userResponse.ok) {
      throw new Error(
        userData.message || "Unable to verify user information."
      );
    }

    const role = userData.user?.role;

    if (role === "admin") {
      navigate("/admin-dashboard");
      return;
    }

    if (role === "technician") {
      navigate("/technician-dashboard");
      return;
    }

    if (role === "customer") {
      finishCustomerLogin(token, {
        needsPhone: userData.user?.needsPhone || !userData.user?.phone,
      });
      return;
    }

    throw new Error("Invalid user role.");
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = isRegister ? "register" : "login";

      const formData = new FormData(e.currentTarget);
      const email = String(formData.get("email") || form.email)
        .toLowerCase()
        .trim();
      const password = String(formData.get("password") || form.password);
      const name = String(formData.get("name") || form.name).trim();
      const phone = String(formData.get("phone") || form.phone).trim();

      const payload = isRegister
        ? { name, email, phone, password }
        : { email, password };

      const response = await fetch(`${API_URL}/auth/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Authentication failed.");
      }

      if (!data.token) {
        throw new Error("Authentication token was not received.");
      }

      sessionStorage.setItem("repairTrackToken", data.token);
      window.dispatchEvent(new Event("repairtrack-auth-changed"));

      if (isRegister) {
        navigate("/dashboard");
        return;
      }

      await redirectByRole(data.token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneComplete = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const phone = phoneDraft.trim();
      if (!phone) {
        throw new Error("Phone number is required for repair tracking.");
      }

      const response = await fetch(`${API_URL}/auth/complete-profile`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${pendingPhoneToken}`,
        },
        body: JSON.stringify({ phone }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save phone number.");
      }

      sessionStorage.removeItem(NEEDS_PHONE_KEY);
      finishCustomerLogin(pendingPhoneToken, { needsPhone: false });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (pendingPhoneToken) {
    return (
      <main className="auth-page">
        <div className="auth-card">
          <Link to="/" className="auth-brand">
            RepairTrack
          </Link>

          <h1>Add Your Phone Number</h1>
          <p className="auth-subtitle">
            Google Sign-In worked. Add the phone number you use for repairs so
            we can match tracking requests and shop records.
          </p>

          <form onSubmit={handlePhoneComplete}>
            <label>Phone Number</label>
            <input
              type="tel"
              name="phone"
              placeholder="Enter your phone number"
              value={phoneDraft}
              onChange={(event) => setPhoneDraft(event.target.value)}
              required
            />

            {error ? <div className="error">{error}</div> : null}

            <button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Continue to Dashboard"}
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <Link to="/" className="auth-brand">
          RepairTrack
        </Link>

        <h1>{isRegister ? "Create Your Account" : "Welcome Back"}</h1>

        <p className="auth-subtitle">
          {isRegister
            ? "Register to manage and track your laptop repairs."
            : "Log in to access your RepairTrack account."}
        </p>

        {clerkEnabled ? (
          <>
            <ClerkGoogleButton
              mode={isRegister ? "register" : "login"}
              disabled={loading}
              onError={setError}
            />
            <div className="auth-divider" aria-hidden="true">
              <span>or</span>
            </div>
          </>
        ) : null}

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={form.name}
                onChange={handleChange}
                required
              />

              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                placeholder="Enter your phone number"
                value={form.phone}
                onChange={handleChange}
                required
              />
            </>
          )}

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <PasswordField
            name="password"
            label="Password"
            placeholder="Enter your password"
            value={form.password}
            onChange={handleChange}
            required
            minLength={8}
            autoComplete={isRegister ? "new-password" : "current-password"}
          />

          {!isRegister && (
            <Link to="/forgot-password" className="auth-forgot">
              Forgot password?
            </Link>
          )}

          {error && <div className="error">{error}</div>}

          <button type="submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : isRegister
                ? "Create Account"
                : "Login"}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister
            ? "Already have an account?"
            : "Don't have an account?"}{" "}
          <Link to={isRegister ? "/login" : "/register"}>
            {isRegister ? "Login" : "Register"}
          </Link>
        </p>

        <Link to="/" className="back-link">
          Back to Home
        </Link>
      </div>
    </main>
  );
}

export default Auth;
