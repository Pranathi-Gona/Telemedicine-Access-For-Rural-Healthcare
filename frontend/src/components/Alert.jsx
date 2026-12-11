import { CheckCircle2, AlertTriangle, XCircle, Info } from "lucide-react";

const ICONS = {
  success: CheckCircle2,
  warning: AlertTriangle,
  error: XCircle,
  info: Info,
};

function Alert({ variant = "info", children }) {
  const Icon = ICONS[variant];
  return (
    <div
      className={`alert alert-${variant}`}
      role={variant === "error" ? "alert" : "status"}
    >
      <Icon size={20} aria-hidden="true" style={{ flexShrink: 0 }} />
      <div>{children}</div>
    </div>
  );
}

export default Alert;
