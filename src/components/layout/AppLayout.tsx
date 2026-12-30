import { useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function AppLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <div className="app-layout">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onNavigate={closeMenu}
      />

      {mobileMenuOpen && (
        <button
          className="sidebar-backdrop"
          aria-label="بستن منو"
          onClick={closeMenu}
        />
      )}

      <div className="app-main">
        <Topbar
          onMenuClick={() => setMobileMenuOpen(true)}
        />

        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}