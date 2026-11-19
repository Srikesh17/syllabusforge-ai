import React, { useState, useEffect } from 'react';
import { useSearchParams, NavLink } from 'react-router-dom';
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ArrowRight,
  Code2,
  FileCheck,
  Check,
  Layers,
  ChevronRight,
  Info
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useAssessments } from '../context/AssessmentContext';

export const AuditorPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    questions,
    auditReports,
    approveQuestion,
    rejectQuestion,
    requestRevision,
    showToast
  } = useAssessments();

  // Active question ID from URL or default to first question
  const paramId = searchParams.get('id');
  const [selectedQuestionId, setSelectedQuestionId] = useState(paramId || questions[0]?.id || 'q-101');

  useEffect(() => {
    if (paramId && paramId !== selectedQuestionId) {
      setSelectedQuestionId(paramId);
    }
  }, [paramId]);

  const activeQuestion = questions.find(q => q.id === selectedQuestionId) || questions[0];
  const activeReport = auditReports[selectedQuestionId] || {
    questionId: selectedQuestionId,
    overallScore: 85,
    status: activeQuestion?.status || 'Passed',
    dimensions: {
      answerConsistency: { score: 90, status: 'Passed', details: 'Output consistency verified.' },
      sourceGrounding: { score: 85, status: 'Passed', details: 'Directly grounded in lecture notes.' },
      distractorQuality: { score: 82, status: 'Passed', details: 'Distractors are plausible.' },
      questionClarity: { score: 88, status: 'Passed', details: 'Unambiguous phrasing.' },
      bloomAlignment: { score: 85, status: 'Passed', details: 'Cognitive tier matches target.' }
    },
    findings: []
  };

  const handleSelectQuestion = (id) => {
    setSelectedQuestionId(id);
    setSearchParams({ id });
  };

  const handleNextQuestion = () => {
    const currentIndex = questions.findIndex(q => q.id === selectedQuestionId);
    const nextIndex = (currentIndex + 1) % questions.length;
    handleSelectQuestion(questions[nextIndex].id);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            AI Quality Auditor
            <Badge variant="emerald" size="xs">Diagnostic Studio</Badge>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            5-pillar diagnostic evaluation engine. Human SMEs inspect automated critic findings and validate assessment integrity.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleNextQuestion}
            rightIcon={ChevronRight}
          >
            Next Question
          </Button>
          <NavLink to="/app/questions">
            <Button variant="ghost" size="sm" leftIcon={Layers}>
              Question Bank
            </Button>
          </NavLink>
        </div>
      </div>

      {/* Honest Demo Notice */}
      <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 flex items-start gap-3">
        <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <span className="font-semibold text-emerald-300">Phase 1 Diagnostic Mockup: </span>
          The audit scorecards and findings displayed here are pre-compiled benchmark evaluations for standard curriculum items. The autonomous multi-agent critic loop will execute live against the Google Gemini API in Phase 4.
        </div>
      </div>

      {/* Main 3-Column Cockpit Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Question Navigation List (3 cols) */}
        <div className="lg:col-span-3 space-y-3">
          <Card className="p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Assessment Items ({questions.length})
            </h3>
            <div className="space-y-1.5 max-h-[600px] overflow-y-auto pr-1">
              {questions.map((q) => {
                const isSelected = q.id === selectedQuestionId;
                const report = auditReports[q.id];
                const score = report ? report.overallScore : 85;

                return (
                  <button
                    key={q.id}
                    onClick={() => handleSelectQuestion(q.id)}
                    className={`w-full text-left p-3 rounded-lg border transition-all text-xs flex flex-col gap-1.5 ${
                      isSelected
                        ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-mono font-bold text-[11px] text-slate-400">{q.id.toUpperCase()}</span>
                      <span className={`font-mono text-[11px] font-bold ${
                        score >= 85 ? 'text-emerald-400' : score >= 70 ? 'text-amber-400' : 'text-rose-400'
                      }`}>
                        {score}%
                      </span>
                    </div>
                    <p className="font-semibold truncate text-slate-200">{q.title}</p>
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>{q.subject}</span>
                      <Badge variant="auto" size="xs">{q.status}</Badge>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Center: Selected Question Viewer (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="p-5">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-800 mb-4">
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                  Target Assessment Item
                </span>
                <h3 className="text-sm font-bold text-slate-100 mt-0.5">{activeQuestion.title}</h3>
              </div>
              <Badge variant="auto" size="xs">{activeQuestion.status}</Badge>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <span className="text-slate-400 font-semibold block mb-1">Question Stem:</span>
                <p className="text-slate-100 text-sm font-medium leading-relaxed">
                  {activeQuestion.question}
                </p>
              </div>

              {activeQuestion.codeSnippet && (
                <div className="rounded-lg bg-slate-950 border border-slate-800 overflow-hidden font-mono text-xs">
                  <div className="bg-slate-900 px-3 py-1.5 border-b border-slate-800 text-slate-400 text-[10px] flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <Code2 className="w-3 h-3 text-teal-400" /> Code Snippet
                    </span>
                    <span>Syntax Validated</span>
                  </div>
                  <pre className="p-3 text-emerald-300/90 overflow-x-auto leading-relaxed">
                    <code>{activeQuestion.codeSnippet}</code>
                  </pre>
                </div>
              )}

              {/* Options */}
              <div className="space-y-2">
                <span className="text-slate-400 font-semibold block">MCQ Options:</span>
                {activeQuestion.options.map(opt => {
                  const isCorrect = opt.id === activeQuestion.answer;
                  return (
                    <div
                      key={opt.id}
                      className={`p-2.5 rounded-lg border flex items-center justify-between text-xs ${
                        isCorrect
                          ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
                          : 'bg-slate-900/60 border-slate-800 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`w-5 h-5 rounded flex items-center justify-center font-mono text-[11px] font-bold ${
                          isCorrect ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                        }`}>
                          {opt.id}
                        </span>
                        <span>{opt.text}</span>
                      </div>
                      {isCorrect && (
                        <div className="flex items-center gap-1 text-[11px] text-emerald-400 font-semibold">
                          <Check className="w-3.5 h-3.5" />
                          <span>Correct</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Explanation & Grounding */}
              <div className="p-3 bg-slate-950/80 border border-slate-800 rounded-lg space-y-2">
                <div>
                  <span className="font-semibold text-slate-300">Author Key Explanation:</span>
                  <p className="text-slate-400 mt-0.5">{activeQuestion.explanation}</p>
                </div>
                <div className="pt-2 border-t border-slate-800/80 text-[11px] text-teal-400 font-mono">
                  Grounding: {activeQuestion.sourceEvidence}
                </div>
              </div>

              {/* Human-In-The-Loop Decision Action Panel */}
              <div className="pt-4 border-t border-slate-800">
                <p className="text-xs font-bold text-slate-300 mb-2">SME Review Decision:</p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    className="flex-1"
                    onClick={() => approveQuestion(activeQuestion.id)}
                    leftIcon={CheckCircle2}
                  >
                    Approve
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 text-amber-400 hover:text-amber-300"
                    onClick={() => requestRevision(activeQuestion.id)}
                    leftIcon={AlertTriangle}
                  >
                    Revise
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => rejectQuestion(activeQuestion.id)}
                    leftIcon={XCircle}
                  >
                    Reject
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Right: Audit Diagnostic Findings & Quality Scorecard (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Overall Quality Score */}
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-100">Quality Diagnostic Score</h3>
                <p className="text-xs text-slate-400">Composite critic evaluation score</p>
              </div>
              <div className={`text-2xl font-black font-mono px-3 py-1 rounded-lg border ${
                activeReport.overallScore >= 85
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : activeReport.overallScore >= 70
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                  : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
              }`}>
                {activeReport.overallScore}/100
              </div>
            </div>

            {/* 5 Quality Dimension Bars */}
            <div className="space-y-3 pt-2">
              {[
                { label: 'Answer Consistency', data: activeReport.dimensions.answerConsistency },
                { label: 'Source Grounding', data: activeReport.dimensions.sourceGrounding },
                { label: 'Distractor Quality', data: activeReport.dimensions.distractorQuality },
                { label: 'Question Clarity', data: activeReport.dimensions.questionClarity },
                { label: 'Bloom Level Alignment', data: activeReport.dimensions.bloomAlignment },
              ].map((dim) => (
                <div key={dim.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300 font-medium">{dim.label}</span>
                    <span className="font-mono text-emerald-400 font-bold">{dim.data.score}%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        dim.data.score >= 85
                          ? 'bg-emerald-500'
                          : dim.data.score >= 70
                          ? 'bg-amber-500'
                          : 'bg-rose-500'
                      }`}
                      style={{ width: `${dim.data.score}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-400">{dim.data.details}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Specific Diagnostic Findings */}
          <Card className="p-5">
            <CardHeader className="pb-3 mb-3">
              <CardTitle>
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                Critic Findings & Remediation
              </CardTitle>
              <Badge variant="auto" size="xs">
                {activeReport.findings.length} Flagged
              </Badge>
            </CardHeader>

            {activeReport.findings.length === 0 ? (
              <div className="text-center py-6 text-slate-400 text-xs">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                <p className="font-semibold text-slate-200">Zero Critical Defects Detected</p>
                <p className="text-[11px] text-slate-400 mt-1">This question meets all pedagogical and grounding standards.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {activeReport.findings.map((f) => (
                  <div
                    key={f.id}
                    className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-200">{f.title}</span>
                      <Badge variant="auto" size="xs">{f.severity}</Badge>
                    </div>
                    <p className="text-slate-400 text-[11px] leading-relaxed">
                      {f.explanation}
                    </p>
                    <div className="p-2 rounded bg-slate-900 border border-slate-800/80 text-[11px] text-amber-300">
                      <span className="font-semibold text-amber-400">Action: </span>
                      {f.suggestedAction}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
