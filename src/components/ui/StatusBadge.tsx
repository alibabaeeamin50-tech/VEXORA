type StatusBadgeProps = {
  label: string;
  type?: "success" | "warning" | "danger";
};

export default function StatusBadge({
  label,
  type = "warning",
}: StatusBadgeProps) {
  return (
    <span className={`status-badge status-${type}`}>
      <span className="status-dot" />
      {label}
    </span>
  );
}