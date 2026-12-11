import { useEffect, useState } from "react";
import api from "../../api/axiosClient";
import { canCreate, canDelete, canEdit, canView } from "../../auth";

export default function RolesPage() {
  const view = canView("accounts.role");
  const create = canCreate("accounts.role");
  const editAllowed = canEdit("accounts.role");
  const deleteAllowed = canDelete("accounts.role");
  if (!view) return <div style={{ padding: 16 }}><h2>Access denied</h2></div>;
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [form, setForm] = useState({
    name: "",
    description: "",
    is_active: true,
    permissions: [],
  });
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    const [rolesResponse, permissionsResponse] = await Promise.all([
      api.get("/roles/", { params: { search, is_active: "true" } }),
      api.get("/permissions/", { params: { is_active: "true" } }),
    ]);
    setRoles(rolesResponse.data.results ?? rolesResponse.data);
    setPermissions(permissionsResponse.data.results ?? permissionsResponse.data);
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get("/roles/", { params: { search, is_active: "true" } }),
      api.get("/permissions/", { params: { is_active: "true" } }),
    ])
      .then(([rolesResponse, permissionsResponse]) => {
        if (!active) return;
        setRoles(rolesResponse.data.results ?? rolesResponse.data);
        setPermissions(permissionsResponse.data.results ?? permissionsResponse.data);
      })
      .catch((err) => {
        if (active) setError(JSON.stringify(err.response?.data ?? err.message));
      });
    return () => { active = false; };
  }, [search]);

  const togglePermission = (permissionId) => {
    setForm((current) => ({
      ...current,
      permissions: current.permissions.includes(permissionId)
        ? current.permissions.filter((id) => id !== permissionId)
        : [...current.permissions, permissionId],
    }));
  };

  const save = async (event) => {
    event.preventDefault();
    setError("");
    try {
      if (editId) {
        await api.patch(`/roles/${editId}/`, form);
      } else {
        await api.post("/roles/", form);
      }
      setForm({ name: "", description: "", is_active: true, permissions: [] });
      setEditId(null);
      load();
    } catch (err) {
      setError(JSON.stringify(err.response?.data ?? err.message));
    }
  };

  const edit = (role) => {
    setEditId(role.id);
    setForm({
      name: role.name,
      description: role.description,
      is_active: role.is_active,
      permissions: role.permissions ?? [],
    });
  };

  const deactivate = async (id) => {
    const reason = window.prompt("Reason for deactivation?");
    if (reason === null) return;
    await api.delete(`/roles/${id}/`, { params: { reason } });
    load();
  };

  return (
    <div style={{ padding: 16 }}>
      <h2>Roles</h2>
      <input
        placeholder="Search..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {(create || (editId && editAllowed)) && <form onSubmit={save} style={{ margin: "12px 0", display: "grid", gap: 8, maxWidth: 520 }}>
        <label>
          Role Name
          <input
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            required
          />
        </label>
        <label>
          Description
          <input
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
          />
        </label>
        <label>
          Active
          <input
            type="checkbox"
            checked={form.is_active}
            onChange={(event) => setForm({ ...form, is_active: event.target.checked })}
          />
        </label>

        <fieldset>
          <legend>Permissions</legend>
          {permissions.map((permission) => (
            <label key={permission.id} style={{ display: "block" }}>
              <input
                type="checkbox"
                checked={form.permissions.includes(permission.id)}
                onChange={() => togglePermission(permission.id)}
              />
              {" "}
              {permission.module} - {permission.name} ({permission.code})
            </label>
          ))}
        </fieldset>

        <button type="submit">{editId ? "Update" : "Add"}</button>
        {editId && (
          <button
            type="button"
            onClick={() => {
              setEditId(null);
              setForm({ name: "", description: "", is_active: true, permissions: [] });
            }}
          >
            Cancel
          </button>
        )}
        {error && <small style={{ color: "red" }}>{error}</small>}
      </form>}

      <table border="1" cellPadding="6">
        <thead>
          <tr>
            <th>ID</th>
            <th>Role Name</th>
            <th>Description</th>
            <th>Permissions</th>
            <th>Active</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {roles.map((role) => (
            <tr key={role.id}>
              <td>{role.id}</td>
              <td>{role.name}</td>
              <td>{role.description}</td>
              <td>
                {(role.permission_details ?? [])
                  .map((permission) => permission.code)
                  .join(", ")}
              </td>
              <td>{String(role.is_active)}</td>
              <td>
                {editAllowed && <button onClick={() => edit(role)}>Edit</button>}{" "}
                {deleteAllowed && <button onClick={() => deactivate(role.id)}>Deactivate</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
