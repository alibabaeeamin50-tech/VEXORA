import { Activity } from "lucide-react";
import { Link } from "react-router-dom";

export default function LandingFooter() {
  return (
    <footer className="landing-footer">
      <div className="landing-container landing-footer-inner">
        <div className="landing-footer-brand">
          <span className="brand-mark">
            <Activity size={20} />
          </span>

          <span>
            <strong>VEXORA</strong>
            <small>
              داده عمومی بازار: والکس · محیط
              توسعه و آزمایش؛ بدون تراکنش مالی
              واقعی
            </small>
          </span>
        </div>

        <nav
          className="landing-footer-links"
          aria-label="پیوندهای فوتر"
        >
          <Link to="/">صفحه اصلی</Link>
          <Link to="/markets">بازار زنده</Link>
          <Link to="/dashboard">داشبورد</Link>
          <Link to="/trade">ترمینال معاملات</Link>
        </nav>

        <span className="landing-footer-note">
          VEXORA DIGITAL EXCHANGE
        </span>
      </div>
    </footer>
  );
}
