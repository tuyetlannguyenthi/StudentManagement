export default function StatCard({ title, value, color, icon, trend }) {
  return (
    <div className="glass-card" style={{ padding: 24, position: "relative", overflow: "hidden" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
        <div>
          <p style={{ color: "var(--text-muted)", fontSize: 14, fontWeight: 500, marginBottom: 4 }}>{title}</p>
          <h3 style={{ fontSize: 28, fontWeight: 700 }}>{value}</h3>
        </div>
        <div style={{
          width: 48,
          height: 48,
          borderRadius: 12,
          background: `${color}15`,
          color: color,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 24
        }}>
          {icon}
        </div>
      </div>

      {trend && (
        <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12 }}>
          <span style={{ color: trend.startsWith("+") ? "var(--success)" : "var(--danger)" }}>{trend.split(' ')[0]}</span>
          <span style={{ color: "var(--text-muted)" }}>{trend.split(' ').slice(1).join(' ')}</span>
        </div>
      )}

      {/* Decorative background element */}
      <div style={{
        position: "absolute",
        bottom: -20,
        right: -20,
        width: 100,
        height: 100,
        background: color,
        opacity: 0.05,
        borderRadius: "50%",
        filter: "blur(40px)"
      }} />
    </div>
  );
}