import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { Menu, Shield, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { useLiveUpdates } from "../../hooks/useLiveUpdates.js";
import { COMMUNITY_NAMES } from "../../lib/constants.js";

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const liveStatus = useLiveUpdates();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const navLinkClass = ({ isActive }) =>
    `px-3.5 py-2 rounded-[10px] text-sm font-medium transition-colors ${
      isActive
        ? "bg-hive-bg text-hive-text"
        : "text-hive-text hover:bg-hive-bg/50"
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-hive-bg text-hive-text">
      <header className="bg-hive-surface border-b border-hive-border sticky top-0 z-30">
        <div className="max-w-[1100px] mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <Link
              to="/board"
              className="text-[26px] font-semibold tracking-tight text-hive-text flex items-center gap-1.5"
            >
              <span aria-hidden="true">☕</span>
              <span>HelpHive</span>
            </Link>

            <nav className="hidden md:flex items-center gap-3" aria-label="Primary">
              <NavLink to="/board" className={navLinkClass}>
                Board
              </NavLink>
              <NavLink to="/activity" className={navLinkClass}>
                My Activity
              </NavLink>
              {user?.role === "ADMIN" && (
                <NavLink to="/admin" className={navLinkClass}>
                  <span className="inline-flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                    Admin
                  </span>
                </NavLink>
              )}
            </nav>
          </div>

          <div className="hidden md:flex items-center gap-3">
            {liveStatus === "reconnecting" && (
              <span className="text-xs text-amber-900 bg-[#fff3c4] border border-[#e9c98f] px-2.5 py-1 rounded-full">
                Reconnecting...
              </span>
            )}
            <span className="text-sm text-hive-muted">
              {COMMUNITY_NAMES[user?.communityId] || user?.communityId}
            </span>
            <Link
              to={`/profile/${user?.id}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-hive-input-border bg-white text-sm font-medium text-hive-text hover:-translate-y-0.5 hover:-rotate-1 transition-transform"
            >
              <span aria-hidden="true">👤</span>
              <span className="max-w-[140px] truncate">{user?.name}</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Log out"
              title="Log out"
              className="px-3.5 py-2 rounded-xl border border-hive-input-border bg-white text-sm font-medium text-hive-text hover:text-hive-danger hover:-translate-y-0.5 hover:-rotate-1 transition-transform"
            >
              ↪
            </button>
          </div>

          <div className="flex md:hidden items-center gap-2">
            <Link
              to="/errands/new"
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-hive-primary text-white text-xs font-medium"
            >
              + Post
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="p-2 rounded-xl border border-hive-input-border bg-white text-hive-text"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav className="md:hidden border-t border-hive-border bg-hive-surface px-6 py-3 space-y-1">
            <NavLink
              to="/board"
              onClick={() => setMobileOpen(false)}
              className="block px-3.5 py-2 rounded-[10px] text-sm font-medium text-hive-text hover:bg-hive-bg"
            >
              Board
            </NavLink>
            <NavLink
              to="/activity"
              onClick={() => setMobileOpen(false)}
              className="block px-3.5 py-2 rounded-[10px] text-sm font-medium text-hive-text hover:bg-hive-bg"
            >
              My Activity
            </NavLink>
            <NavLink
              to={`/profile/${user?.id}`}
              onClick={() => setMobileOpen(false)}
              className="block px-3.5 py-2 rounded-[10px] text-sm font-medium text-hive-text hover:bg-hive-bg"
            >
              👤 {user?.name}
            </NavLink>
            {user?.role === "ADMIN" && (
              <NavLink
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="block px-3.5 py-2 rounded-[10px] text-sm font-medium text-hive-text hover:bg-hive-bg"
              >
                Admin Moderation
              </NavLink>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="w-full text-left px-3.5 py-2 rounded-[10px] text-sm font-medium text-hive-danger hover:bg-red-50"
            >
              ↪ Sign out
            </button>
          </nav>
        )}
      </header>

      <main className="flex-1 max-w-[1100px] w-full mx-auto px-6 py-6">
        <Outlet />
      </main>
    </div>
  );
}
