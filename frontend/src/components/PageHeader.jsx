function PageHeader({ icon: Icon, title, subtitle, actions, tone = "teal" }) {
  return (
    <header className="page-header fade-in-up">
      {Icon && (
        <span className={`icon-tile tone-${tone}`} aria-hidden="true">
          <Icon size={24} />
        </span>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <h1>{title}</h1>
        {subtitle && <p className="text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="page-header-actions">{actions}</div>}
    </header>
  );
}

export default PageHeader;
