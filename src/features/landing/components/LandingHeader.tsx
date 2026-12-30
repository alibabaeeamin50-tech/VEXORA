import {
  Activity,
  ArrowLeft,
  LayoutDashboard,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useAuth } from "../../auth/hooks/useAuth";

export default function LandingHeader() {
  const { user } = useAuth();

  return (
    <header className="landing-header">
      <div className="landing-container landing-header-inner">
        <Link
          to="/"
          className="brand"
          aria-label="VEXORA صفحه اصلی"
        >
          <span className="brand-mark">
            <Activity size={21} />
          </span>

          <span className="brand-copy">
            <strong>VEXORA</strong>
            <small>EXCHANGE</small>
          </span>
        </Link>

        <nav
          className="landing-nav"
          aria-label="ناوبری صفحه اصلی"
        >
          <a href="#markets">بازار زنده</a>
          <a href="#movers">پیشروهای بازار</a>
          <a href="#features">امکانات</a>
          <Link to="/markets">جدول کامل بازار</Link>
        </nav>

        <div className="landing-header-actions">
          {user ? (
            <Link
              to="/dashboard"
              className="landing-cta landing-cta-small"
            >
              <LayoutDashboard size={15} />
              داشبورد
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="landing-ghost-link"
              >
                ورود
              </Link>

              <Link
                to="/register"
                className="landing-cta landing-cta-small"
              >
                ثبت‌نام
                <ArrowLeft size={15} />
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
