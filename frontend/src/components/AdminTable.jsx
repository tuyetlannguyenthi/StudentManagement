export default function AdminTable({ columns, data, onEdit, onDelete, onView }) {
  return (
    <div className="glass-card" style={{ overflow: "hidden", marginTop: 24 }}>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border)", background: "rgba(255,255,255,0.02)" }}>
              {columns.map((col) => (
                <th key={col} style={{ padding: "16px 24px", color: "var(--text-muted)", fontSize: 13, fontWeight: 600, textTransform: "uppercase" }}>
                  {col.replace('_', ' ')}
                </th>
              ))}
              <th style={{ padding: "16px 24px", color: "var(--text-muted)", fontSize: 13, fontWeight: 600, textTransform: "uppercase", textAlign: "right" }}>
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {data && data.length > 0 ? (
              data.map((item, idx) => (
                <tr key={item.id || idx} style={{ borderBottom: "1px solid var(--border)", transition: "background 0.2s" }} className="table-row-hover">
                  {columns.map((col) => (
                    <td key={col} style={{ padding: "16px 24px", fontSize: 14 }}>
                      {renderCell(col, item[col])}
                    </td>
                  ))}
                  <td style={{ padding: "16px 24px", textAlign: "right" }}>
                    <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                      {onView && (
                        <button
                          onClick={() => onView(item)}
                          style={{ background: "rgba(56, 189, 248, 0.1)", color: "var(--primary)", padding: "6px 12px", borderRadius: 6, fontSize: 12 }}
                        >
                          View
                        </button>
                      )}
                      {onEdit && (
                        <button
                          onClick={() => onEdit(item)}
                          style={{ background: "rgba(245, 158, 11, 0.1)", color: "var(--accent)", padding: "6px 12px", borderRadius: 6, fontSize: 12 }}
                        >
                          Edit
                        </button>
                      )}
                      {onDelete && (
                        <button
                          onClick={() => onDelete(item.id)}
                          style={{ background: "rgba(239, 68, 68, 0.1)", color: "var(--danger)", padding: "6px 12px", borderRadius: 6, fontSize: 12 }}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length + 1} style={{ padding: 48, textAlign: "center", color: "var(--text-muted)" }}>
                  No data available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination concept */}
      <div style={{ padding: "16px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--border)" }}>
        <span style={{ fontSize: 13, color: "var(--text-muted)" }}>Showing {data?.length || 0} results</span>
        <div style={{ display: "flex", gap: 8 }}>
          <button style={{ background: "var(--bg-dark)", border: "1px solid var(--border)", padding: "6px 12px", borderRadius: 6, fontSize: 13 }}>Previous</button>
          <button style={{ background: "var(--primary)", color: "white", padding: "6px 12px", borderRadius: 6, fontSize: 13 }}>Next</button>
        </div>
      </div>

      <style>{`
        .table-row-hover:hover {
          background: rgba(255,255,255,0.01);
        }
      `}</style>
    </div>
  );
}

function renderCell(column, value) {
  if (column.toLowerCase().includes('image') || column.toLowerCase().includes('thumbnail')) {
    return <img src={value} alt="thumb" style={{ width: 40, height: 40, borderRadius: 8, objectFit: "cover" }} />;
  }
  if (column.toLowerCase().includes('price')) {
    return <span style={{ fontWeight: 600 }}>${Number(value).toLocaleString()}</span>;
  }
  if (column.toLowerCase().includes('status')) {
    const isSuccess = value?.toLowerCase() === 'completed' || value?.toLowerCase() === 'active';
    return (
      <span style={{
        padding: "4px 8px",
        borderRadius: 6,
        fontSize: 11,
        fontWeight: 600,
        background: isSuccess ? "rgba(16, 185, 129, 0.1)" : "rgba(245, 158, 11, 0.1)",
        color: isSuccess ? "var(--success)" : "var(--accent)",
        textTransform: "uppercase"
      }}>
        {value}
      </span>
    );
  }
  return value?.toString() || "-";
}