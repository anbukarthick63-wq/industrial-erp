import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { SuppliersPage, CustomersPage, CompaniesPage, PlantsPage, UOMPage, ItemsPage } from "../pages/masters/MasterPages";

// Ovvoru member-um thanga routes-a thaniya block-la add pannunga (conflict kammi aagum)
export default function AppRoutes() {
  return (
    <BrowserRouter>
      <nav style={{ display: "flex", gap: 12, padding: 12 }}>
        <Link to="/masters/companies">Company</Link>
        <Link to="/masters/plants">Plants</Link>
        <Link to="/masters/suppliers">Suppliers</Link>
        <Link to="/masters/customers">Customers</Link>
        <Link to="/masters/uoms">UOM</Link>
        <Link to="/masters/items">Items</Link>
      </nav>
      <Routes>
        {/* M1 - Anbu */}
        <Route path="/masters/companies" element={<CompaniesPage />} />
        <Route path="/masters/plants" element={<PlantsPage />} />
        <Route path="/masters/suppliers" element={<SuppliersPage />} />
        <Route path="/masters/customers" element={<CustomersPage />} />
        <Route path="/masters/uoms" element={<UOMPage />} />
        <Route path="/masters/items" element={<ItemsPage />} />
        {/* M2 Aruna / M3 Bhavya / M4 Dhatcha / M5 Revathi routes inge */}
      </Routes>
    </BrowserRouter>
  );
}
