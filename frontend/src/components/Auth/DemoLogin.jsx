// src/components/Auth/DemoLogin.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

/**
 * DemoLogin: sets demo tokens & user in localStorage and navigates to /dashboard
 * Use only for dev. Removes any existing tokens before setting.
 */
export default function DemoLogin() {
  const navigate = useNavigate();

  const handle = () => {
    // demo tokens must match server's expectations
    const demoAccess = "demo-access-token"; // for new JWT server use actual JWT from /api/auth/login
    const demoRefresh = "demo-refresh-token";

    // if using real JWT server above, better to call /api/auth/login to get real tokens.
    // For quick dev convenience we set demo values that match older mock server behavior.
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");

    // For the JWT server we created, you'd normally call login to get real tokens.
    // But demo: store placeholders and a demo user
    localStorage.setItem("accessToken", demoAccess);
    localStorage.setItem("refreshToken", demoRefresh);
    localStorage.setItem("user", JSON.stringify({ id: 1, name: "Rohan Niungare", email: "rohan@example.com", role: "employer" }));

    // optional: also set axios default header if using api instance
    // import api from '../../api/axios' and set api.defaults.headers.common['Authorization'] = 'Bearer ' + demoAccess

    navigate("/dashboard");
  };

  return (
    <div className="mt-4">
      <button
        onClick={handle}
        className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
      >
        Demo login (one-click)
      </button>
    </div>
  );
}
