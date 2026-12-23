import { createContext, useState } from "react";
import api, { clearStoredAuth, getStoredToken, getStoredUser, setStoredAuth } from "../utils/api";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => getStoredUser());
  const [loading] = useState(false);

  const refreshUser = async () => {
    const token = getStoredToken();
    if (!token) return;

    const res = await api.get("/api/profile");
    const fullUser = res.data;
    setStoredAuth(token, fullUser);
    setUser(fullUser);
  };

  const login = async (email, password) => {
    const res = await api.post("/api/auth/login", { email, password });
    const token = res.data.token;
    const basicUser = res.data.user;

    const profileRes = await api.get("/api/profile", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const fullUser = { ...basicUser, ...profileRes.data };

    setStoredAuth(token, fullUser);
    setUser(fullUser);
    return fullUser;
  };

  const signup = async (name, email, password, role) => {
    const res = await api.post("/api/auth/signup", { name, email, password, role });
    const token = res.data.token;
    const basicUser = res.data.user;

    const profileRes = await api.get("/api/profile", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const fullUser = { ...basicUser, ...profileRes.data };

    setStoredAuth(token, fullUser);
    setUser(fullUser);
    return { ...res.data, user: fullUser };
  };

  const logout = () => {
    clearStoredAuth();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, login, signup, logout, refreshUser, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
};
