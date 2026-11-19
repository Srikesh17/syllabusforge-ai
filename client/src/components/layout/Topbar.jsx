import React from 'react';
import { useLocation, NavLink } from 'react-router-dom';
import { Menu, ShieldAlert, Sparkles, ExternalLink } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { useAuth } from '../../context/AuthContext';

export const Topbar = ({ onToggleMobile, isSidebarCollapsed }) => {
  const location = useLocation();
  const { user } = useAuth();

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/app/dashboard':
        return 'SME Review Dashboard';
      case '/app/studio':
        return 'Content Studio';
      case '/app/questions':
        return 'Question Bank';
      case '/app/auditor':
        return 'AI Quality Auditor';
      case '/app/analytics':
        return 'Curriculum Analytics';
      case '/app/profile':
        return 'SME Profile & Settings';
      default:
        return 'Workspace';
    }
  };

  return (
    <header className="sticky top-0 z-20 h-16 bg-[#070a13]/85 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobile}
          aria-label="Open mobile navigation menu"
          className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-none"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h1 className="text-base sm:text-lg font-bold text-slate-100 flex items-center gap-2">
            {getPageTitle()}
          </h1>
          <p className="text-xs text-slate-400 hidden sm:block">
            SyllabusForge AI Assessment Engineering
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Transparent Demo Indicator */}
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs">
          <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="text-slate-300 hidden md:inline font-medium">Sample Data — Demo Mode</span>
          <Badge variant="amber" size="xs">Phase 1</Badge>
        </div>

        {/* Public Landing Link */}
        <NavLink
          to="/"
          className="text-xs text-slate-400 hover:text-emerald-400 flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-900 transition-colors"
          title="Return to Public Landing Page"
        >
          <span className="hidden sm:inline">Landing</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </NavLink>

        {/* Profile Pill */}
        <NavLink
          to="/app/profile"
          className="flex items-center gap-2 p-1 pl-2 pr-3 rounded-full bg-slate-900 border border-slate-800 hover:border-slate-700 transition-colors"
        >
          <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold flex items-center justify-center">
            {user?.name?.charAt(0) || 'E'}
          </div>
          <span className="text-xs font-medium text-slate-200 hidden lg:inline">
            {user?.name || 'Dr. Elena Vance'}
          </span>
        </NavLink>
      </div>
    </header>
  );
};
