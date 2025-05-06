import React, {
  createContext,
  useState,
  ReactNode,
  useContext,
  useEffect,
} from "react";
import { LoginPayload, User } from "../types/User";
import { getUserData, login as loginAPI } from "../services/authService";

interface AuthContextType {
  user: User | null;
  login: (payload: LoginPayload) => Promise<any>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const login = async (payload: LoginPayload) => {
    const data = await loginAPI(payload);
    localStorage.setItem("token", data?.token);
    const userData = await getUserData();
    localStorage.setItem("user", JSON.stringify(userData?.data));
    setUser(userData?.data);
    return userData;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const dataUser = localStorage.getItem("user");
      if (dataUser) {
        setUser(JSON.parse(dataUser));
      }
      setIsAuthenticated(true);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
