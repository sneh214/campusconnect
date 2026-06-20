import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  Home, BookOpen, Briefcase, MessageSquare, User, LogOut,
  GraduationCap, Bell, Menu, X
} from "lucide-react";
import { useState } from "react";
import NotificationBell from "./NotificationBell";

const navItems = [
  { to: "/feed", icon: Home, label: "Feed" },
  { to: "/resources", icon: BookOpen, label: "Resources" },
  { to: "/placements", icon: Briefcase, label: "Placements" },
  { to: "/chat", icon: MessageSquare, label: "Chat" },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-surface-card border-r border-surface-border flex flex-col transform transition-transform duration-200
        ${mobileOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 lg:static lg:flex`}>
        {/* Logo */}
        <div className="flex items-center justify-between gap-3 px-5 py-5 border-b border-surface-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center">
              <GraduationCap size={20} className="text-white" />
            </div>
            <div>
              <p className="font-semibold text-white text-sm">CampusConnect</p>
              <p className="text-xs text-slate-500">GEC Bhubaneswar</p>
            </div>
          </div>
          <div className="hidden lg:block">
            <NotificationBell />
          </div>
        </div>
         

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                ${isActive ? "bg-brand-600 text-white" : "text-slate-400 hover:bg-surface-hover hover:text-white"}`
              }
              onClick={() => setMobileOpen(false)}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div className="p-3 border-t border-surface-border">
          <button onClick={() => { navigate(`/profile/${user._id}`); setMobileOpen(false); }}
            className="flex items-center gap-3 w-full px-3 py-2 rounded-lg hover:bg-surface-hover transition-colors text-left">
            <div className="w-8 h-8 rounded-full bg-brand-700 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {user.avatar ? <img src={user.avatar} alt="" className="w-full h-full rounded-full object-cover" /> : user.name[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">{user.name}</p>
              <p className="text-xs text-slate-500">{user.branch} · Year {user.year}</p>
            </div>
          </button>
          <button onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2 rounded-lg hover:bg-red-500/10 hover:text-red-400 text-slate-400 transition-colors text-sm mt-1">
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile header */}
        <header className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-surface-border bg-surface-card">
          <button onClick={() => setMobileOpen(true)}><Menu size={20} className="text-slate-400" /></button>
          <span className="text-white font-semibold text-sm">CampusConnect</span>
          <NotificationBell />
        </header>
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
