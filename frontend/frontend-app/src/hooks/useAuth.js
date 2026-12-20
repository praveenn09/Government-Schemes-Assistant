import { useCallback, useEffect, useRef, useState } from "react";
import {
  clearStoredToken,
  fetchCurrentUser,
  getStoredToken,
  loginUser,
  setStoredToken,
  signupUser,
} from "../api/askApi";

export function useAuth() {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(getStoredToken()));
  const [authError, setAuthError] = useState("");
  const verifiedTokenRef = useRef(null);

  useEffect(() => {
    if (!token || verifiedTokenRef.current === token) {
      return;
    }

    let cancelled = false;
    fetchCurrentUser(token)
      .then((data) => {
        if (!cancelled) {
          verifiedTokenRef.current = token;
          setUser(data.user);
          setAuthError("");
        }
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 401) {
          verifiedTokenRef.current = null;
          clearStoredToken();
          setToken(null);
          setUser(null);
        } else {
          setAuthError(err.message || "Unable to verify session.");
        }
      })
      .finally(() => {
        if (!cancelled) setAuthLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const login = useCallback(async ({ email, password }) => {
    setAuthError("");
    const data = await loginUser({ email, password });
    verifiedTokenRef.current = data.token;
    setStoredToken(data.token);
    setToken(data.token);
    setUser(data.user);
    setAuthLoading(false);
    return data.user;
  }, []);

  const signup = useCallback(async ({ name, email, password }) => {
    setAuthError("");
    const data = await signupUser({ name, email, password });
    verifiedTokenRef.current = data.token;
    setStoredToken(data.token);
    setToken(data.token);
    setUser(data.user);
    setAuthLoading(false);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    verifiedTokenRef.current = null;
    clearStoredToken();
    setToken(null);
    setUser(null);
    setAuthError("");
    setAuthLoading(false);
  }, []);

  return {
    user,
    token,
    authLoading,
    authError,
    setAuthError,
    login,
    signup,
    logout,
  };
}
