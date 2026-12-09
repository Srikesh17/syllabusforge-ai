import React from 'react';
import { useLocation, NavLink } from 'react-router-dom';
import { Menu, ExternalLink } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { NotificationMenu } from '../notifications/NotificationMenu';

export const Topbar = ({ onToggleMobile }) => {
  const location = useLocation();
  const { user } = useAuth();

  const getPageTitle = () => {
    if (location.pathname.startsWith('/app/studio')) {
      return 'Content Studio';
    }
    if (location.pathname.startsWith('/app/generations')) {
      return 'Generation History';
    }
    if (location.pathname.startsWith('/app/reviews')) {
      return 'Human Review';
    }
    if (location.pathname.startsWith('/app/assessments')) {
      return 'Assessments';
    }
    if (location.pathname.startsWith('/app/assessment-versions')) {
      return 'Assessment Preview';
    }
    switch (location.pathname) {
      case '/app/dashboard':
        return 'Educator Dashboard';
      case '/app/documents':
        return 'Document Library';
      case '/app/questions':
        return 'Question Bank';
      case '/app/auditor':
        return 'AI Quality Auditor';
      case '/app/exports':
        return 'Export History';
      case '/app/analytics':
        return 'Product Analytics';
      case '/app/evaluation':
        return 'AI Evaluation';
      case '/app/automations':
        return 'Workflow Automations';
      case '/app/reports':
        return 'Weekly Reports';
      case '/app/profile':
        return 'Educator Profile';
      default:
        return 'Workspace';
    }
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
    <header className="sticky top-0 z-20 h-16 bg-white/90 backdrop-blur-md border-b border-stone-200 px-4 sm:px-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobile}
          aria-label="Open mobile navigation menu"
          className="md:hidden p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-stone-100 focus:outline-none"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h1 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            {getPageTitle()}
          </h1>
          <p className="text-xs text-slate-500 hidden sm:block">
            SyllabusForge AI Educational Platform
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <NotificationMenu />
        <NavLink
          to="/"
          className="text-xs text-slate-600 hover:text-indigo-600 flex items-center gap-1 px-2 py-1 rounded hover:bg-stone-100 transition-colors"
          title="Return to Public Overview"
        >
          <span className="hidden sm:inline">Overview</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </NavLink>

        <NavLink
          to="/app/profile"
          className="flex items-center gap-2 p-1 pl-2 pr-3 rounded-full bg-stone-100 border border-stone-200 hover:border-indigo-300 transition-colors"
        >
          <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center">
            {initials}
          </div>
          <span className="text-xs font-medium text-slate-800 hidden lg:inline">
            {user?.fullName || 'Educator'}
          </span>
        </NavLink>
      </div>
    </header>
  );
};
