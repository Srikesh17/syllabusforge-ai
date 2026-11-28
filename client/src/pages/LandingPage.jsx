import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Layers,
  ArrowRight,
  TrendingUp,
  Cpu,
  GraduationCap,
  Sliders,
  Check
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Footer } from '../components/layout/Footer';

export const LandingPage = () => {
  return (
    <div className="min-h-screen bg-[#070a13] text-slate-100 flex flex-col selection:bg-emerald-500 selection:text-white">
      <header className="sticky top-0 z-40 bg-[#070a13]/85 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-8 h-16 flex items-center justify-between">
        <NavLink to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-emerald-950/40">
            <GraduationCap className="w-5 h-5 text-slate-950" />
          </div>
          <span className="font-bold text-base tracking-tight text-white flex items-center gap-1.5">
            SyllabusForge
            <span className="text-[10px] uppercase font-mono px-1 py-0.2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">
              AI
            </span>
          </span>
        </NavLink>

        <nav className="hidden md:flex items-center gap-6 text-sm text-slate-400 font-medium">
          <a href="#features" className="hover:text-emerald-400 transition-colors">Features</a>
          <a href="#how-it-works" className="hover:text-emerald-400 transition-colors">How It Works</a>
          <a href="#benefits" className="hover:text-emerald-400 transition-colors">Benefits</a>
        </nav>

        <div className="flex items-center gap-3">
          <NavLink to="/login">
            <Button variant="ghost" size="sm">
              Log In
            </Button>
          </NavLink>
          <NavLink to="/signup">
            <Button variant="primary" size="sm" rightIcon={ArrowRight}>
              Get Started
            </Button>
          </NavLink>
        </div>
      </header>

      <section className="relative pt-20 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full text-center overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-gradient-to-tr from-emerald-500/10 to-teal-500/10 blur-[120px] rounded-full pointer-events-none -z-10" />

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs text-slate-300 mb-8">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span className="font-semibold text-emerald-400">Educational Assessment Engineering</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-[1.15] mb-6">
          Create Better Assessments with{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-200">
            AI-Powered Generation
          </span>{' '}
          & Auditing.
        </h1>

        <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed mb-10">
          Transform technical learning content into structured assessments, validate quality with AI auditing, and streamline expert review workflows.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto mb-16">
          <NavLink to="/signup" className="w-full sm:w-auto">
            <Button variant="primary" size="lg" className="w-full" rightIcon={ArrowRight}>
              Get Started Free
            </Button>
          </NavLink>
          <NavLink to="/login" className="w-full sm:w-auto">
            <Button variant="outline" size="lg" className="w-full">
              Sign In to Account
            </Button>
          </NavLink>
        </div>

        <div className="relative max-w-5xl mx-auto rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:p-6 shadow-2xl backdrop-blur-md">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-rose-500/80" />
              <div className="w-3 h-3 rounded-full bg-amber-500/80" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
              <span className="ml-2 font-mono text-slate-400">syllabusforge://studio/assessment-flow</span>
            </div>
            <Badge variant="emerald" size="xs">Structured Evaluation</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-4 text-left">
            <div className="md:col-span-5 bg-slate-950/90 border border-slate-800 rounded-xl p-4 font-mono text-xs">
              <div className="flex items-center justify-between text-slate-400 pb-2 border-b border-slate-800 mb-3">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <FileText className="w-3.5 h-3.5 text-teal-400" /> Source Lecture Notes
                </span>
                <span className="text-[10px] text-emerald-400">Python 3 Scope</span>
              </div>
              <p className="text-slate-400 leading-relaxed text-[11px]">
                Default arguments in Python functions are evaluated once when defined. Using mutable objects creates shared state between successive calls.
              </p>
              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                <span>Bloom: Analyze</span>
                <span className="text-emerald-400 font-semibold">10 Questions Target</span>
              </div>
            </div>

            <div className="md:col-span-2 flex flex-col items-center justify-center py-4">
              <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-2">
                <Cpu className="w-4 h-4" />
              </div>
              <span className="text-[11px] text-emerald-300 font-medium text-center">Critic Engine</span>
              <span className="text-[10px] text-slate-400 text-center">Quality Verification</span>
            </div>

            <div className="md:col-span-5 bg-slate-950/90 border border-slate-800 rounded-xl p-4 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-2">
                <span className="font-semibold text-slate-200">Structured Assessment Card</span>
                <Badge variant="emerald" size="xs">Score: 94/100</Badge>
              </div>
              <p className="text-slate-300 text-xs font-medium mb-2">
                What is the output of calling <code className="text-teal-300 font-mono">append_item(1)</code> then <code className="text-teal-300 font-mono">append_item(2)</code>?
              </p>
              <div className="space-y-1 text-[11px]">
                <div className="p-1.5 rounded bg-slate-900 border border-slate-800 text-slate-400">A. [1] and [2]</div>
                <div className="p-1.5 rounded bg-emerald-500/10 border border-emerald-500/40 text-emerald-300 font-semibold flex items-center justify-between">
                  <span>B. [1] and [1, 2]</span>
                  <Check className="w-3.5 h-3.5" />
                </div>
                <div className="p-1.5 rounded bg-slate-900 border border-slate-800 text-slate-400">C. [1, 2] and [1, 2]</div>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-800 flex justify-between items-center text-[10px] text-slate-400">
                <span>Distractor Quality: 92%</span>
                <span className="text-emerald-400 font-medium">Ready for Review</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-20 bg-slate-950/60 border-y border-slate-900 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs uppercase font-mono tracking-widest text-emerald-400 mb-2">
              Core Architecture
            </h2>
            <h3 className="text-3xl font-bold text-white tracking-tight">
              Three Pillars of Assessment Rigor
            </h3>
            <p className="text-slate-400 text-sm mt-3">
              Engineered specifically to solve hallucination, distractor ambiguity, and curriculum misalignment in technical education.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-7 hover:border-slate-700 transition-all">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-6 border border-emerald-500/20">
                <Sparkles className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-slate-100 mb-2">Question Generator</h4>
              <p className="text-sm text-slate-400 leading-relaxed mb-4">
                Converts unstructured lecture transcripts, course repositories, and syllabus modules into structured technical assessments.
              </p>
              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  Bloom Taxonomy cognitive alignment
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  Code block evaluation
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  Context citations
                </li>
              </ul>
            </div>

            <div className="bg-slate-900/70 border border-emerald-500/30 rounded-2xl p-7 shadow-lg shadow-emerald-950/30 hover:border-emerald-500/50 transition-all relative">
              <div className="w-12 h-12 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center mb-6 border border-teal-500/20">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-slate-100 mb-2">Quality Auditor</h4>
              <p className="text-sm text-slate-400 leading-relaxed mb-4">
                A multi-dimensional critic engine auditing questions across consistency, grounding, and distractor plausibility.
              </p>
              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                  Answer Consistency verification
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                  Distractor plausibility check
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                  Source grounding verification
                </li>
              </ul>
            </div>

            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-7 hover:border-slate-700 transition-all">
              <div className="w-12 h-12 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center mb-6 border border-sky-500/20">
                <Layers className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-slate-100 mb-2">Educator Review Workflow</h4>
              <p className="text-sm text-slate-400 leading-relaxed mb-4">
                Keeps Subject Matter Experts firmly in control with rapid triage tooling, inline explanation updates, and approvals.
              </p>
              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                  Direct editorial control
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                  Centralized document repository
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                  Standardized schema management
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-xs uppercase font-mono tracking-widest text-emerald-400 mb-2">
            Execution Lifecycle
          </h2>
          <h3 className="text-3xl font-bold text-white tracking-tight">
            How SyllabusForge Operates
          </h3>
          <p className="text-slate-400 text-sm mt-3">
            From raw curriculum notes to verified assessment pools in 5 structured steps.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            {
              step: '01',
              title: 'Upload Notes',
              desc: 'Store lecture transcripts, textbook chapters, or syllabus documents.',
              icon: FileText
            },
            {
              step: '02',
              title: 'Configure Scope',
              desc: 'Select cognitive level, topic focus, and question parameters.',
              icon: Sparkles
            },
            {
              step: '03',
              title: 'Audit Quality',
              desc: 'Critic evaluates consistency, distractors, and grounding.',
              icon: ShieldCheck
            },
            {
              step: '04',
              title: 'Human Review',
              desc: 'Educator reviews findings and validates question integrity.',
              icon: Sliders
            },
            {
              step: '05',
              title: 'Export',
              desc: 'Package verified items for institutional systems.',
              icon: CheckCircle2
            }
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="relative p-5 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-2xl font-black font-mono text-slate-700">{item.step}</span>
                    <Icon className="w-5 h-5 text-emerald-400" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-100 mb-2">{item.title}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section id="benefits" className="py-20 bg-slate-950/60 border-t border-slate-900 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 font-semibold mb-4">
              <TrendingUp className="w-3.5 h-3.5" /> High-Trust Educational Throughput
            </div>
            <h3 className="text-3xl font-extrabold text-white tracking-tight mb-4">
              Designed for Curriculum Teams Demanding Zero Defect Rates
            </h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              SyllabusForge AI provides structured quality controls allowing educational institutions to scale question banks with confidence.
            </p>

            <div className="grid grid-cols-2 gap-6 pt-4 border-t border-slate-800">
              <div>
                <p className="text-3xl font-black text-emerald-400 font-mono">65%</p>
                <p className="text-xs font-semibold text-slate-200 mt-1">Review Time Reduction</p>
                <p className="text-[11px] text-slate-400 mt-0.5">SMEs focus on flagged issues rather than manual proofreading.</p>
              </div>
              <div>
                <p className="text-3xl font-black text-teal-400 font-mono">&gt;98%</p>
                <p className="text-xs font-semibold text-slate-200 mt-1">Distractor Plausibility</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Automated criticism eliminates trivial throwaway multiple-choice options.</p>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h4 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              SyllabusForge Quality Auditor Dimensions
            </h4>
            
            <div className="space-y-3">
              {[
                { name: 'Answer Consistency', score: 98, desc: 'Verified code AST output and unambiguous keys' },
                { name: 'Source Grounding', score: 95, desc: 'Strict verification against submitted syllabus notes' },
                { name: 'Distractor Quality', score: 92, desc: 'Diagnostic distractors reflecting real learner misconceptions' },
                { name: 'Question Clarity', score: 94, desc: 'Negative stem detection and phrasing hygiene' },
                { name: 'Bloom Alignment', score: 91, desc: 'Accurate cognitive leveling (Apply / Analyze / Evaluate)' },
              ].map((dim, i) => (
                <div key={i} className="p-3 rounded-lg bg-slate-950/70 border border-slate-800/80">
                  <div className="flex justify-between items-center text-xs mb-1.5">
                    <span className="font-semibold text-slate-200">{dim.name}</span>
                    <span className="font-mono text-emerald-400 font-bold">{dim.score}%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mb-1.5">
                    <div
                      className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full"
                      style={{ width: `${dim.score}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-400">{dim.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full text-center">
        <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl relative overflow-hidden">
          <h3 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight mb-4">
            Start Managing Educational Content
          </h3>
          <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto mb-8">
            Create an educator account to author course material, manage documents, and prepare high-fidelity assessments.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
            <NavLink to="/signup" className="w-full sm:w-auto">
              <Button variant="primary" size="lg" className="w-full" rightIcon={ArrowRight}>
                Create Account
              </Button>
            </NavLink>
            <NavLink to="/login" className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="w-full">
                Sign In
              </Button>
            </NavLink>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};
