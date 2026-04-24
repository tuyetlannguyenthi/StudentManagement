export default function Select({
  label,
  value,
  onChange,
  options = []
}) {
  return (
    <div style={{ marginBottom: 15 }}>
      {label && (
        <label style={{ display: "block", marginBottom: 6, color: "#cbd5e1" }}>
          {label}
        </label>
      )}

      <select value={value} onChange={onChange} style={select}>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

const select = {
  width: "100%",
  padding: 10,
  borderRadius: 8,
  border: "1px solid #334155",
  background: "#0f172a",
  color: "white"
};