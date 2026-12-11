import { useEffect, useState } from "react";
import api from "../api/axiosClient";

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
    setRows(data.results ?? data);
  };
  useEffect(() => {
    let active = true;
    api.get(endpoint, { params: { search, is_active: "true" } })
      .then(({ data }) => {
        if (active) setRows(data.results ?? data);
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
    await api.delete(`${endpoint}${id}/`, { params: { reason } });
    load();
  };

  return (
    <div style={{ padding: 16 }}>
      <h2>{title}</h2>
      <input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />

      {(canAdd || (editId && canEdit)) && <form onSubmit={save} style={{ margin: "12px 0", display: "grid", gap: 8, maxWidth: 420 }}>
        {fields.map((f) => (
          <label key={f.key}>
            {f.label}
            {f.options ? (
              <select value={form[f.key] ?? ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}>
                <option value="">-- select --</option>
                {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            ) : f.type === "checkbox" ? (
              <input type="checkbox" checked={form[f.key] ?? false}
                     onChange={(e) => setForm({ ...form, [f.key]: e.target.checked })} />
            ) : (
              <input type={f.type || "text"} value={form[f.key] ?? ""}
                     onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
            )}
          </label>
        ))}
        <button type="submit">{editId ? "Update" : "Add"}</button>
        {editId && <button type="button" onClick={() => { setEditId(null); setForm({}); }}>Cancel</button>}
        {error && <small style={{ color: "red" }}>{error}</small>}
      </form>}

      <table border="1" cellPadding="6">
        <thead><tr>{columns.map((c) => <th key={c.key}>{c.label}</th>)}<th>Actions</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              {columns.map((c) => <td key={c.key}>{String(r[c.key] ?? "")}</td>)}
              <td>
                {canEdit && <button onClick={() => { setEditId(r.id); setForm(r); }}>Edit</button>}{" "}
                {canDeactivate && <button onClick={() => deactivate(r.id)}>Deactivate</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
