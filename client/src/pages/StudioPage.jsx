import React, { useState } from 'react';
import {
  Sparkles,
  FileText,
  CheckCircle2,
  AlertCircle,
  Code2,
  Copy,
  Check,
  RefreshCw,
  Info,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Badge } from '../components/ui/Badge';
import { SAMPLE_NOTE_TEMPLATES, INITIAL_QUESTIONS } from '../data/mockAssessments';
import { useAssessments } from '../context/AssessmentContext';

export const StudioPage = () => {
  const { showToast } = useAssessments();

  // Left panel form states
  const [docTitle, setDocTitle] = useState('Python Functions & Memory Model — Module 3');
  const [subject, setSubject] = useState('Python');
  const [notes, setNotes] = useState(SAMPLE_NOTE_TEMPLATES.python);
  const [questionCount, setQuestionCount] = useState('5');
  const [difficulty, setDifficulty] = useState('Medium');
  const [bloomLevel, setBloomLevel] = useState('Analyze');
  const [questionType, setQuestionType] = useState('MCQ');

  // Preview panel states
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewQuestions, setPreviewQuestions] = useState(INITIAL_QUESTIONS.slice(0, 3));
  const [copiedId, setCopiedId] = useState(null);
  const [generationNotice, setGenerationNotice] = useState(null);

  // Subject quick loader
  const handleSubjectChange = (newSubject) => {
    setSubject(newSubject);
    const key = newSubject.toLowerCase().replace(' ', '');
    if (SAMPLE_NOTE_TEMPLATES[key]) {
      setNotes(SAMPLE_NOTE_TEMPLATES[key]);
      setDocTitle(`${newSubject} Core Concepts — Module 1`);
    }
  };

  const loadSampleTemplate = () => {
    const key = subject.toLowerCase().replace(' ', '');
    if (SAMPLE_NOTE_TEMPLATES[key]) {
      setNotes(SAMPLE_NOTE_TEMPLATES[key]);
      showToast(`Loaded sample curriculum notes for ${subject}`, 'info');
    }
  };

  const handleGenerateClick = () => {
    setIsGenerating(true);
    setGenerationNotice(null);

    setTimeout(() => {
      setIsGenerating(false);
      // Filter or load realistic sample questions for this subject
      const matching = INITIAL_QUESTIONS.filter(q => q.subject.toLowerCase() === subject.toLowerCase());
      const selected = matching.length > 0 ? matching : INITIAL_QUESTIONS.slice(0, 3);
      setPreviewQuestions(selected);

      // Honest explanation for Phase 1
      setGenerationNotice({
        type: 'info',
        text: "Preview loaded from sample assessment repository. Live Google Gemini 1.5/2.0 API generation with custom note extraction will connect in Phase 3."
      });
      showToast('Loaded assessment preview for review', 'success');
    }, 600);
  };

  const handleCopyQuestion = (q) => {
    const text = `${q.question}\n\n${q.options.map(o => `${o.id}. ${o.text}`).join('\n')}\n\nCorrect Answer: ${q.answer}\nExplanation: ${q.explanation}`;
    navigator.clipboard.writeText(text);
    setCopiedId(q.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Studio Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            Assessment Content Studio
            <Badge variant="teal" size="xs">Split-Panel Workspace</Badge>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Ingest course curriculum notes, configure pedagogical parameters, and preview structured assessment items.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={loadSampleTemplate}
            leftIcon={RefreshCw}
          >
            Insert Topic Notes
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleGenerateClick}
            isLoading={isGenerating}
            leftIcon={Sparkles}
          >
            Generate Assessments
          </Button>
        </div>
      </div>

      {/* Notice Callout */}
      {generationNotice && (
        <div className="p-3.5 rounded-xl bg-slate-900 border border-emerald-500/30 text-emerald-300 text-xs flex items-start justify-between gap-3 animate-in fade-in">
          <div className="flex items-start gap-2.5">
            <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>{generationNotice.text}</span>
          </div>
          <button
            onClick={() => setGenerationNotice(null)}
            className="text-slate-400 hover:text-white text-xs font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Split-Screen Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Panel: Source Content & Configurations (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <Card className="p-5">
            <CardHeader className="pb-3 mb-3">
              <CardTitle>
                <FileText className="w-4 h-4 text-emerald-400" />
                Source Curriculum Input
              </CardTitle>
              <Badge variant="default" size="xs">Phase 1 Input Form</Badge>
            </CardHeader>

            <div className="space-y-4">
              <Input
                label="Assessment Document Title"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder="e.g. Midterm 1: Relational Database Normalization"
              />

              <div className="grid grid-cols-2 gap-3">
                <Select
                  label="Subject Track"
                  value={subject}
                  onChange={(e) => handleSubjectChange(e.target.value)}
                >
                  <option value="Python">Python</option>
                  <option value="JavaScript">JavaScript</option>
                  <option value="SQL">SQL</option>
                  <option value="DSA">DSA</option>
                  <option value="Operating Systems">Operating Systems</option>
                </Select>

                <Select
                  label="Target Difficulty"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                >
                  <option value="Easy">Easy (Foundational)</option>
                  <option value="Medium">Medium (Intermediate)</option>
                  <option value="Hard">Hard (Advanced)</option>
                  <option value="Mixed">Mixed Tiers</option>
                </Select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <Select
                  label="Question Count"
                  value={questionCount}
                  onChange={(e) => setQuestionCount(e.target.value)}
                >
                  <option value="5">5 Questions</option>
                  <option value="10">10 Questions</option>
                  <option value="15">15 Questions</option>
                </Select>

                <Select
                  label="Bloom's Level"
                  value={bloomLevel}
                  onChange={(e) => setBloomLevel(e.target.value)}
                >
                  <option value="Remember">Remember</option>
                  <option value="Understand">Understand</option>
                  <option value="Apply">Apply</option>
                  <option value="Analyze">Analyze</option>
                  <option value="Evaluate">Evaluate</option>
                  <option value="Create">Create</option>
                </Select>

                <Select
                  label="Question Type"
                  value={questionType}
                  onChange={(e) => setQuestionType(e.target.value)}
                >
                  <option value="MCQ">MCQ</option>
                  <option value="Debugging">Debugging</option>
                  <option value="Mixed">Mixed</option>
                </Select>
              </div>

              {/* Large Text Area for Notes */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-slate-300">
                    Syllabus Notes / Lecture Transcripts
                  </label>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {notes.length} chars
                  </span>
                </div>
                <textarea
                  rows={10}
                  className="w-full bg-slate-900/90 text-slate-100 text-xs font-mono rounded-lg border border-slate-800 p-3 leading-relaxed focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none transition-colors"
                  placeholder="Paste lecture markdown, textbook concepts, or learning outcomes here..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <Button
                variant="primary"
                size="md"
                className="w-full"
                onClick={handleGenerateClick}
                isLoading={isGenerating}
                leftIcon={Sparkles}
              >
                Generate Assessment Batch
              </Button>
            </div>
          </Card>
        </div>

        {/* Right Panel: Assessment Preview (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between pb-2">
            <div>
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                Assessment Item Preview
                <span className="text-xs font-normal text-slate-400">
                  ({previewQuestions.length} items rendered)
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Generated items with distractor choices, key explanations, and grounding citations.
              </p>
            </div>
            <Badge variant="emerald" size="xs">Sample Dataset</Badge>
          </div>

          {previewQuestions.map((q, idx) => (
            <Card key={q.id} className="p-5 border-slate-800 hover:border-slate-700 transition-all">
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-800/80 mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    Item {idx + 1}
                  </span>
                  <Badge variant="auto" size="xs">{q.subject}</Badge>
                  <Badge variant="auto" size="xs">Bloom: {q.bloomLevel}</Badge>
                  <Badge variant="auto" size="xs">{q.difficulty}</Badge>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopyQuestion(q)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                    title="Copy question text and answer key"
                  >
                    {copiedId === q.id ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                  <Badge variant="auto" size="xs">{q.status}</Badge>
                </div>
              </div>

              {/* Title & Question Stem */}
              <h4 className="text-xs font-bold text-slate-200 mb-1">{q.title}</h4>
              <p className="text-sm text-slate-100 font-medium leading-relaxed mb-3">
                {q.question}
              </p>

              {/* Code Snippet if present */}
              {q.codeSnippet && (
                <div className="mb-4 rounded-lg bg-slate-950 border border-slate-800 overflow-hidden font-mono text-xs">
                  <div className="bg-slate-900/90 px-3 py-1.5 border-b border-slate-800 flex items-center justify-between text-slate-400 text-[11px]">
                    <span className="flex items-center gap-1.5">
                      <Code2 className="w-3.5 h-3.5 text-teal-400" /> Snippet Context
                    </span>
                    <span className="text-[10px] text-slate-400">Read-only</span>
                  </div>
                  <pre className="p-3 text-emerald-300/90 overflow-x-auto leading-relaxed">
                    <code>{q.codeSnippet}</code>
                  </pre>
                </div>
              )}

              {/* MCQ Options */}
              <div className="space-y-2 mb-4">
                {q.options.map((opt) => {
                  const isCorrect = opt.id === q.answer;
                  return (
                    <div
                      key={opt.id}
                      className={`p-2.5 rounded-lg border text-xs flex items-center justify-between ${
                        isCorrect
                          ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200 font-semibold'
                          : 'bg-slate-900/60 border-slate-800 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-5 h-5 rounded flex items-center justify-center font-mono text-[11px] ${
                            isCorrect
                              ? 'bg-emerald-500 text-slate-950 font-bold'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {opt.id}
                        </span>
                        <span>{opt.text}</span>
                      </div>
                      {isCorrect && (
                        <div className="flex items-center gap-1 text-[11px] text-emerald-400 font-semibold">
                          <Check className="w-3.5 h-3.5" />
                          <span>Correct Key</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Explanation & Source Grounding */}
              <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800/80 space-y-2 text-xs">
                <div>
                  <span className="font-semibold text-slate-300">Explanation: </span>
                  <span className="text-slate-400">{q.explanation}</span>
                </div>
                <div className="pt-2 border-t border-slate-800/60 flex items-center gap-2 text-[11px] text-slate-400">
                  <span className="font-medium text-teal-400">Grounding Evidence:</span>
                  <span className="italic truncate">{q.sourceEvidence}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};
