import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest, extractRecord } from "../services/api.js";

export default function SignupPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const payload = await apiRequest("/auth/register", {
        method: "POST",
        body: form,
      });
      extractRecord(payload, "user");
      navigate("/login", {
        replace: true,
        state: { message: "Account created. Log in to continue." },
      });
    } catch (requestError) {
      setError(requestError.message || "Unable to create your account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="panel auth-panel">
      <p className="eyebrow">MediSlot Clinic</p>
      <h1>Create a patient account</h1>
      <p className="muted">Register to book and manage appointments.</p>
      <form className="form-stack" onSubmit={handleSubmit}>
        <label>
          Full name
          <input
            autoComplete="name"
            name="name"
            onChange={updateField}
            required
            value={form.name}
          />
        </label>
        <label>
          Email
          <input
            autoComplete="email"
            name="email"
            onChange={updateField}
            required
            type="email"
            value={form.email}
          />
        </label>
        <label>
          Phone (10 digits)
          <input
            autoComplete="tel"
            maxLength={10}
            minLength={10}
            name="phone"
            onChange={updateField}
            pattern="[0-9]{10}"
            required
            type="tel"
            value={form.phone}
          />
        </label>
        <label>
          Password
          <input
            autoComplete="new-password"
            name="password"
            onChange={updateField}
            required
            type="password"
            value={form.password}
          />
        </label>
        {error && <p className="error-message" role="alert">{error}</p>}
        <button className="button" disabled={loading} type="submit">
          {loading ? "Creating account…" : "Create account"}
        </button>
      </form>
      <p className="signup-prompt">
        Already registered? <Link to="/login">Log in</Link>
      </p>
    </section>
  );
}
