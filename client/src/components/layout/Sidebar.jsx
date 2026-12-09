import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Sparkles,
  FileText,
  Layers,
  History,
  ShieldCheck,
  UserCheck,
  FolderKanban,
  FileDown,
  BarChart3,
  Workflow,
  FileBarChart2,
  FlaskConical,
  User,
  LogOut,
  ChevronLeft,
  ChevronRight,
  BookOpenCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar = ({ isCollapsed, toggleCollapse }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { name: 'Dashboard', path: '/app/dashboard', icon: LayoutDashboard },
    { name: 'Content Studio', path: '/app/studio', icon: Sparkles },
    { name: 'Documents', path: '/app/documents', icon: FileText },
    { name: 'Question Bank', path: '/app/questions', icon: Layers },
    { name: 'Generation History', path: '/app/generations', icon: History },
    { name: 'AI Auditor', path: '/app/auditor', icon: ShieldCheck },
    { name: 'Human Review', path: '/app/reviews', icon: UserCheck },
    { name: 'Assessments', path: '/app/assessments', icon: FolderKanban },
    { name: 'Export History', path: '/app/exports', icon: FileDown },
    { name: 'Analytics', path: '/app/analytics', icon: BarChart3 },
    { name: 'Automations', path: '/app/automations', icon: Workflow },
    { name: 'Reports', path: '/app/reports', icon: FileBarChart2 },
    ...(user?.role === 'admin' ? [{ name: 'AI Evaluation', path: '/app/evaluation', icon: FlaskConical }] : []),
    { name: 'Profile', path: '/app/profile', icon: User }
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initials = user?.fullName
    ? user.fullName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'U';

  return (
    <aside
      className={`fixed top-0 left-0 z-30 h-screen bg-white border-r border-stone-200 transition-all duration-300 flex flex-col justify-between ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className="flex flex-col min-h-0 flex-1">
        <div className="flex items-center justify-between h-16 px-4 border-b border-stone-200 shrink-0">
          <NavLink to="/app/dashboard" className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shrink-0 shadow-sm">
              <BookOpenCheck className="w-5 h-5" />
            </div>
            {!isCollapsed && (
              <div className="flex flex-col">
                <span className="font-bold text-sm tracking-tight text-slate-900 flex items-center gap-1.5">
                  SyllabusForge
                  <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded">
                    AI
                  </span>
                </span>
                <span className="text-[10px] text-slate-500 font-medium">
                  Academic Studio
                </span>
              </div>
            )}
          </NavLink>
          <button
            onClick={toggleCollapse}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden md:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-stone-100 transition-colors"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <nav className="p-3 space-y-1 mt-2 overflow-y-auto flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 border border-indigo-200 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-stone-100'
                  } ${isCollapsed ? 'justify-center' : ''}`
                }
                title={isCollapsed ? item.name : undefined}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!isCollapsed && <span>{item.name}</span>}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="p-3 border-t border-stone-200 space-y-2 shrink-0 bg-stone-50/70">
        {!isCollapsed && (
          <div className="flex items-center gap-2.5 px-2 py-1.5">
            <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-900 truncate">{user?.fullName || 'Educator'}</div>
              <div className="text-[11px] text-slate-500 truncate">{user?.email || ''}</div>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:text-rose-700 hover:bg-rose-50 transition-colors ${
            isCollapsed ? 'justify-center' : ''
          }`}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!isCollapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
};
