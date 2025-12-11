import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Auth.css";

export default function Login() {
  const navigate = useNavigate();

  // Change BASE if your backend runs on another port
  const BASE = "http://localhost:5000";

  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onChange = (e) => {
    setError("");
    setForm((s) => ({ ...s, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.email || !form.password) {
      setError("Please enter both email and password.");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(`${BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, password: form.password }),
      });

      const data = await res.json();
      setLoading(false);

      // Standardize token extraction (try a few common shapes)
      const token =
        data?.accessToken || data?.token || data?.data?.token || data?.access_token;

      if (!res.ok) {
        // If backend sent { msg: "..." } or { message: "..." }
        const msg = data?.msg || data?.message || JSON.stringify(data);
        setError(msg || "Login failed");
        return;
      }

      if (!token) {
        // If successful but no token returned, show raw response for debugging
        console.warn("Login response (no token):", data);
        setError("Login succeeded but server did not return token.");
        return;
      }

      // Save token + optional user info
      localStorage.setItem("accessToken", token);
      if (data?.user) localStorage.setItem("user", JSON.stringify(data.user));
      if (data?.data?.user) localStorage.setItem("user", JSON.stringify(data.data.user));

      // redirect to dashboard
      navigate("/dashboard");
    } catch (err) {
      console.error("Login error:", err);
      setLoading(false);
      setError(err?.message || "Network error — check backend");
    }
  };

  // quick demo login (fills form and auto-submit)
  const demoLogin = () => {
    setForm({ email: "rohan@example.com", password: "password123" });
    setTimeout(() => {
      // submit after filling
      document.getElementById("auth-login-form")?.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    }, 200);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Welcome Back</h2>

        {error && <div style={{ color: "#7f1d1d", background: "#fee2e2", padding: 8, borderRadius: 8, marginBottom: 12 }}>{error}</div>}

        <form id="auth-login-form" onSubmit={handleSubmit}>
          <input
            name="email"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={onChange}
            autoComplete="username"
          />

          <input
            name="password"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={onChange}
            autoComplete="current-password"
          />

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button onClick={demoLogin} className="auth-btn" style={{ flex: 1, background: "#eee", color: "#333", fontWeight: 600 }}>
            Demo Login
          </button>

          <Link to="/register" style={{ marginLeft: 8, alignSelf: "center", color: "#1976d2", fontWeight: 600 }}>
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
}
