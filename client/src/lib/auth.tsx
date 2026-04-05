import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { apiRequest } from "./queryClient";

interface AuthUser {
  id: string;
  email: string;
  name: string;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, name?: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for stored session in memory (we use state-based persistence)
    const stored = (window as any).__grAuthUser;
    if (stored) {
      setUser(stored);
    }
    setLoading(false);
  }, []);

  const login = async (email: string, name: string = "") => {
    // Generate deterministic user ID from email (for demo without full Stytch flow)
    const userId = "user_" + btoa(email).replace(/[^a-zA-Z0-9]/g, "").substring(0, 16);
    const displayName = name || email.split("@")[0];
    
    try {
      const response = await apiRequest("POST", "/api/auth/session", {
        userId,
        email,
        name: displayName,
      });
      const data = await response.json();
      const authUser = { id: userId, email, name: displayName };
      setUser(authUser);
      (window as any).__grAuthUser = authUser;
    } catch (e) {
      // Still set user even if API fails
      const authUser = { id: userId, email, name: displayName };
      setUser(authUser);
      (window as any).__grAuthUser = authUser;
    }
  };

  const logout = () => {
    setUser(null);
    (window as any).__grAuthUser = null;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
