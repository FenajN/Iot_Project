"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// Create context
const AuthContext = createContext<
  | {
      isLogged: boolean;
      setIsLogged: React.Dispatch<React.SetStateAction<boolean>>;
    }
  | undefined
>(undefined);

// AuthProvider component that wraps around your app
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isLogged, setIsLogged] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsLogged(!!token); // Set the logged-in state based on token existence

    if (!token) {
      router.push("/auth/login"); // Redirect to login if no token
    }
  }, []);

  return (
    <AuthContext.Provider value={{ isLogged, setIsLogged }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use the AuthContext
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
