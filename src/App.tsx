import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./lib/AuthContext";
import LoginPage from "./pages/LoginPage";
import MemberHome from "./pages/MemberHome";
import AdminDashboard from "./pages/AdminDashboard";

function Protected({ children, adminOnly = false }: { children: JSX.Element; adminOnly?: boolean }) {
  const { member, loading } = useAuth();

  if (loading) return null;
  if (!member) return <Navigate to="/" replace />;
  if (adminOnly && member.rol !== "admin") return <Navigate to="/app" replace />;
  return children;
}

export default function App() {
  const { member, loading } = useAuth();

  if (loading) return null;

  return (
    <Routes>
      <Route
        path="/"
        element={
          member ? <Navigate to={member.rol === "admin" ? "/admin" : "/app"} replace /> : <LoginPage />
        }
      />
      <Route
        path="/app"
        element={
          <Protected>
            <MemberHome />
          </Protected>
        }
      />
      <Route
        path="/admin"
        element={
          <Protected adminOnly>
            <AdminDashboard />
          </Protected>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
