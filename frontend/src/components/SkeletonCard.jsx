function SkeletonCard({ lines = 3 }) {
  return (
    <div className="card">
      <div
        className="skeleton"
        style={{ height: 20, width: "60%", marginBottom: "var(--space-2)" }}
      />
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="skeleton"
          style={{
            height: 14,
            width: `${90 - i * 10}%`,
            marginBottom: "var(--space-2)",
          }}
        />
      ))}
    </div>
  );
}

export default SkeletonCard;
