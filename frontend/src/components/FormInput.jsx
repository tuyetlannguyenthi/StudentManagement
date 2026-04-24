export default function FormInput({ label, value, onChange, type = "text", placeholder }) {
  return (
    <div style={{ marginBottom: 20 }}>
      {label && (
        <label
          style={{
            display: "block",
            marginBottom: 8,
            fontSize: 14,
            fontWeight: 500,
            color: "#6b7280"
          }}
        >
          {label}
        </label>
      )}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        style={{
          width: "100%",
          padding: "12px 16px",
          background: "#f6fef9", // xanh siêu nhạt
          border: "1px solid rgba(0,0,0,0.08)",
          borderRadius: 8,
          color: "#111827",
          fontSize: 15,
          outline: "none",
          transition: "all 0.2s"
        }}
        onFocus={(e) => {
          e.target.style.borderColor = "#22c55e";
          e.target.style.background = "#ffffff";
          e.target.style.boxShadow = "0 0 0 2px rgba(34,197,94,0.15)";
        }}
        onBlur={(e) => {
          e.target.style.borderColor = "rgba(0,0,0,0.08)";
          e.target.style.background = "#f6fef9";
          e.target.style.boxShadow = "none";
        }}
      />
    </div>
  );
}