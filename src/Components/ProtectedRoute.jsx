import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ allowed }) => {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;

  if (!user) return <Navigate to="/" />;

  if (allowed === "admin" && !user.is_admin) return <Navigate to="/" />;
  if (allowed === "dfc" && !user.is_dfc) return <Navigate to="/" />;
  if (allowed === "dme" && !user.is_dme) return <Navigate to="/" />;
  if (allowed === "superadmin" && !user.is_superadmin) return <Navigate to="/" />;
  if (allowed === "subdfc" && !user.is_subdfc) return <Navigate to="/" />;
  if (allowed === "subdme" && !user.is_subdme) return <Navigate to="/" />;

  return <Outlet />;
};

export default ProtectedRoute;
