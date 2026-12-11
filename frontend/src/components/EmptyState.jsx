function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="empty-state">
      {Icon && (
        <span className="icon-tile tone-lavender" aria-hidden="true">
          <Icon size={28} />
        </span>
      )}
      {title && <h3>{title}</h3>}
      <p className="text-muted">{message}</p>
      {action}
    </div>
  );
}

export default EmptyState;
