import { useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from "../api/auth";
import { googleLoginRequest } from "../api/authApi";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCurrentUser()
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function login(credentials) {
    const data = await loginUser(credentials);
    setUser(data.user);
  }

  async function googleLogin(credential) {
    const data = await googleLoginRequest(credential);
    setUser(data.user);
  }

  async function register(details) {
    await registerUser(details);
  }

  async function logout() {
    await logoutUser();
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, setUser, loading, login, googleLogin, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}