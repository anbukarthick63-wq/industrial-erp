import { AlertIcon, CloseIcon, InboxIcon, SearchIcon } from "./Icons";

export function StatusBadge({ active }) {
  return (
    <span className={`erp-badge ${active ? "erp-badge-active" : "erp-badge-inactive"}`}>
      {active ? "Active" : "Inactive"}
    </span>
  );
}

export function ErrorAlert({ message }) {
  if (!message) return null;
  return (
    <div className="erp-alert-error" role="alert">
      <AlertIcon size={16} />
      <span>{message}</span>
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder = "Search..." }) {
  return (
    <div className="erp-search-box">
      <span className="erp-search-icon">
        <SearchIcon size={15} />
      </span>
      <input
        className="erp-search-input"
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {value && (
        <button
          type="button"
          className="erp-search-clear"
          onClick={() => onChange("")}
          aria-label="Clear search"
        >
          <CloseIcon size={13} />
        </button>
      )}
    </div>
  );
}

export function EmptyTableRow({ colSpan, title = "No records found", hint = "Add a new record above or adjust your search filter." }) {
  return (
    <tr>
      <td colSpan={colSpan} className="erp-empty-state">
        <div className="erp-empty-inner">
          <InboxIcon size={28} />
          <div className="erp-empty-title">{title}</div>
          <div className="erp-empty-hint">{hint}</div>
        </div>
      </td>
    </tr>
  );
}

export function CellValue({ cellKey, value }) {
  if (typeof value === "boolean") {
    return <StatusBadge active={value} />;
  }
  if (value === null || value === undefined || value === "") {
    return <span className="erp-muted-dash">&mdash;</span>;
  }
  if (cellKey === "code" || cellKey === "permission_code") {
    return <span className="erp-code-chip">{String(value)}</span>;
  }
  if (cellKey === "item_type") {
    return <span className="erp-badge erp-badge-neutral">{String(value)}</span>;
  }
  if (cellKey === "id" || cellKey === "user_id" || cellKey === "credit_limit") {
    return <span className="erp-mono-num">{String(value)}</span>;
  }
  return String(value);
}
