import React from "react";
import { Navigate, RouteProps } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

interface ProtectedRouteProps {
  element: React.ReactNode;
  allowedRoles: string[];
  routeProps: RouteProps;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  element,
  allowedRoles,
  routeProps,
}) => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !allowedRoles.includes(user?.role || "")) {
    return <Navigate to="/login" />;
  }

  return <>{element}</>;
};

export default ProtectedRoute;
