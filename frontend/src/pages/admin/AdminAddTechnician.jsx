import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PasswordField from "../../components/PasswordField";
import { API_URL, jsonHeaders } from "../../utils/staffHelpers";
import "../Auth.css";

function AdminAddTechnician() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/users/technicians`, {
        method: "POST",
        headers: jsonHeaders(),
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          password: form.password,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create technician.");
      }

      setSuccess("Technician account created successfully.");
      setForm({
        name: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
      });
      setTimeout(() => navigate("/admin-dashboard/technicians"), 900);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section>
      <div className="staff-page-header">
        <div>
          <p className="staff-eyebrow">Staff Accounts</p>
          <h1>Add Technician</h1>
          <p>Create a technician account with the technician role assigned automatically.</p>
        </div>
      </div>

      {error ? <div className="staff-alert error">{error}</div> : null}
      {success ? <div className="staff-alert success">{success}</div> : null}

      <form className="staff-panel" style={{ padding: 20 }} onSubmit={handleSubmit}>
        <div className="staff-form-grid">
          <div className="staff-field">
            <label htmlFor="tech-name">Full Name</label>
            <input
              id="tech-name"
              className="staff-input"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>
          <div className="staff-field">
            <label htmlFor="tech-email">Email</label>
            <input
              id="tech-email"
              className="staff-input"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="staff-field full">
            <label htmlFor="tech-phone">Phone Number</label>
            <input
              id="tech-phone"
              className="staff-input"
              name="phone"
              value={form.phone}
              onChange={handleChange}
            />
          </div>
          <div className="staff-field">
            <PasswordField
              name="password"
              label="Password"
              placeholder="Enter password"
              value={form.password}
              onChange={handleChange}
              required
              minLength={8}
              autoComplete="new-password"
            />
          </div>
          <div className="staff-field">
            <PasswordField
              name="confirmPassword"
              label="Confirm Password"
              placeholder="Confirm password"
              value={form.confirmPassword}
              onChange={handleChange}
              required
              minLength={8}
              autoComplete="new-password"
            />
          </div>
        </div>

        <div style={{ marginTop: 20 }}>
          <button type="submit" className="staff-btn" disabled={submitting}>
            {submitting ? "Creating..." : "Create Technician"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default AdminAddTechnician;
