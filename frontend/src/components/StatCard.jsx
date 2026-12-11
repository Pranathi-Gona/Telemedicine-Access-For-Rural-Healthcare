function StatCard({ icon: Icon, label, value, tone = "teal" }) {
  return (
    <div className="card stat-card">
      <span className={`icon-tile tone-${tone}`} aria-hidden="true">
        <Icon size={24} />
      </span>
      <div>
        <div className="stat-value">{value ?? "…"}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}

export default StatCard;
