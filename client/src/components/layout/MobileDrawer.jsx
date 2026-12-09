import React, { useEffect } from 'react';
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
  X,
  BookOpenCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const MobileDrawer = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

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
    onClose();
    navigate('/login');
  };

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 left-0 w-72 bg-white border-r border-stone-200 p-5 flex flex-col justify-between z-10 overflow-y-auto">
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-stone-200">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold">
                <BookOpenCheck className="w-4 h-4" />
              </div>
              <span className="font-bold text-slate-900">SyllabusForge AI</span>
            </div>
            <button
              onClick={onClose}
              aria-label="Close menu"
              className="p-1 rounded text-slate-500 hover:text-slate-900"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="mt-5 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-stone-100'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-stone-200 mt-4">
          <div className="p-3 bg-stone-50 rounded-lg mb-3 border border-stone-200">
            <div className="text-xs font-semibold text-slate-900">{user?.fullName || 'Educator'}</div>
            <div className="text-[11px] text-slate-500 truncate">{user?.email || ''}</div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-rose-700 hover:bg-rose-50"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
};
