import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { LogOut, Menu, Plus, Shield, User, X } from "lucide-react";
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
    `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? "bg-hive-primary/10 text-hive-primary"
        : "text-hive-muted hover:text-hive-text hover:bg-hive-bg"
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-hive-bg text-hive-text">
      <header className="bg-hive-surface border-b border-hive-border sticky top-0 z-30">
        <div className="max-w-[1200px] mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link to="/board" className="flex items-center gap-2 font-bold text-lg text-hive-text">
              <span className="w-7 h-7 rounded-lg bg-hive-primary text-white flex items-center justify-center text-sm font-bold">
                H
              </span>
              <span>HelpHive</span>
            </Link>

            <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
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
              <span className="text-xs text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">
                Reconnecting...
              </span>
            )}
            <span className="text-xs text-hive-muted border-r border-hive-border pr-3">
              {COMMUNITY_NAMES[user?.communityId] || user?.communityId}
            </span>
            <Link
              to="/errands/new"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-hive-primary hover:bg-hive-primary-hover text-white text-sm font-semibold"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Post help
            </Link>
            <Link
              to={`/profile/${user?.id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-hive-border text-sm font-medium text-hive-text hover:bg-hive-bg"
            >
              <User className="w-4 h-4 text-hive-primary" aria-hidden="true" />
              <span className="max-w-[120px] truncate">{user?.name}</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              className="p-2 rounded-lg text-hive-muted hover:text-hive-danger hover:bg-red-50"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          <div className="flex md:hidden items-center gap-2">
            <Link
              to="/errands/new"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-hive-primary text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Post
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="p-2 rounded-lg border border-hive-border text-hive-text"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav className="md:hidden border-t border-hive-border bg-hive-surface px-4 py-3 space-y-1">
            <NavLink
              to="/board"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-hive-text hover:bg-hive-bg"
            >
              Board
            </NavLink>
            <NavLink
              to="/activity"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-hive-text hover:bg-hive-bg"
            >
              My Activity
            </NavLink>
            <NavLink
              to={`/profile/${user?.id}`}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-hive-text hover:bg-hive-bg"
            >
              My Profile ({user?.name})
            </NavLink>
            {user?.role === "ADMIN" && (
              <NavLink
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-hive-text hover:bg-hive-bg"
              >
                Admin Moderation
              </NavLink>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-hive-danger hover:bg-red-50"
            >
              Sign out
            </button>
          </nav>
        )}
      </header>

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
