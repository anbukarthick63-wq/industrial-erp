import { useEffect, useState } from "react";
import api from "../../api/axiosClient";
import { CheckIcon, EditIcon, PlusIcon, PowerIcon } from "../../components/Icons";
import {
  EmptyTableRow,
  ErrorAlert,
  SearchInput,
  StatusBadge,
} from "../../components/ErpUiPrimitives";
import { canCreate, canDelete, canEdit, canView } from "../../auth";

export default function RolesPage() {
  const view = canView("accounts.role");
  const create = canCreate("accounts.role");
  const editAllowed = canEdit("accounts.role");
  const deleteAllowed = canDelete("accounts.role");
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
    const rList = rolesResponse.data?.results ?? rolesResponse.data;
    const pList = permissionsResponse.data?.results ?? permissionsResponse.data;
    setRoles(Array.isArray(rList) ? rList : []);
    setPermissions(Array.isArray(pList) ? pList : []);
  };

  useEffect(() => {
    if (!view) return;
    let active = true;
    Promise.all([
      api.get("/roles/", { params: { search, is_active: "true" } }),
      api.get("/permissions/", { params: { is_active: "true" } }),
    ])
      .then(([rolesResponse, permissionsResponse]) => {
        if (!active) return;
        const rList = rolesResponse.data?.results ?? rolesResponse.data;
        const pList = permissionsResponse.data?.results ?? permissionsResponse.data;
        setRoles(Array.isArray(rList) ? rList : []);
        setPermissions(Array.isArray(pList) ? pList : []);
      })
      .catch((err) => {
        if (active) setError(JSON.stringify(err.response?.data ?? err.message));
      });
    return () => { active = false; };
  }, [search, view]);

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
    setError("");
    try {
      await api.delete(`/roles/${id}/`, { params: { reason } });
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
            <h2 className="erp-page-title">Roles</h2>
            <span className="erp-count-badge">{roles.length} active</span>
          </div>
          <p className="erp-page-subtitle">
            Define operational roles and bundle module permissions.
          </p>
        </div>

        <SearchInput value={search} onChange={setSearch} />
      </div>

      <ErrorAlert message={error} />

      {(editId ? editAllowed : create) && (
        <section className={`erp-card ${editId ? "erp-card-editing" : ""}`}>
          <div className="erp-card-header">
            <div className="erp-card-title">
              <span>{editId ? "Edit Role Configuration" : "New Role Entry"}</span>
            </div>
            <span className={`erp-mode-pill ${editId ? "erp-mode-pill--edit" : "erp-mode-pill--create"}`}>
              {editId ? `Editing #${editId}` : "Create Mode"}
            </span>
          </div>

          <div className="erp-card-body">
            <form onSubmit={save}>
              <div className="erp-form-grid">
                <label className="erp-field">
                  <span className="erp-field-label">Role Name</span>
                  <input
                    className="erp-input"
                    placeholder="Enter role name"
                    value={form.name}
                    onChange={(event) => setForm({ ...form, name: event.target.value })}
                    required
                  />
                </label>

                <label className="erp-field">
                  <span className="erp-field-label">Description</span>
                  <input
                    className="erp-input"
                    placeholder="Enter description"
                    value={form.description}
                    onChange={(event) => setForm({ ...form, description: event.target.value })}
                  />
                </label>

                <label className="erp-field">
                  <span className="erp-field-label">Active</span>
                  <span className="erp-checkbox-card">
                    <span>{form.is_active ? "Enabled" : "Disabled"}</span>
                    <input
                      type="checkbox"
                      checked={form.is_active}
                      onChange={(event) => setForm({ ...form, is_active: event.target.checked })}
                    />
                  </span>
                </label>
              </div>

              <fieldset className="erp-fieldset">
                <legend className="erp-fieldset-legend">
                  Permissions ({form.permissions.length} selected)
                </legend>
                <div className="erp-perm-grid">
                  {permissions.map((permission) => {
                    const checked = form.permissions.includes(permission.id);
                    return (
                      <label
                        key={permission.id}
                        className={`erp-perm-item ${checked ? "erp-perm-item--checked" : ""}`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePermission(permission.id)}
                        />
                        <span className="erp-perm-meta">
                          <span className="erp-perm-name">{permission.name}</span>
                          <span className="erp-perm-sub">
                            <span className="erp-perm-module">{permission.module}</span>
                            <span className="erp-code-chip">{permission.code}</span>
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="erp-form-actions">
                <button type="submit" className="erp-btn erp-btn-primary">
                  {editId ? <CheckIcon size={15} /> : <PlusIcon size={15} />}
                  <span>{editId ? "Update" : "Add"}</span>
                </button>
                {editId && (
                  <button
                    type="button"
                    className="erp-btn erp-btn-secondary"
                    onClick={() => {
                      setEditId(null);
                      setForm({ name: "", description: "", is_active: true, permissions: [] });
                    }}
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
                <th>Role Name</th>
                <th>Description</th>
                <th>Permissions</th>
                <th>Active</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {roles.length === 0 ? (
                <EmptyTableRow colSpan={6} />
              ) : (
                roles.map((role) => (
                  <tr key={role.id}>
                    <td><span className="erp-mono-num">{role.id}</span></td>
                    <td><strong>{role.name}</strong></td>
                    <td>{role.description || <span className="erp-muted-dash">&mdash;</span>}</td>
                    <td>
                      {(role.permission_details ?? []).length > 0 ? (
                        <div className="erp-chip-list">
                          {(role.permission_details ?? []).map((permission) => (
                            <span key={permission.id ?? permission.code} className="erp-code-chip">
                              {permission.code}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="erp-muted-dash">&mdash;</span>
                      )}
                    </td>
                    <td><StatusBadge active={Boolean(role.is_active)} /></td>
                    <td>
                      <div className="erp-table-actions">
                        {editAllowed && (
                          <button
                            type="button"
                            className="erp-btn erp-btn-sm erp-btn-edit"
                            onClick={() => edit(role)}
                          >
                            <EditIcon size={13} />
                            <span>Edit</span>
                          </button>
                        )}
                        {deleteAllowed && (
                          <button
                            type="button"
                            className="erp-btn erp-btn-sm erp-btn-danger-soft"
                            onClick={() => deactivate(role.id)}
                          >
                            <PowerIcon size={13} />
                            <span>Deactivate</span>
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