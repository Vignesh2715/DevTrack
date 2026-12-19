import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute() {
  const { user, loading } = useAuth();

  // Wait until the authentication check finishes
  if (loading) {
    return <p>Checking authentication...</p>;
  }

  // Redirect unauthenticated users to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Allow authenticated users to access the page
  return <Outlet />;
}

export default ProtectedRoute;
