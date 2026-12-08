import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { apiRequest, extractRecord } from "../services/api.js";

const STORAGE_KEY = "medislot.auth";
const EMPTY_AUTH = { user: null, token: null, role: null };
const AuthContext = createContext(null);

function readStoredAuth() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return EMPTY_AUTH;

  try {
    const parsed = JSON.parse(stored);
    if (typeof parsed?.token !== "string" || !parsed.token || !parsed.user) {
      throw new Error("Saved login data is incomplete.");
    }
    return {
      user: parsed.user,
      token: parsed.token,
      role: parsed.role || parsed.user.role || null,
    };
  } catch (error) {
    console.error("Could not restore the saved MediSlot login.", error);
    localStorage.removeItem(STORAGE_KEY);
    return EMPTY_AUTH;
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth);

  const login = useCallback(async (email, password) => {
    const payload = await apiRequest("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    const result = extractRecord(payload, "login");
    const token = result.token;
    const user = result.user;
    if (typeof token !== "string" || !token || !user) {
      throw new Error("The login response did not include a user and token.");
    }

    const nextAuth = {
      user,
      token,
      role: result.role || user.role || null,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
    setAuth(nextAuth);
    return nextAuth;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setAuth(EMPTY_AUTH);
  }, []);

  const value = useMemo(
    () => ({ ...auth, login, logout }),
    [auth, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside an AuthProvider.");
  return context;
}
