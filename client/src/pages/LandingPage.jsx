import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  BookOpenCheck,
  Sparkles,
  ShieldCheck,
  UserCheck,
  FileDown,
  BarChart3,
  ArrowRight,
  CheckCircle2,
  Layers
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

export const LandingPage = () => {
  const { isAuthenticated } = useAuth();
  const workflowSteps = [
    { step: '01', title: 'Author Source Notes', desc: 'Organize lecture notes, code snippets, and learning objectives into versioned documents.' },
    { step: '02', title: 'Generate Questions', desc: 'Produce MCQs and debugging tasks mapped to difficulty and Bloom’s Taxonomy.' },
    { step: '03', title: 'Critic Quality Audit', desc: 'Independent rubric evaluation flags unsupported claims, weak distractors, and ambiguities.' },
    { step: '04', title: 'Human-in-the-Loop Review', desc: 'Educators edit, resolve audit findings, and approve exact question revisions.' },
    { step: '05', title: 'Publish & Export', desc: 'Freeze immutable assessment versions and export Student Papers or Educator Answer Keys.' }
  ];

  const pillars = [
    {
      icon: Sparkles,
      accent: 'bg-indigo-50 text-indigo-600 border-indigo-200',
      title: 'Source-Grounded Generation',
      desc: 'Every generated MCQ and debugging challenge is anchored to an immutable source snapshot with verbatim evidence quotes.'
    },
    {
      icon: ShieldCheck,
      accent: 'bg-amber-50 text-amber-700 border-amber-200',
      title: 'Independent Critic Auditing',
      desc: 'A separate Critic pass scores factual consistency, answer accuracy, distractor quality, and cognitive alignment across 8 dimensions.'
    },
    {
      icon: UserCheck,
      accent: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      title: 'Educator Approval Gate',
      desc: 'Unresolved critical issues block publication. Educators retain final editorial authority with full revision and decision history.'
    }
  ];

  return (
    <div className="min-h-screen bg-[#f8f7f4] text-slate-900">
      <header className="sticky top-0 z-30 bg-[#f8f7f4]/90 backdrop-blur-md border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
              <BookOpenCheck className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-base tracking-tight text-slate-900">
                SyllabusForge AI
              </span>
              <span className="text-[11px] text-slate-500 font-medium hidden sm:block">
                Assessment Studio & Quality Auditor
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#architecture" className="hover:text-indigo-600 transition-colors">Architecture</a>
            <a href="#workflow" className="hover:text-indigo-600 transition-colors">Workflow</a>
            <a href="#exports" className="hover:text-indigo-600 transition-colors">Publishing & Exports</a>
          </nav>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <NavLink to="/app/dashboard">
                <Button variant="primary" size="sm" rightIcon={ArrowRight}>Go to Dashboard</Button>
              </NavLink>
            ) : (
              <>
                <NavLink to="/login">
                  <Button variant="ghost" size="sm">Log In</Button>
                </NavLink>
                <NavLink to="/signup">
                  <Button variant="primary" size="sm" rightIcon={ArrowRight}>Get Started</Button>
                </NavLink>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold">
                <span>Generator–Critic Assessment Engineering</span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
                Create Better Assessments. With AI and Human Expertise.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Transform educational source material into structured assessments using source-grounded AI generation, independent quality auditing, and educator-controlled approval.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {isAuthenticated ? (
                  <NavLink to="/app/dashboard">
                    <Button variant="primary" size="lg" rightIcon={ArrowRight}>
                      Go to Dashboard
                    </Button>
                  </NavLink>
                ) : (
                  <>
                    <NavLink to="/signup">
                      <Button variant="primary" size="lg" rightIcon={ArrowRight}>
                        Create Educator Account
                      </Button>
                    </NavLink>
                    <NavLink to="/login">
                      <Button variant="outline" size="lg">
                        Sign In
                      </Button>
                    </NavLink>
                  </>
                )}
              </div>

              <div className="pt-4 grid grid-cols-2 sm:grid-cols-3 gap-4 border-t border-stone-200 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Verbatim Source Grounding</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Immutable Revisions</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>PDF, CSV & JSON Exports</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl bg-white border border-stone-200 shadow-xl shadow-stone-200/60 overflow-hidden">
                <div className="px-5 py-3.5 bg-stone-50 border-b border-stone-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-indigo-600" />
                    <span className="text-xs font-semibold text-slate-700">
                      Assessment Quality Pipeline
                    </span>
                  </div>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                    Human Gate Active
                  </span>
                </div>

                <div className="p-6 space-y-4">
                  <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800">1. Source Snapshot</span>
                      <span className="font-mono text-slate-500">Bloom: Analyze</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Default arguments in Python functions are evaluated once when defined. Using mutable objects creates shared state across calls.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-200 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-indigo-900">2. Critic Quality Audit</span>
                      <span className="font-mono font-bold text-indigo-700">Score: 94 / 100</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[11px]">
                      <div className="bg-white px-2.5 py-1.5 rounded border border-indigo-100 text-slate-700">
                        Factual: <strong className="text-indigo-700">Pass</strong>
                      </div>
                      <div className="bg-white px-2.5 py-1.5 rounded border border-indigo-100 text-slate-700">
                        Grounding: <strong className="text-indigo-700">Exact</strong>
                      </div>
                      <div className="bg-white px-2.5 py-1.5 rounded border border-indigo-100 text-slate-700">
                        Critical: <strong className="text-emerald-700">0</strong>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold text-amber-900">3. Educator Approval & Export</div>
                      <div className="text-[11px] text-amber-800 mt-0.5">
                        Student Paper strips answer keys • Educator Key includes explanations
                      </div>
                    </div>
                    <FileDown className="w-5 h-5 text-amber-700 shrink-0" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="architecture" className="bg-white border-y border-stone-200 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                Built for Rigorous Educational Content Operations
              </h2>
              <p className="text-sm text-slate-600 mt-2">
                Three tightly coupled layers ensure AI generation remains auditable, editable, and accountable to educators.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {pillars.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="p-6 rounded-2xl bg-[#f8f7f4] border border-stone-200 space-y-3">
                    <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${item.accent}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="workflow" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              End-to-End Assessment Workflow
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              From syllabus notes to immutable published exams with full revision history.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {workflowSteps.map((s) => (
              <div key={s.step} className="p-5 rounded-xl bg-white border border-stone-200 shadow-sm space-y-2">
                <div className="text-xs font-mono font-bold text-indigo-600">{s.step}</div>
                <h3 className="text-sm font-bold text-slate-900">{s.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="exports" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="p-8 sm:p-10 rounded-2xl bg-indigo-950 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-300">
                <BarChart3 className="w-4 h-4" />
                <span>Analytics, Evaluation & n8n Automation Ready</span>
              </div>
              <h2 className="text-2xl font-bold">
                Start authoring and auditing technical assessments today.
              </h2>
              <p className="text-sm text-indigo-200">
                Create an educator workspace to manage documents, run Generator–Critic audits, review revisions, and export published assessments.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              {isAuthenticated ? (
                <NavLink to="/app/dashboard">
                  <Button variant="accent" size="lg" rightIcon={ArrowRight}>
                    Go to Dashboard
                  </Button>
                </NavLink>
              ) : (
                <>
                  <NavLink to="/signup">
                    <Button variant="accent" size="lg" rightIcon={ArrowRight}>
                      Get Started
                    </Button>
                  </NavLink>
                  <NavLink to="/login">
                    <Button variant="outline" size="lg" className="!bg-indigo-900/60 !text-white !border-indigo-700 hover:!bg-indigo-900">
                      Log In
                    </Button>
                  </NavLink>
                </>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-stone-200 bg-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2 font-semibold text-slate-700">
            <BookOpenCheck className="w-4 h-4 text-indigo-600" />
            <span>SyllabusForge AI</span>
          </div>
          <div>AI-Assisted Assessment Generation, Quality Auditing & Human Review Platform</div>
        </div>
      </footer>
    </div>
  );
};
