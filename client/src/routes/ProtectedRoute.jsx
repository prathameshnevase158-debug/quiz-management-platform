import { Navigate } from "react-router-dom";

const ProtectedRoute = ({
  children,
  allowedRoles = [],
}) => {
  const token = localStorage.getItem("token");

  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  // =========================================
  // No Token
  // =========================================

  if (!token) {
    return <Navigate to="/" replace />;
  }

  // =========================================
  // User Data Missing
  // =========================================

  if (!user) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    return <Navigate to="/" replace />;
  }

  // =========================================
  // Role Protection
  // =========================================

  if (
    allowedRoles.length > 0 &&
    !allowedRoles.includes(user.role)
  ) {
    // Student trying to access Admin
    if (user.role === "STUDENT") {
      return <Navigate to="/student" replace />;
    }

    // Admin trying to access Student
    if (user.role === "ADMIN") {
      return <Navigate to="/dashboard" replace />;
    }

    // Unknown role
    return <Navigate to="/" replace />;
  }

  // =========================================
  // Access Granted
  // =========================================

  return children;
};

export default ProtectedRoute;