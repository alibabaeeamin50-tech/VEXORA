import { useState } from "react";
import {
  Bell,
  CircleHelp,
  LogIn,
  Menu,
  Search,
} from "lucide-react";

import { useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../features/auth/hooks/useAuth";
import { useNotificationStore } from "../../store/notificationStore";
import { useNotification } from "../../hooks/useNotification";
import NotificationPanel from "../notifications/NotificationPanel";
import SearchModal from "../search/SearchModal";

type Props = {
  onMenuClick: () => void;
};

const pageTitles: Record<string, string> = {
  "/": "صفحه اصلی",
  "/dashboard": "نمای کلی",
  "/markets": "بازارها",
  "/trade": "معامله",
  "/wallet": "کیف پول",
  "/verification": "احراز هویت",
  "/admin": "پنل مدیریت",
};

export default function Topbar({ onMenuClick }: Props) {
  const location = useLocation();
  const navigate = useNavigate();

  const { user } = useAuth();
  const { unreadCount } = useNotificationStore();
  const { notify } = useNotification();
  
  const [isNotificationPanelOpen, setIsNotificationPanelOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  const title =
    pageTitles[location.pathname] ?? "VEXORA";

  return (
    <header className="topbar">
      <div className="topbar-start">
        <button
          className="icon-button mobile-menu-button"
          aria-label="باز کردن منو"
          onClick={onMenuClick}
        >
          <Menu size={20} />
        </button>

        <div className="breadcrumb">
          <span>VEXORA</span>
          <i>/</i>
          <strong>{title}</strong>
        </div>
      </div>

      <div className="topbar-end">
        <div className="market-connection">
          <span className="connection-dot" />
          <span>بازار عمومی والکس</span>
        </div>

        <button
          className="icon-button"
          aria-label="جست‌وجو"
          onClick={() => setIsSearchModalOpen(true)}
        >
          <Search size={17} />
        </button>

        <button
          className="icon-button notification-button"
          aria-label="اعلان‌ها"
          onClick={() => setIsNotificationPanelOpen(true)}
        >
          <Bell size={17} />
          {unreadCount > 0 && (
            <span className="notification-badge">{unreadCount}</span>
          )}
        </button>

        <button
          className="icon-button help-button"
          aria-label="راهنما"
          onClick={() =>
            notify("مرکز راهنمای VEXORA در حال آماده‌سازی است.")
          }
        >
          <CircleHelp size={17} />
        </button>

        {user ? (
          <div className="topbar-avatar">
            {(user.user_metadata?.full_name as string | undefined)
              ?.slice(0, 1) || "و"}
          </div>
        ) : (
          <button
            className="topbar-login"
            onClick={() => navigate("/login")}
          >
            <LogIn size={15} />
            ورود
          </button>
        )}
      </div>
      
      <NotificationPanel 
        isOpen={isNotificationPanelOpen}
        onClose={() => setIsNotificationPanelOpen(false)}
      />
      
      <SearchModal 
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
      />
    </header>
  );
}
