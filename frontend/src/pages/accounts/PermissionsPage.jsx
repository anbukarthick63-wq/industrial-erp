import CrudPage from "../../components/CrudPage";
import { canCreate, canDelete, canEdit, canView } from "../../auth";

const fields = [
  { key: "code", label: "Permission Code" },
  { key: "name", label: "Permission Name" },
  { key: "module", label: "Module" },
  { key: "description", label: "Description" },
  { key: "is_active", label: "Active", type: "checkbox" },
];

const columns = [
  { key: "id", label: "ID" },
  { key: "code", label: "Code" },
  { key: "name", label: "Name" },
  { key: "module", label: "Module" },
  { key: "is_active", label: "Active" },
];

export default function PermissionsPage() {
  if (!canView("accounts.permission")) return <div style={{ padding: 16 }}><h2>Access denied</h2></div>;
  return (
    <CrudPage
      title="Permissions"
      endpoint="/permissions/"
      fields={fields}
      columns={columns}
      canAdd={canCreate("accounts.permission")}
      canEdit={canEdit("accounts.permission")}
      canDeactivate={canDelete("accounts.permission")}
    />
  );
}
