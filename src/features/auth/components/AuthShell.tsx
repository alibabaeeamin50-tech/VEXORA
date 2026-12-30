
import type { ReactNode } from "react";
import { Activity, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

type Props = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
};

export default function AuthShell({
  eyebrow,
  title,
  description,
  children,
  footer,
}: Props) {
  return (
    <main className="auth-page">
      <div className="auth-decoration auth-decoration-one" />
      <div className="auth-decoration auth-decoration-two" />

      <div className="auth-container">
        <Link to="/" className="auth-brand">
          <span className="brand-mark">
            <Activity size={23} />
          </span>

          <span>
            <strong>VEXORA</strong>
            <small>EXCHANGE</small>
          </span>
        </Link>

        <section className="auth-card">
          <div className="auth-card-top">
            <span className="auth-eyebrow">{eyebrow}</span>
            <span className="auth-secure">
              <ShieldCheck size={14} />
              اتصال امن
            </span>
          </div>

          <h1>{title}</h1>
          <p className="auth-description">{description}</p>

          {children}

          {footer ? (
            <div className="auth-footer">{footer}</div>
          ) : null}
        </section>

        <div className="auth-bottom-note">
          VEXORA DIGITAL EXCHANGE
          <span>محیط توسعه و آزمایش</span>
        </div>
      </div>
    </main>
  );
}
