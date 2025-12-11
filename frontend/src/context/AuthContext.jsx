// src/context/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import api, { setTokens, clearTokens } from "../api/axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // try to refresh on init (optional)
    const tryRefresh = async () => {
      const refreshToken = localStorage.getItem("refreshToken");
      if (!refreshToken) return;
      try {
        const res = await api.post("/api/auth/refresh", { refreshToken });
        const { accessToken, refreshToken: newRefresh, user: u } = res.data;
        setTokens({ accessToken, refreshToken: newRefresh });
        if (u) {
          localStorage.setItem("user", JSON.stringify(u));
          setUser(u);
        }
      } catch {
        clearTokens();
        setUser(null);
      }
    };
    tryRefresh();
  }, []);

  const login = async (credentials) => {
    setLoading(true);
    try {
      const res = await api.post("/api/auth/login", credentials);
      const { accessToken, refreshToken, user: u } = res.data;
      setTokens({ accessToken, refreshToken });
      localStorage.setItem("user", JSON.stringify(u || {}));
      setUser(u || null);
      setLoading(false);
      toast.success("Logged in");
      return { ok: true };
    } catch (err) {
      setLoading(false);
      const msg = err?.response?.data?.message || err.message;
      toast.error(msg);
      return { ok: false, message: msg };
    }
  };

  const register = async (payload) => {
    setLoading(true);
    try {
      const res = await api.post("/api/auth/register", payload);
      const { accessToken, refreshToken, user: u } = res.data;
      setTokens({ accessToken, refreshToken });
      localStorage.setItem("user", JSON.stringify(u || {}));
      setUser(u || null);
      setLoading(false);
      toast.success("Registered and logged in");
      return { ok: true };
    } catch (err) {
      setLoading(false);
      const msg = err?.response?.data?.message || err.message;
      toast.error(msg);
      return { ok: false, message: msg };
    }
  };

  const logout = () => {
    clearTokens();
    setUser(null);
    toast.info("Logged out");
    navigate("/login");
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
