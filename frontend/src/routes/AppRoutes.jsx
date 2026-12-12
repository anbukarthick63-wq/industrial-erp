import { useState } from "react";
import { BrowserRouter, Routes, Route, NavLink, Navigate, useNavigate, useLocation } from "react-router-dom";
import { SuppliersPage, CustomersPage, CompaniesPage, PlantsPage, UOMPage, ItemsPage } from "../pages/masters/MasterPages";
import UsersPage from "../pages/accounts/UsersPage";
import RolesPage from "../pages/accounts/RolesPage";
import PermissionsPage from "../pages/accounts/PermissionsPage";
import RolePermissionsPage from "../pages/accounts/RolePermissionsPage";
import LoginPage from "../pages/auth/LoginPage";
import {
  DropletLogoIcon,
  BuildingIcon,
  FactoryIcon,
  TruckIcon,
  BriefcaseIcon,
  ScaleIcon,
  BoxIcon,
  UsersIcon,
  ShieldIcon,
  KeyIcon,
  LinkIcon,
  LogoutIcon,
  MenuIcon,
} from "../components/Icons";

const NAV_SECTIONS = [
  {
    group: "Master Data",
    items: [
      { to: "/masters/companies", label: "Company", Icon: BuildingIcon },
      { to: "/masters/plants", label: "Plants", Icon: FactoryIcon },
      { to: "/masters/suppliers", label: "Suppliers", Icon: TruckIcon },
      { to: "/masters/customers", label: "Customers", Icon: BriefcaseIcon },
      { to: "/masters/uoms", label: "UOM", Icon: ScaleIcon },
      { to: "/masters/items", label: "Items", Icon: BoxIcon },
    ],
  },
  {
    group: "Access & Accounts",
    items: [
      { to: "/accounts/users", label: "Users", Icon: UsersIcon },
      { to: "/accounts/roles", label: "Roles", Icon: ShieldIcon },
      { to: "/accounts/permissions", label: "Permissions", Icon: KeyIcon },
      { to: "/accounts/role-permissions", label: "Role Permissions", Icon: LinkIcon },
    ],
  },
];

function getActiveRouteMeta(pathname) {
  for (const section of NAV_SECTIONS) {
    const match = section.items.find((item) => item.to === pathname);
    if (match) return { group: section.group, label: match.label };
  }
  return { group: "Access & Accounts", label: "Users" };
}

function ProtectedRoutes() {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const accessToken = localStorage.getItem("access");
  const loggedIn = Boolean(accessToken);
  const tokenPreview = accessToken ? `${accessToken.slice(0, 12)}...` : "";

  const logout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    navigate("/login");
  };

  if (!loggedIn) return <Navigate to="/login" replace />;

  const activeMeta = getActiveRouteMeta(location.pathname);

  return (
    <div className="erp-shell">
      <div
        className={`erp-sidebar-backdrop ${sidebarOpen ? "open" : ""}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      <aside className={`erp-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="erp-brand">
          <div className="erp-brand-mark">
            <DropletLogoIcon size={20} />
          </div>
          <div className="erp-brand-text">
            <span className="erp-brand-title">Industrial ERP</span>
            <span className="erp-brand-subtitle">Oil Preparation Suite</span>
          </div>
        </div>

        <nav className="erp-nav-scroll" aria-label="Primary Navigation">
          {NAV_SECTIONS.map((section) => (
            <div key={section.group}>
              <div className="erp-nav-group-label">{section.group}</div>
              <div className="erp-nav-list">
                {section.items.map(({ to, label, Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) => `erp-nav-link ${isActive ? "active" : ""}`}
                  >
                    <Icon size={17} />
                    <span>{label}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="erp-sidebar-footer">
          <div className="erp-session-pill" title={accessToken || ""}>
            <span className="erp-status-dot" />
            <span>Token: {tokenPreview}</span>
          </div>
          <button type="button" className="erp-logout-btn" onClick={logout}>
            <LogoutIcon size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="erp-main-wrap">
        <header className="erp-topbar">
          <div className="erp-topbar-left">
            <button
              type="button"
              className="erp-mobile-menu-btn"
              onClick={() => setSidebarOpen((open) => !open)}
              aria-label="Toggle navigation menu"
            >
              <MenuIcon size={18} />
            </button>
            <div className="erp-breadcrumb">
              <span>{activeMeta.group}</span>
              <span className="erp-breadcrumb-sep">/</span>
              <span className="erp-breadcrumb-current">{activeMeta.label}</span>
            </div>
          </div>

          <div className="erp-topbar-right">
            <span className="erp-env-badge">Operations Console</span>
          </div>
        </header>

        <main className="erp-content">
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
        </main>
      </div>
    </div>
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
