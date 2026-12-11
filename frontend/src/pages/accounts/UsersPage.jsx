import CrudPage from "../../components/CrudPage";

const fields = [
  { key: "name", label: "Full Name" },
  { key: "username", label: "Username" },
  { key: "password", label: "Password", type: "password" },
  { key: "email", label: "Email", type: "email" },
  { key: "phone", label: "Phone" },
  { key: "employee_code", label: "Employee Code" },
  { key: "role_id", label: "Role ID", type: "number" },
  { key: "is_active", label: "Active", type: "checkbox" },
];

const columns = [
  { key: "id", label: "User ID" },
  { key: "name", label: "Name" },
  { key: "username", label: "Username" },
  { key: "email", label: "Email" },
  { key: "role_name", label: "Role" },
  { key: "is_active", label: "Active" },
];

export default function UsersPage() {
  return (
    <CrudPage
      title="Users"
      endpoint="/users/"
      fields={fields}
      columns={columns}
    />
  );
}
