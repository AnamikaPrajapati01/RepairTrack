
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import PasswordField from "../components/PasswordField";
import "./Auth.css";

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

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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

      // Prefer live form values so browser autofill is included even if
      // React state did not receive an onChange event.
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

      // Login or register request
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/auth/${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Authentication failed.");
      }

      if (data.token) {
        // Save authentication token
        sessionStorage.setItem("repairTrackToken", data.token);
        window.dispatchEvent(new Event("repairtrack-auth-changed"));

        if (isRegister) {
          // Newly registered customers go to their dashboard
          navigate("/dashboard");
          return;
        }

        // Get the logged-in user's information
        const userResponse = await fetch(
          `${import.meta.env.VITE_API_URL}/auth/me`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${data.token}`,
            },
          }
        );

        const userData = await userResponse.json();

        if (!userResponse.ok) {
          throw new Error(
            userData.message || "Unable to verify user information."
          );
        }

        const role = userData.user?.role;

        // Redirect based on user role
        if (role === "admin") {
          navigate("/admin-dashboard");
        } else if (role === "technician") {
          navigate("/technician-dashboard");
        } else if (role === "customer") {
          navigate(redirectTo || "/dashboard", {
            state: {
              repairId: location.state?.repairId,
              phone: location.state?.phone,
            },
          });
        } else {
          throw new Error("Invalid user role.");
        }
      } else {
        throw new Error("Authentication token was not received.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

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
