import React, { useState, useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  Edit3,
  Eye,
  ShieldCheck,
  Code2,
  Check,
  Copy,
  Layers,
  Sparkles
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useAssessments } from '../context/AssessmentContext';

export const QuestionBankPage = () => {
  const {
    questions,
    approveQuestion,
    rejectQuestion,
    requestRevision,
    updateQuestion,
    resetData,
    showToast
  } = useAssessments();

  // Filter and Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [selectedBloom, setSelectedBloom] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

  // Modal inspection states
  const [inspectQuestion, setInspectQuestion] = useState(null);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);

  // Edit form states
  const [editTitle, setEditTitle] = useState('');
  const [editStem, setEditStem] = useState('');
  const [editExplanation, setEditExplanation] = useState('');

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      const matchesSearch =
        searchQuery === '' ||
        q.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.explanation.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesSubject = selectedSubject === 'All' || q.subject === selectedSubject;
      const matchesDifficulty = selectedDifficulty === 'All' || q.difficulty === selectedDifficulty;
      const matchesBloom = selectedBloom === 'All' || q.bloomLevel === selectedBloom;
      const matchesStatus = selectedStatus === 'All' || q.status === selectedStatus;

      return matchesSearch && matchesSubject && matchesDifficulty && matchesBloom && matchesStatus;
    });
  }, [questions, searchQuery, selectedSubject, selectedDifficulty, selectedBloom, selectedStatus]);

  const handleOpenEdit = (q) => {
    setEditingQuestion(q);
    setEditTitle(q.title);
    setEditStem(q.question);
    setEditExplanation(q.explanation);
  };

  const handleSaveEdit = () => {
    if (!editingQuestion) return;
    updateQuestion(editingQuestion.id, {
      title: editTitle,
      question: editStem,
      explanation: editExplanation
    });
    setEditingQuestion(null);
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedSubject('All');
    setSelectedDifficulty('All');
    setSelectedBloom('All');
    setSelectedStatus('All');
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            Question Bank Repository
            <Badge variant="emerald" size="xs">{questions.length} Total Items</Badge>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Curriculum repository with search, multi-faceted filtering, and local demonstration review triage.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={resetData}
            leftIcon={RotateCcw}
          >
            Reset Bank State
          </Button>
          <NavLink to="/app/studio">
            <Button variant="primary" size="sm" leftIcon={Sparkles}>
              Author New
            </Button>
          </NavLink>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4">
            <Input
              placeholder="Search by keywords, title, or explanation..."
              leftIcon={Search}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="md:col-span-2">
            <Select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
            >
              <option value="All">All Subjects</option>
              <option value="Python">Python</option>
              <option value="JavaScript">JavaScript</option>
              <option value="SQL">SQL</option>
              <option value="DSA">DSA</option>
              <option value="Operating Systems">Operating Systems</option>
            </Select>
          </div>

          <div className="md:col-span-2">
            <Select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </Select>
          </div>

          <div className="md:col-span-2">
            <Select
              value={selectedBloom}
              onChange={(e) => setSelectedBloom(e.target.value)}
            >
              <option value="All">All Bloom's</option>
              <option value="Remember">Remember</option>
              <option value="Understand">Understand</option>
              <option value="Apply">Apply</option>
              <option value="Analyze">Analyze</option>
              <option value="Evaluate">Evaluate</option>
            </Select>
          </div>

          <div className="md:col-span-2">
            <Select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="All">All Review Statuses</option>
              <option value="Approved">Approved</option>
              <option value="Needs Revision">Needs Revision</option>
              <option value="Rejected">Rejected</option>
              <option value="Pending Review">Pending Review</option>
            </Select>
          </div>
        </div>

        {/* Filter tags active indicator */}
        {(searchQuery || selectedSubject !== 'All' || selectedDifficulty !== 'All' || selectedBloom !== 'All' || selectedStatus !== 'All') && (
          <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-800 text-xs">
            <div className="flex items-center gap-2 text-slate-400">
              <span>Showing {filteredQuestions.length} of {questions.length} items</span>
            </div>
            <button
              onClick={clearAllFilters}
              className="text-emerald-400 hover:text-emerald-300 font-medium text-xs"
            >
              Clear filters
            </button>
          </div>
        )}
      </Card>

      {/* Questions List */}
      {filteredQuestions.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No questions match your filters"
          description="Try broadening your search term or clearing one of the attribute dropdown filters."
          actionText="Clear All Filters"
          onAction={clearAllFilters}
        />
      ) : (
        <div className="space-y-4">
          {filteredQuestions.map((q) => (
            <Card
              key={q.id}
              className={`p-5 transition-all ${
                q.status === 'Approved'
                  ? 'border-emerald-500/20'
                  : q.status === 'Needs Revision'
                  ? 'border-amber-500/20'
                  : q.status === 'Rejected'
                  ? 'border-rose-500/20'
                  : 'border-slate-800'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs text-slate-400 font-semibold">{q.id.toUpperCase()}</span>
                    <Badge variant="auto" size="xs">{q.subject}</Badge>
                    <Badge variant="auto" size="xs">Bloom: {q.bloomLevel}</Badge>
                    <Badge variant="auto" size="xs">Diff: {q.difficulty}</Badge>
                    <Badge variant="auto" size="xs">{q.status}</Badge>
                  </div>

                  <h3 className="text-sm font-bold text-slate-100">{q.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{q.question}</p>

                  {q.codeSnippet && (
                    <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-emerald-300/90 overflow-x-auto max-h-36">
                      <pre><code>{q.codeSnippet}</code></pre>
                    </div>
                  )}

                  {/* Options List Preview */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                    {q.options.map((opt) => (
                      <div
                        key={opt.id}
                        className={`px-2.5 py-1.5 rounded text-xs flex items-center justify-between border ${
                          opt.id === q.answer
                            ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300 font-semibold'
                            : 'bg-slate-900/60 border-slate-800 text-slate-400'
                        }`}
                      >
                        <span className="truncate">
                          <strong className="font-mono mr-1.5">{opt.id}.</strong> {opt.text}
                        </span>
                        {opt.id === q.answer && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Action Column */}
                <div className="flex md:flex-col gap-2 shrink-0 border-t md:border-t-0 md:border-l border-slate-800 pt-3 md:pt-0 md:pl-4 justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setInspectQuestion(q)}
                    leftIcon={Eye}
                  >
                    Details
                  </Button>

                  <NavLink to={`/app/auditor?id=${q.id}`}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full text-emerald-400 hover:text-emerald-300"
                      leftIcon={ShieldCheck}
                    >
                      Audit
                    </Button>
                  </NavLink>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleOpenEdit(q)}
                    leftIcon={Edit3}
                  >
                    Edit
                  </Button>

                  <div className="flex items-center gap-1.5 mt-2">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => approveQuestion(q.id)}
                      disabled={q.status === 'Approved'}
                      title="Approve Question"
                      className="px-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => requestRevision(q.id)}
                      disabled={q.status === 'Needs Revision'}
                      title="Request Revision"
                      className="px-2 text-amber-400 hover:text-amber-300"
                    >
                      <AlertTriangle className="w-4 h-4" />
                    </Button>

                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => rejectQuestion(q.id)}
                      disabled={q.status === 'Rejected'}
                      title="Reject Question"
                      className="px-2"
                    >
                      <XCircle className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Inspect Detail Modal */}
      {inspectQuestion && (
        <Modal
          isOpen={!!inspectQuestion}
          onClose={() => setInspectQuestion(null)}
          title={`Question Inspector — ${inspectQuestion.id.toUpperCase()}`}
          description={`Full pedagogical metadata and syllabus grounding evidence`}
        >
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-2 flex-wrap pb-2 border-b border-slate-800">
              <Badge variant="auto">{inspectQuestion.subject}</Badge>
              <Badge variant="auto">Bloom's: {inspectQuestion.bloomLevel}</Badge>
              <Badge variant="auto">Difficulty: {inspectQuestion.difficulty}</Badge>
              <Badge variant="auto">Status: {inspectQuestion.status}</Badge>
            </div>

            <div>
              <p className="font-bold text-slate-300 mb-1">Title & Prompt:</p>
              <p className="text-sm font-semibold text-slate-100">{inspectQuestion.title}</p>
              <p className="text-xs text-slate-300 mt-1">{inspectQuestion.question}</p>
            </div>

            {inspectQuestion.codeSnippet && (
              <div>
                <p className="font-bold text-slate-300 mb-1 flex items-center gap-1">
                  <Code2 className="w-3.5 h-3.5 text-teal-400" /> Code Snippet:
                </p>
                <div className="p-3 bg-slate-950 border border-slate-800 rounded font-mono text-[11px] text-emerald-300">
                  <pre><code>{inspectQuestion.codeSnippet}</code></pre>
                </div>
              </div>
            )}

            <div>
              <p className="font-bold text-slate-300 mb-2">Options:</p>
              <div className="space-y-1.5">
                {inspectQuestion.options.map(opt => (
                  <div
                    key={opt.id}
                    className={`p-2 rounded border flex items-center justify-between ${
                      opt.id === inspectQuestion.answer
                        ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    <span><strong>{opt.id}.</strong> {opt.text}</span>
                    {opt.id === inspectQuestion.answer && <span className="font-semibold text-emerald-400">Correct Key</span>}
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
              <p className="font-bold text-slate-300 mb-1">Pedagogical Explanation:</p>
              <p className="text-slate-400 leading-relaxed">{inspectQuestion.explanation}</p>
              <p className="text-[11px] text-teal-400 mt-2 font-mono">
                Source: {inspectQuestion.sourceEvidence}
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <NavLink to={`/app/auditor?id=${inspectQuestion.id}`}>
                <Button variant="outline" size="sm" leftIcon={ShieldCheck}>
                  View Full Audit Report
                </Button>
              </NavLink>
              <Button variant="primary" size="sm" onClick={() => setInspectQuestion(null)}>
                Close Inspector
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Edit Question Modal */}
      {editingQuestion && (
        <Modal
          isOpen={!!editingQuestion}
          onClose={() => setEditingQuestion(null)}
          title={`Edit Question — ${editingQuestion.id.toUpperCase()}`}
          description="Update question stem, title, and key explanation in demo memory."
        >
          <div className="space-y-4">
            <Input
              label="Question Title"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
            />

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-300">Question Stem</label>
              <textarea
                rows={4}
                className="w-full bg-slate-900 text-slate-100 text-xs rounded-lg border border-slate-800 p-3 focus:border-emerald-500 focus:outline-none"
                value={editStem}
                onChange={(e) => setEditStem(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-300">Explanation</label>
              <textarea
                rows={4}
                className="w-full bg-slate-900 text-slate-100 text-xs rounded-lg border border-slate-800 p-3 focus:border-emerald-500 focus:outline-none"
                value={editExplanation}
                onChange={(e) => setEditExplanation(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
              <Button variant="ghost" size="sm" onClick={() => setEditingQuestion(null)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handleSaveEdit}>
                Save Changes
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
