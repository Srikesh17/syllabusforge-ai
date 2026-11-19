import React from 'react';
import { NavLink } from 'react-router-dom';
import { GraduationCap, Github, Twitter, Linkedin, Heart } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-950 border-t border-slate-900 text-slate-400 text-xs py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        {/* Brand */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center text-slate-950 font-bold">
              <GraduationCap className="w-4 h-4" />
            </div>
            <span className="font-bold text-slate-100 text-sm">SyllabusForge AI</span>
          </div>
          <p className="text-slate-400 text-xs leading-relaxed">
            Autonomous multi-agent technical assessment generator and multi-dimensional quality auditor.
          </p>
          <div className="text-[11px] text-emerald-400 font-mono">
            Phase 1 Frontend Prototype
          </div>
        </div>

        {/* Product Navigation */}
        <div>
          <h4 className="font-semibold text-slate-200 mb-3 text-xs tracking-wider uppercase">Product</h4>
          <ul className="space-y-2">
            <li><NavLink to="/app/studio" className="hover:text-emerald-400 transition-colors">Content Studio</NavLink></li>
            <li><NavLink to="/app/questions" className="hover:text-emerald-400 transition-colors">Question Bank</NavLink></li>
            <li><NavLink to="/app/auditor" className="hover:text-emerald-400 transition-colors">AI Quality Auditor</NavLink></li>
            <li><NavLink to="/app/analytics" className="hover:text-emerald-400 transition-colors">Analytics Engine</NavLink></li>
          </ul>
        </div>

        {/* Development Docs */}
        <div>
          <h4 className="font-semibold text-slate-200 mb-3 text-xs tracking-wider uppercase">Architecture</h4>
          <ul className="space-y-2">
            <li><span className="hover:text-slate-300">Phase 1: React & Vite Frontend</span></li>
            <li><span className="hover:text-slate-300">Phase 2: Express & PostgreSQL API</span></li>
            <li><span className="hover:text-slate-300">Phase 3: Gemini 1.5 Structured Output</span></li>
            <li><span className="hover:text-slate-300">Phase 4: Generator–Critic Agent Loop</span></li>
          </ul>
        </div>

        {/* Compliance Notice */}
        <div>
          <h4 className="font-semibold text-slate-200 mb-3 text-xs tracking-wider uppercase">Transparency</h4>
          <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
            This deployment is Phase 1 of 7. All question datasets and audit scoring displays are realistic mock demonstrations. Live LLM execution is scheduled for Phase 3.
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
          &copy; {new Date().getFullYear()} SyllabusForge AI. Built with precision for educational engineering.
        </div>
        <div className="flex items-center gap-1 text-slate-400">
          Crafted for high-fidelity SME assessment review workflows
        </div>
      </div>
    </footer>
  );
};
