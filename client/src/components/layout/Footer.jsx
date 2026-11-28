import React from 'react';
import { NavLink } from 'react-router-dom';
import { GraduationCap, Github, Linkedin } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-950 border-t border-slate-900 text-slate-400 text-xs py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center text-slate-950 font-bold">
              <GraduationCap className="w-4 h-4" />
            </div>
            <span className="font-bold text-slate-100 text-sm">SyllabusForge AI</span>
          </div>
          <p className="text-slate-400 text-xs leading-relaxed">
            AI-powered assessment generator and quality auditor for technical educators.
          </p>
        </div>

        <div>
          <h4 className="font-semibold text-slate-200 mb-3 text-xs tracking-wider uppercase">Product</h4>
          <ul className="space-y-2">
            <li><NavLink to="/app/studio" className="hover:text-emerald-400 transition-colors">Content Studio</NavLink></li>
            <li><NavLink to="/app/documents" className="hover:text-emerald-400 transition-colors">Document Library</NavLink></li>
            <li><NavLink to="/app/dashboard" className="hover:text-emerald-400 transition-colors">Dashboard</NavLink></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-slate-200 mb-3 text-xs tracking-wider uppercase">Platform</h4>
          <ul className="space-y-2">
            <li><span className="hover:text-slate-300">Document Management</span></li>
            <li><span className="hover:text-slate-300">Curriculum Grounding</span></li>
            <li><span className="hover:text-slate-300">Quality Diagnostics</span></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-slate-200 mb-3 text-xs tracking-wider uppercase">Connect</h4>
          <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
            Built for engineering and technical education institutions.
          </p>
          <div className="flex gap-3 text-slate-400">
            <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-white" aria-label="GitHub Repository">
              <Github className="w-4 h-4" />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="hover:text-white" aria-label="LinkedIn">
              <Linkedin className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
        <div>
          &copy; {new Date().getFullYear()} SyllabusForge AI. Built for educational engineering.
        </div>
        <div className="flex items-center gap-1 text-slate-400">
          Curriculum assessment management
        </div>
      </div>
    </footer>
  );
};
