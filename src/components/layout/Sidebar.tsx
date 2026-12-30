
import {
  Activity,
  ArrowLeftRight,
  ChartNoAxesCombined,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { useAuth } from "../../features/auth/hooks/useAuth";

type SidebarProps = {
  mobileOpen: boolean;
  onNavigate: () => void;
};

const privateNavigation = [
  { to: "/", label: "صفحه اصلی", icon: Home },
  { to: "/dashboard", label: "نمای کلی", icon: LayoutDashboard },
  { to: "/markets", label: "بازارها", icon: ChartNoAxesCombined },
  { to: "/trade", label: "معامله", icon: ArrowLeftRight },
  { to: "/wallet", label: "کیف پول", icon: Wallet },
  { to: "/verification", label: "احراز هویت", icon: ShieldCheck },
];

const publicNavigation = [
  { to: "/", label: "صفحه اصلی", icon: Home },
  { to: "/markets", label: "بازارها", icon: ChartNoAxesCombined },
];

export default function Sidebar({
  mobileOpen,
  onNavigate,
}: SidebarProps) {
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();

  const navigation = user
    ? privateNavigation
    : publicNavigation;

  async function handleSignOut() {
    const result = await signOut();

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success("از حساب خارج شدید.");

    onNavigate();
    navigate("/login", { replace: true });
  }

  return (
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <div className="sidebar-top">
        <NavLink
          className="brand"
          to={user ? "/dashboard" : "/"}
          onClick={onNavigate}
        >
          <span className="brand-mark">
            <Activity size={21} />
          </span>

          <span className="brand-copy">
            <strong>VEXORA</strong>
            <small>EXCHANGE</small>
          </span>
        </NavLink>

        <button
          className="icon-button sidebar-close"
          onClick={onNavigate}
          aria-label="بستن منو"
        >
          <X size={18} />
        </button>
      </div>

      <div className="sidebar-caption">
        فضای معاملاتی
      </div>

      <nav className="sidebar-navigation">
        {navigation.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            onClick={onNavigate}
            className={({ isActive }) =>
              `sidebar-link${isActive ? " is-active" : ""}`
            }
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {user && isAdmin && (
        <>
          <div className="sidebar-spacer" />

          <NavLink
            to="/admin"
            onClick={onNavigate}
            className={({ isActive }) =>
              `sidebar-link admin-link${isActive ? " is-active" : ""}`
            }
          >
            <ShieldCheck size={18} />
            <span>پنل مدیریت</span>
          </NavLink>
        </>
      )}

      <div className="sidebar-spacer" />

      <div className="sidebar-bottom">
        {user ? (
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">
              {(user.user_metadata?.full_name as string | undefined)
                ?.slice(0, 1) || "و"}
            </div>

            <div className="sidebar-user-info">
              <strong>
                {(user.user_metadata?.full_name as string | undefined) ||
                  "کاربر VEXORA"}
              </strong>

              <small>{user.email}</small>
            </div>

            <button
              className="icon-button"
              type="button"
              title="خروج از حساب"
              aria-label="خروج از حساب"
              onClick={handleSignOut}
            >
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <NavLink
            className="sidebar-login"
            to="/login"
            onClick={onNavigate}
          >
            <LogIn size={17} />
            ورود به حساب کاربری
          </NavLink>
        )}

        <div className="sidebar-environment">
          <span className="environment-dot" />

          <span>
            <strong>محیط توسعه</strong>
            <small>نسخه آزمایشی محصول</small>
          </span>
        </div>

        <div className="sidebar-brand-note">
          VEXORA DIGITAL EXCHANGE
        </div>
      </div>
    </aside>
  );
}
