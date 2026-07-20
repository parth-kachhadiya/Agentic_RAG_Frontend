import { createContext, useContext, useEffect, useState } from "react";
import { getMe } from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("octra_token"));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    getMe(token)
      .then(setUser)
      .catch(() => {
        localStorage.removeItem("octra_token");
        setToken(null);
      })
      .finally(() => setLoading(false));
  }, [token]);

  function loginWithToken(newToken) {
    localStorage.setItem("octra_token", newToken);
    setToken(newToken);
  }

  function logout() {
    localStorage.removeItem("octra_token");
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ token, user, loading, loginWithToken, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
