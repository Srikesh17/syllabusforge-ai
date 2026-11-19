import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Sparkles,
  Layers,
  ShieldCheck,
  BarChart3,
  User,
  LogOut,
  ChevronLeft,
  ChevronRight,
  GraduationCap
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../ui/Badge';

export const Sidebar = ({ isCollapsed, toggleCollapse }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { name: 'Dashboard', path: '/app/dashboard', icon: LayoutDashboard },
    { name: 'Content Studio', path: '/app/studio', icon: Sparkles },
    { name: 'Question Bank', path: '/app/questions', icon: Layers },
    { name: 'AI Auditor', path: '/app/auditor', icon: ShieldCheck },
    { name: 'Analytics', path: '/app/analytics', icon: BarChart3 },
    { name: 'Profile', path: '/app/profile', icon: User },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <aside
      className={`fixed top-0 left-0 z-30 h-screen bg-slate-950/95 border-r border-slate-800/80 transition-all duration-300 flex flex-col justify-between ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div>
        <div className="flex items-center justify-between h-16 px-4 border-b border-slate-800/80">
          <NavLink to="/app/dashboard" className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white shrink-0 shadow-lg shadow-emerald-950/40">
              <GraduationCap className="w-5 h-5 text-slate-950" />
            </div>
            {!isCollapsed && (
              <div className="flex flex-col">
                <span className="font-bold text-sm tracking-tight text-white flex items-center gap-1.5">
                  SyllabusForge
                  <span className="text-[10px] uppercase font-mono px-1 py-0.2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">
                    AI
                  </span>
                </span>
                <span className="text-[10px] text-slate-400 font-medium">
                  Auditor Studio
                </span>
              </div>
            )}
          </NavLink>
          <button
            onClick={toggleCollapse}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden md:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Demo Indicator Pill */}
        <div className="px-3 pt-3">
          {!isCollapsed ? (
            <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[11px] font-medium text-emerald-300">Phase 1 Demo Mode</span>
              </div>
              <Badge variant="emerald" size="xs">Live</Badge>
            </div>
          ) : (
            <div className="flex justify-center" title="Phase 1 Demo Mode">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse my-1" />
            </div>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="p-3 space-y-1 mt-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/90'
                  } ${isCollapsed ? 'justify-center' : ''}`
                }
                title={isCollapsed ? item.name : undefined}
              >
                <Icon className="w-5 h-5 shrink-0" />
                {!isCollapsed && <span>{item.name}</span>}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* User Card & Logout */}
      <div className="p-3 border-t border-slate-800/80">
        {!isCollapsed ? (
          <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800/80 mb-2">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-emerald-400 shrink-0">
                EV
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-slate-200 truncate">{user?.name || 'Dr. Elena Vance'}</p>
                <p className="text-[10px] text-slate-400 truncate">{user?.role || 'Content Reviewer'}</p>
              </div>
            </div>
          </div>
        ) : null}

        <button
          onClick={handleLogout}
          aria-label="Exit Demo"
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors ${
            isCollapsed ? 'justify-center' : ''
          }`}
          title="Exit Demo"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!isCollapsed && <span>Exit Demo</span>}
        </button>
      </div>
    </aside>
  );
};
