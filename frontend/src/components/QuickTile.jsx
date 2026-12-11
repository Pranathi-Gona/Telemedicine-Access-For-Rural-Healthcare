import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

function QuickTile({ to, icon: Icon, title, tone = "teal" }) {
  return (
    <Link to={to} className="card tile">
      <span className={`icon-tile tone-${tone}`} aria-hidden="true">
        <Icon size={24} />
      </span>
      <span className="tile-title">{title}</span>
      <ArrowRight size={18} aria-hidden="true" className="tile-arrow" />
    </Link>
  );
}

export default QuickTile;
