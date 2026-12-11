import CrudPage from "../../components/CrudPage";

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
  return (
    <CrudPage
      title="Permissions"
      endpoint="/permissions/"
      fields={fields}
      columns={columns}
    />
  );
}
