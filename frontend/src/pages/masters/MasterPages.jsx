import CrudPage from "../../components/CrudPage";
import { canCreate, canDelete, canEdit, canView } from "../../auth";

const contact = [
  { key: "code", label: "Code" }, { key: "name", label: "Name" },
  { key: "contact_person", label: "Contact Person" }, { key: "phone", label: "Phone" },
  { key: "email", label: "Email", type: "email" }, { key: "gst_number", label: "GST No" },
  { key: "address", label: "Address" },
];
const cols = (keys) => keys.map((k) => ({ key: k, label: k.replace("_", " ") }));
const AccessDenied = () => <div style={{ padding: 16 }}><h2>Access denied</h2></div>;
const masterPermissions = () => ({
  canAdd: canCreate("masters"),
  canEdit: canEdit("masters"),
  canDeactivate: canDelete("masters"),
});

export const SuppliersPage = () => (canView("masters") ?
  <CrudPage title="Suppliers" endpoint="/masters/suppliers/" fields={contact}
            columns={cols(["code", "name", "phone", "gst_number"])}
            {...masterPermissions()} />
  : <AccessDenied />);

export const CustomersPage = () => (canView("masters") ?
  <CrudPage title="Customers" endpoint="/masters/customers/"
            fields={[...contact, { key: "credit_limit", label: "Credit Limit", type: "number" }]}
            columns={cols(["code", "name", "phone", "credit_limit"])}
            {...masterPermissions()} />
  : <AccessDenied />);

export const CompaniesPage = () => (canView("masters") ?
  <CrudPage title="Company" endpoint="/masters/companies/"
            fields={[{ key: "name", label: "Name" }, { key: "gst_number", label: "GST No" },
                     { key: "phone", label: "Phone" }, { key: "email", label: "Email" },
                     { key: "address", label: "Address" }]}
            columns={cols(["name", "gst_number", "phone"])}
            {...masterPermissions()} />
  : <AccessDenied />);

export const PlantsPage = () => (canView("masters") ?
  <CrudPage title="Plants / Units" endpoint="/masters/plants/"
            fields={[{ key: "company", label: "Company ID", type: "number" }, { key: "code", label: "Code" },
                     { key: "name", label: "Name" },                      { key: "address", label: "Address" }]}
            columns={cols(["code", "name", "company"])}
            {...masterPermissions()} />
  : <AccessDenied />);

export const UOMPage = () => (canView("masters") ?
  <CrudPage title="Units of Measure" endpoint="/masters/uoms/"
            fields={[{ key: "code", label: "Code (KG/LTR)" }, { key: "name", label: "Name" }]}
            columns={cols(["code", "name"])}
            {...masterPermissions()} />
  : <AccessDenied />);

export const ItemsPage = () => (canView("masters") ?
  <CrudPage title="Raw Materials & Products" endpoint="/masters/items/"
            fields={[{ key: "code", label: "Code" }, { key: "name", label: "Name" },
                     { key: "item_type", label: "Type", options: [
                       { value: "RAW", label: "Raw Material" }, { value: "FINISHED", label: "Finished Product" },
                       { value: "BYPRODUCT", label: "By-product" }, { value: "PACKING", label: "Packing Material" }] },
                     { key: "uom", label: "UOM ID", type: "number" },
                     { key: "specification", label: "Specification" },
                     { key: "min_stock", label: "Min Stock", type: "number" },
                     { key: "max_stock", label: "Max Stock", type: "number" }]}
            columns={cols(["code", "name", "item_type", "uom"])}
            {...masterPermissions()} />
  : <AccessDenied />);
