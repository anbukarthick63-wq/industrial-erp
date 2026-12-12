import { useEffect, useState } from "react";
import api from "../../api/axiosClient";
import { CheckIcon, EditIcon, PlusIcon, PowerIcon } from "../../components/Icons";
import { EmptyTableRow, ErrorAlert } from "../../components/ErpUiPrimitives";
import { canCreate, canDelete, canEdit, canView } from "../../auth";

export default function RolePermissionsPage() {
  const view = canView("accounts.role_permission");
  const create = canCreate("accounts.role_permission");
  const editAllowed = canEdit("accounts.role_permission");
  const deleteAllowed = canDelete("accounts.role_permission");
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
    const mList = mappings.data?.results ?? mappings.data;
    const rList = roleData.data?.results ?? roleData.data;
    const pList = permissionData.data?.results ?? permissionData.data;
    setRows(Array.isArray(mList) ? mList : []);
    setRoles(Array.isArray(rList) ? rList : []);
    setPermissions(Array.isArray(pList) ? pList : []);
  };

  useEffect(() => {
    if (!view) return;
    let active = true;
    Promise.all([
      api.get("/role-permissions/", { params: { is_active: "true" } }),
      api.get("/roles/", { params: { is_active: "true" } }),
      api.get("/permissions/", { params: { is_active: "true" } }),
    ])
      .then(([mappings, roleData, permissionData]) => {
        if (!active) return;
        const mList = mappings.data?.results ?? mappings.data;
        const rList = roleData.data?.results ?? roleData.data;
        const pList = permissionData.data?.results ?? permissionData.data;
        setRows(Array.isArray(mList) ? mList : []);
        setRoles(Array.isArray(rList) ? rList : []);
        setPermissions(Array.isArray(pList) ? pList : []);
      })
      .catch((err) => {
        if (active) setError(JSON.stringify(err.response?.data ?? err.message));
      });
    return () => { active = false; };
  }, [view]);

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
    setError("");
    try {
      await api.delete(`/role-permissions/${id}/`);
      await load();
    } catch (err) {
      setError(JSON.stringify(err.response?.data ?? err.message));
    }
  };

  if (!view) return <div className="erp-page"><h2>Access denied</h2></div>;

  return (
    <div className="erp-page">
      <div className="erp-page-header">
        <div className="erp-page-title-group">
          <div className="erp-page-title-row">
            <h2 className="erp-page-title">Role Permissions</h2>
            <span className="erp-count-badge">{rows.length} mappings</span>
          </div>
          <p className="erp-page-subtitle">
            Assign or update individual permission mappings per role.
          </p>
        </div>
      </div>

      <ErrorAlert message={error} />

      {(editId ? editAllowed : create) && (
        <section className={`erp-card ${editId ? "erp-card-editing" : ""}`}>
          <div className="erp-card-header">
            <div className="erp-card-title">
              <span>{editId ? "Edit Role-Permission Mapping" : "Assign Permission to Role"}</span>
            </div>
            <span className={`erp-mode-pill ${editId ? "erp-mode-pill--edit" : "erp-mode-pill--create"}`}>
              {editId ? `Editing #${editId}` : "Assignment Mode"}
            </span>
          </div>

          <div className="erp-card-body">
            <form onSubmit={save}>
              <div className="erp-form-grid">
                <label className="erp-field">
                  <span className="erp-field-label">Role</span>
                  <select
                    className="erp-select"
                    value={form.role}
                    onChange={(event) => setForm({ ...form, role: event.target.value })}
                    required
                  >
                    <option value="">-- select role --</option>
                    {roles.map((role) => (
                      <option key={role.id} value={role.id}>{role.name}</option>
                    ))}
                  </select>
                </label>

                <label className="erp-field">
                  <span className="erp-field-label">Permission</span>
                  <select
                    className="erp-select"
                    value={form.permission}
                    onChange={(event) => setForm({ ...form, permission: event.target.value })}
                    required
                  >
                    <option value="">-- select permission --</option>
                    {permissions.map((permission) => (
                      <option key={permission.id} value={permission.id}>
                        {permission.module} - {permission.code}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="erp-form-actions">
                <button type="submit" className="erp-btn erp-btn-primary">
                  {editId ? <CheckIcon size={15} /> : <PlusIcon size={15} />}
                  <span>{editId ? "Update" : "Assign"}</span>
                </button>
                {editId && (
                  <button
                    type="button"
                    className="erp-btn erp-btn-secondary"
                    onClick={() => { setEditId(null); setForm({ role: "", permission: "" }); }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </section>
      )}

      <section className="erp-card">
        <div className="erp-table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Role</th>
                <th>Permission</th>
                <th>Code</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <EmptyTableRow
                  colSpan={5}
                  title="No role-permission mappings found"
                  hint="Select a role and permission above to create a mapping."
                />
              ) : (
                rows.map((row) => (
                  <tr key={row.id}>
                    <td><span className="erp-mono-num">{row.id}</span></td>
                    <td><strong>{row.role_name}</strong></td>
                    <td>{row.permission_name}</td>
                    <td><span className="erp-code-chip">{row.permission_code}</span></td>
                    <td>
                      <div className="erp-table-actions">
                        {editAllowed && (
                          <button
                            type="button"
                            className="erp-btn erp-btn-sm erp-btn-edit"
                            onClick={() => {
                              setEditId(row.id);
                              setForm({ role: String(row.role), permission: String(row.permission) });
                            }}
                          >
                            <EditIcon size={13} />
                            <span>Edit</span>
                          </button>
                        )}
                        {deleteAllowed && (
                          <button
                            type="button"
                            className="erp-btn erp-btn-sm erp-btn-danger-soft"
                            onClick={() => remove(row.id)}
                          >
                            <PowerIcon size={13} />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}