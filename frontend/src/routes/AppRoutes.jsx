import { BrowserRouter, Routes, Route, Link, Navigate, useNavigate } from "react-router-dom";
import { useState } from "react";
import { SuppliersPage, CustomersPage, CompaniesPage, PlantsPage, UOMPage, ItemsPage } from "../pages/masters/MasterPages";
import UsersPage from "../pages/accounts/UsersPage";
import RolesPage from "../pages/accounts/RolesPage";
import PermissionsPage from "../pages/accounts/PermissionsPage";
import RolePermissionsPage from "../pages/accounts/RolePermissionsPage";
import LoginPage from "../pages/auth/LoginPage";
import api from "../api/axiosClient";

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
    navigate("/login");
  };

  if (!loggedIn) return <Navigate to="/login" replace />;

  return (
    <>
      <nav style={{ display: "flex", gap: 12, padding: 12 }}>
        <Link to="/masters/companies">Company</Link>
        <Link to="/masters/plants">Plants</Link>
        <Link to="/masters/suppliers">Suppliers</Link>
        <Link to="/masters/customers">Customers</Link>
        <Link to="/masters/uoms">UOM</Link>
        <Link to="/masters/items">Items</Link>
        <Link to="/accounts/users">Users</Link>
        <Link to="/accounts/roles">Roles</Link>
        <Link to="/accounts/permissions">Permissions</Link>
        <Link to="/accounts/role-permissions">Role Permissions</Link>
        <button type="button" onClick={logout} disabled={loggingOut}>
          {loggingOut ? "Logging out..." : "Logout"}
        </button>
      </nav>
      {logoutError && <p role="alert">{logoutError}</p>}
      <Routes>
        <Route path="/" element={<Navigate to="/accounts/users" replace />} />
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
        <Route path="*" element={<Navigate to="/accounts/users" replace />} />
      </Routes>
    </>
  );
}

// Ovvoru member-um thanga routes-a thaniya block-la add pannunga (conflict kammi aagum)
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
