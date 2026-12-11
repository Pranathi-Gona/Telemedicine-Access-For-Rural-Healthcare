import {
  CheckCircle2,
  Hourglass,
  XCircle,
  CalendarClock,
  Ban,
  UserX,
  ClipboardCheck,
} from "lucide-react";

const STATUS = {
  pending: { Icon: Hourglass, bg: "#fef3c7", color: "#92400e" },
  confirmed: { Icon: CheckCircle2, bg: "#dcfce7", color: "#166534" },
  completed: { Icon: ClipboardCheck, bg: "#dbeafe", color: "#1e40af" },
  cancelled: { Icon: Ban, bg: "#f1f5f9", color: "#475569" },
  rejected: { Icon: XCircle, bg: "#fee2e2", color: "#991b1b" },
  no_show: { Icon: UserX, bg: "#fee2e2", color: "#991b1b" },
  reschedule_requested: {
    Icon: CalendarClock,
    bg: "#fef3c7",
    color: "#92400e",
  },
  rescheduled: { Icon: CalendarClock, bg: "#dbeafe", color: "#1e40af" },
};

function StatusPill({ status, label }) {
  const s = STATUS[status] || {
    Icon: Hourglass,
    bg: "#f1f5f9",
    color: "#475569",
  };
  const Icon = s.Icon;
  return (
    <span
      className="status-pill"
      style={{ backgroundColor: s.bg, color: s.color }}
    >
      <Icon size={14} aria-hidden="true" />
      {label}
    </span>
  );
}

export default StatusPill;
