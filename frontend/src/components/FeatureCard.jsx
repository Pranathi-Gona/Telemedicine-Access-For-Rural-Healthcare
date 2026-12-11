function FeatureCard({
  icon: Icon,
  tone = "teal",
  title,
  description,
  delay = "",
}) {
  return (
    <div className={`card fade-in-up ${delay}`}>
      <span className={`icon-tile tone-${tone}`} aria-hidden="true">
        <Icon size={24} />
      </span>
      <h3>{title}</h3>
      <p className="text-muted">{description}</p>
    </div>
  );
}

export default FeatureCard;
