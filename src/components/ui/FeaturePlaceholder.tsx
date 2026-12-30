import type { LucideIcon } from "lucide-react";
import { ArrowRight, Construction } from "lucide-react";
import { Link } from "react-router-dom";

type Props = {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description: string;
  stage: string;
};

export default function FeaturePlaceholder({
  icon: Icon,
  eyebrow,
  title,
  description,
  stage,
}: Props) {
  return (
    <section className="feature-page">
      <div className="feature-page-icon">
        <Icon size={25} />
      </div>

      <span className="section-eyebrow">
        {eyebrow}
      </span>

      <h1>{title}</h1>

      <p className="feature-page-description">
        {description}
      </p>

      <div className="feature-stage">
        <Construction size={17} />
        <span>{stage}</span>
      </div>

      <Link to="/dashboard" className="text-link">
        بازگشت به نمای کلی
        <ArrowRight size={15} />
      </Link>
    </section>
  );
}