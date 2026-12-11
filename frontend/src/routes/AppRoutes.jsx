import { useState } from "react";
import { BrowserRouter, Routes, Route, Link, Navigate, useNavigate } from "react-router-dom";
import { SuppliersPage, CustomersPage, CompaniesPage, PlantsPage, UOMPage, ItemsPage } from "../pages/masters/MasterPages";
import UsersPage from "../pages/accounts/UsersPage";
import RolesPage from "../pages/accounts/RolesPage";
import PermissionsPage from "../pages/accounts/PermissionsPage";
import RolePermissionsPage from "../pages/accounts/RolePermissionsPage";
import LoginPage from "../pages/auth/LoginPage";
import api from "../api/axiosClient";
import { canView } from "../auth";

function ProtectedRoutes() {
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const loggedIn = Boolean(localStorage.getItem("access"));

  const logout = async () => {
    setLogoutError("");
    setLoggingOut(true);
    try {
      await api.post("/auth/logout/");
    } catch (error) {
      setLogoutError(
        error.response?.data?.detail || "Logout failed. Please try again."
      );
      setLoggingOut(false);
      return;
    }

    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("token_number");
    localStorage.removeItem("auth");
    navigate("/login");
  };

  if (!loggedIn) return <Navigate to="/login" replace />;

  const defaultRoute = canView("accounts.user")
    ? "/accounts/users"
    : canView("masters")
      ? "/masters/companies"
      : canView("accounts.role")
        ? "/accounts/roles"
        : canView("accounts.permission")
          ? "/accounts/permissions"
          : "/login";

  return (
    <>
      <nav style={{ display: "flex", gap: 12, padding: 12 }}>
        {canView("masters") && (
          <>
            <Link to="/masters/companies">Company</Link>
            <Link to="/masters/plants">Plants</Link>
            <Link to="/masters/suppliers">Suppliers</Link>
            <Link to="/masters/customers">Customers</Link>
            <Link to="/masters/uoms">UOM</Link>
            <Link to="/masters/items">Items</Link>
          </>
        )}
        {canView("accounts.user") && <Link to="/accounts/users">Users</Link>}
        {canView("accounts.role") && <Link to="/accounts/roles">Roles</Link>}
        {canView("accounts.permission") && <Link to="/accounts/permissions">Permissions</Link>}
        {canView("accounts.role_permission") && <Link to="/accounts/role-permissions">Role Permissions</Link>}
        <button type="button" onClick={logout} disabled={loggingOut}>
          {loggingOut ? "Logging out..." : "Logout"}
        </button>
      </nav>
      {logoutError && <p role="alert">{logoutError}</p>}
      <Routes>
        <Route path="/" element={<Navigate to={defaultRoute} replace />} />
        <Route path="/masters/companies" element={<CompaniesPage />} />
        <Route path="/masters/plants" element={<PlantsPage />} />
        <Route path="/masters/suppliers" element={<SuppliersPage />} />
        <Route path="/masters/customers" element={<CustomersPage />} />
        <Route path="/masters/uoms" element={<UOMPage />} />
        <Route path="/masters/items" element={<ItemsPage />} />
        <Route path="/accounts/users" element={<UsersPage />} />
        <Route path="/accounts/roles" element={<RolesPage />} />
        <Route path="/accounts/permissions" element={<PermissionsPage />} />
        <Route path="/accounts/role-permissions" element={<RolePermissionsPage />} />
        <Route path="*" element={<Navigate to={defaultRoute} replace />} />
      </Routes>
    </>
  );
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<ProtectedRoutes />} />
      </Routes>
    </BrowserRouter>
  );
}
