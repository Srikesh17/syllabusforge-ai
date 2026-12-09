import React from 'react';
import { NavLink } from 'react-router-dom';
import { AlertCircle, Home, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';
export const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-[#f8f7f4] text-slate-900 flex flex-col items-center justify-center p-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mb-6">
        <AlertCircle className="w-8 h-8" />
      </div>
      <h1 className="text-4xl font-extrabold text-slate-900 mb-2">404 — Page Not Found</h1>
      <p className="text-slate-500 text-sm max-w-md mb-8">
        The assessment or workspace route you requested does not exist or has been relocated.
      </p>
      <div className="flex items-center gap-4">
        <NavLink to="/">
          <Button variant="secondary" size="md" leftIcon={ArrowLeft}>
            Home
          </Button>
        </NavLink>
        <NavLink to="/app/dashboard">
          <Button variant="primary" size="md" leftIcon={Home}>
            SME Dashboard
          </Button>
        </NavLink>
      </div>
    </div>
  );
};