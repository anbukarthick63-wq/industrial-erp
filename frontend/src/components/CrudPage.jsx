import { useEffect, useState } from "react";
import api from "../api/axiosClient";
import { CheckIcon, EditIcon, PlusIcon, PowerIcon } from "./Icons";
import {
  CellValue,
  EmptyTableRow,
  ErrorAlert,
  SearchInput,
} from "./ErpUiPrimitives";

/**
 * Reusable CRUD page.
 * props: title, endpoint ("/masters/suppliers/"), columns [{key,label}], fields [{key,label,type?,options?}]
 * Delete button = Deactivate (backend-la is_active=false).
 */
export default function CrudPage({
  title,
  endpoint,
  columns,
  fields,
  canAdd = true,
  canEdit = true,
  canDeactivate = true,
}) {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({});
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    const { data } = await api.get(endpoint, { params: { search, is_active: "true" } });
    const list = data?.results ?? data;
    setRows(Array.isArray(list) ? list : []);
  };

  useEffect(() => {
    let active = true;
    api.get(endpoint, { params: { search, is_active: "true" } })
      .then(({ data }) => {
        if (!active) return;
        const list = data?.results ?? data;
        setRows(Array.isArray(list) ? list : []);
      })
      .catch((err) => {
        if (active) setError(JSON.stringify(err.response?.data ?? err.message));
      });
    return () => { active = false; };
  }, [endpoint, search]);

  const save = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editId) await api.patch(`${endpoint}${editId}/`, form);
      else await api.post(endpoint, form);
      setForm({}); setEditId(null); load();
    } catch (err) {
      setError(JSON.stringify(err.response?.data ?? err.message));
    }
  };

  const deactivate = async (id) => {
    const reason = window.prompt("Reason for deactivation?");
    if (reason === null) return;
    setError("");
    try {
      await api.delete(`${endpoint}${id}/`, { params: { reason } });
      await load();
    } catch (err) {
      setError(JSON.stringify(err.response?.data ?? err.message));
    }
  };

  return (
    <div className="erp-page">
      <div className="erp-page-header">
        <div className="erp-page-title-group">
          <div className="erp-page-title-row">
            <h2 className="erp-page-title">{title}</h2>
            <span className="erp-count-badge">{rows.length} active</span>
          </div>
          <p className="erp-page-subtitle">
            Manage and maintain active {title.toLowerCase()} records.
          </p>
        </div>

        <SearchInput value={search} onChange={setSearch} />
      </div>

      <ErrorAlert message={error} />

      {(editId ? canEdit : canAdd) && (
        <section className={`erp-card ${editId ? "erp-card-editing" : ""}`}>
          <div className="erp-card-header">
            <div className="erp-card-title">
              <span>{editId ? `Edit ${title} Record` : `New ${title} Entry`}</span>
            </div>
            <span className={`erp-mode-pill ${editId ? "erp-mode-pill--edit" : "erp-mode-pill--create"}`}>
              {editId ? `Editing #${editId}` : "Create Mode"}
            </span>
          </div>

          <div className="erp-card-body">
            <form onSubmit={save}>
              <div className="erp-form-grid">
                {fields.map((f) => (
                  <label key={f.key} className="erp-field">
                    <span className="erp-field-label">{f.label}</span>
                    {f.options ? (
                      <select
                        className="erp-select"
                        value={form[f.key] ?? ""}
                        onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                      >
                        <option value="">-- select --</option>
                        {f.options.map((o) => (
                          <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                      </select>
                    ) : f.type === "checkbox" ? (
                      <span className="erp-checkbox-card">
                        <span>{form[f.key] ? "Enabled" : "Disabled"}</span>
                        <input
                          type="checkbox"
                          checked={form[f.key] ?? false}
                          onChange={(e) => setForm({ ...form, [f.key]: e.target.checked })}
                        />
                      </span>
                    ) : (
                      <input
                        className="erp-input"
                        type={f.type || "text"}
                        placeholder={`Enter ${f.label.toLowerCase()}`}
                        value={form[f.key] ?? ""}
                        onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                      />
                    )}
                  </label>
                ))}
              </div>

              <div className="erp-form-actions">
                <button type="submit" className="erp-btn erp-btn-primary">
                  {editId ? <CheckIcon size={15} /> : <PlusIcon size={15} />}
                  <span>{editId ? "Update" : "Add"}</span>
                </button>
                {editId && (
                  <button
                    type="button"
                    className="erp-btn erp-btn-secondary"
                    onClick={() => { setEditId(null); setForm({}); }}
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
                {columns.map((c) => <th key={c.key}>{c.label}</th>)}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <EmptyTableRow colSpan={columns.length + 1} />
              ) : (
                rows.map((r) => (
                  <tr key={r.id}>
                    {columns.map((c) => (
                      <td key={c.key}><CellValue cellKey={c.key} value={r[c.key]} /></td>
                    ))}
                    <td>
                      <div className="erp-table-actions">
                        {canEdit && (
                          <button
                            type="button"
                            className="erp-btn erp-btn-sm erp-btn-edit"
                            onClick={() => { setEditId(r.id); setForm(r); }}
                          >
                            <EditIcon size={13} />
                            <span>Edit</span>
                          </button>
                        )}
                        {canDeactivate && (
                          <button
                            type="button"
                            className="erp-btn erp-btn-sm erp-btn-danger-soft"
                            onClick={() => deactivate(r.id)}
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