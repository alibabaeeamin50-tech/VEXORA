import { Activity } from "lucide-react";
import StatusBadge from "../ui/StatusBadge";

export default function BrandHeader() {
  return (
    <header className="brand-header">
      <div className="brand-identity">
        <div className="brand-symbol">
          <Activity size={23} />
        </div>

        <div>
          <strong>VEXORA</strong>
          <small>EXCHANGE</small>
        </div>
      </div>

      <StatusBadge
        label="محیط توسعه"
        type="warning"
      />
    </header>
  );
}