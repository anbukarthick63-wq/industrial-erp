import { useEffect, useState } from "react";
import api from "../../api/axiosClient";
import { canCreate, canDelete, canEdit, canView } from "../../auth";

export default function RolePermissionsPage() {
  const create = canCreate("accounts.role_permission");
  const editAllowed = canEdit("accounts.role_permission");
  const deleteAllowed = canDelete("accounts.role_permission");
  if (!canView("accounts.role_permission")) return <div style={{ padding: 16 }}><h2>Access denied</h2></div>;
  const [rows, setRows] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [form, setForm] = useState({ role: "", permission: "" });
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");

  const load = async () => {
    const [mappings, roleData, permissionData] = await Promise.all([
      api.get("/role-permissions/", { params: { is_active: "true" } }),
      api.get("/roles/", { params: { is_active: "true" } }),
      api.get("/permissions/", { params: { is_active: "true" } }),
    ]);
    setRows(mappings.data.results ?? mappings.data);
    setRoles(roleData.data.results ?? roleData.data);
    setPermissions(permissionData.data.results ?? permissionData.data);
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get("/role-permissions/", { params: { is_active: "true" } }),
      api.get("/roles/", { params: { is_active: "true" } }),
      api.get("/permissions/", { params: { is_active: "true" } }),
    ])
      .then(([mappings, roleData, permissionData]) => {
        if (!active) return;
        setRows(mappings.data.results ?? mappings.data);
        setRoles(roleData.data.results ?? roleData.data);
        setPermissions(permissionData.data.results ?? permissionData.data);
      })
      .catch((err) => {
        if (active) setError(JSON.stringify(err.response?.data ?? err.message));
      });
    return () => { active = false; };
  }, []);

  const save = async (event) => {
    event.preventDefault();
    setError("");
    try {
      const payload = {
        role: Number(form.role),
        permission: Number(form.permission),
      };
      if (editId) await api.patch(`/role-permissions/${editId}/`, payload);
      else await api.post("/role-permissions/", payload);
      setForm({ role: "", permission: "" });
      setEditId(null);
      load();
    } catch (err) {
      setError(JSON.stringify(err.response?.data ?? err.message));
    }
  };

  const remove = async (id) => {
    const reason = window.prompt("Reason for removing this permission?");
    if (reason === null) return;
    await api.delete(`/role-permissions/${id}/`);
    load();
  };

  return (
    <div style={{ padding: 16 }}>
      <h2>Role Permissions</h2>
      {(create || (editId && editAllowed)) && <form onSubmit={save} style={{ display: "grid", gap: 8, maxWidth: 420 }}>
        <label>
          Role
          <select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })} required>
            <option value="">-- select role --</option>
            {roles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}
          </select>
        </label>
        <label>
          Permission
          <select value={form.permission} onChange={(event) => setForm({ ...form, permission: event.target.value })} required>
            <option value="">-- select permission --</option>
            {permissions.map((permission) => (
              <option key={permission.id} value={permission.id}>
                {permission.module} - {permission.code}
              </option>
            ))}
          </select>
        </label>
        <button type="submit">{editId ? "Update" : "Assign"}</button>
        {editId && <button type="button" onClick={() => { setEditId(null); setForm({ role: "", permission: "" }); }}>Cancel</button>}
        {error && <small style={{ color: "red" }}>{error}</small>}
      </form>}

      <table border="1" cellPadding="6" style={{ marginTop: 16 }}>
        <thead><tr><th>ID</th><th>Role</th><th>Permission</th><th>Code</th><th>Actions</th></tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{row.id}</td>
              <td>{row.role_name}</td>
              <td>{row.permission_name}</td>
              <td>{row.permission_code}</td>
              <td>
                {editAllowed && <button onClick={() => { setEditId(row.id); setForm({ role: String(row.role), permission: String(row.permission) }); }}>Edit</button>}{" "}
                {deleteAllowed && <button onClick={() => remove(row.id)}>Remove</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
