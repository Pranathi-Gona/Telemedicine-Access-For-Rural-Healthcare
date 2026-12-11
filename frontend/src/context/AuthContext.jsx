import { useState, useCallback } from "react";
import { AuthContext } from "./authContextBase";
import { loginRequest } from "../services/auth";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("tn_user");
    return stored ? JSON.parse(stored) : null;
  });
  const [token, setToken] = useState(() =>
    localStorage.getItem("tn_auth_token"),
  );

  const login = useCallback(async (email, password) => {
    const response = await loginRequest(email, password);
    const { access_token, user: userData } = response.data;
    setUser(userData);
    setToken(access_token);
    localStorage.setItem("tn_auth_token", access_token);
    localStorage.setItem("tn_user", JSON.stringify(userData));
    return userData;
  }, []);

  const setSession = useCallback((accessToken, userData) => {
    setUser(userData);
    setToken(accessToken);
    localStorage.setItem("tn_auth_token", accessToken);
    localStorage.setItem("tn_user", JSON.stringify(userData));
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("tn_auth_token");
    localStorage.removeItem("tn_user");
  }, []);

  const value = {
    user,
    token,
    isAuthenticated: !!token,
    login,
    setSession,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
