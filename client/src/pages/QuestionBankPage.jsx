import React, { useState, useEffect, useCallback } from 'react';
import { NavLink, useSearchParams } from 'react-router-dom';
import {
  Search,
  Layers,
  Sparkles,
  Loader2,
  Eye,
  BookOpen,
  ShieldCheck
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { MCQCard } from '../components/questions/MCQCard';
import { DebuggingCard } from '../components/questions/DebuggingCard';
import { questionApi } from '../services/questionApi.js';
import { auditApi } from '../services/auditApi.js';

export const QuestionBankPage = () => {
  const [searchParams] = useSearchParams();
  const initialBatchId = searchParams.get('batchId') || '';

  const [questions, setQuestions] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [questionType, setQuestionType] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const [bloomLevel, setBloomLevel] = useState('all');
  const [topic, setTopic] = useState('');
  const [batchId, setBatchId] = useState(initialBatchId);
  const [sort, setSort] = useState('created_desc');

  const [inspectQuestion, setInspectQuestion] = useState(null);
  const [auditingId, setAuditingId] = useState(null);

  const handleAuditQuestion = async (q) => {
    setAuditingId(q.id);
    try {
      await auditApi.auditQuestion(q.id, {
        revisionId: q.active_revision_id,
        requestId: crypto.randomUUID()
      });
      loadQuestions(pagination.page);
    } catch (err) {
      console.error(err);
    } finally {
      setAuditingId(null);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadQuestions = useCallback(
    async (pageToLoad = 1) => {
      setLoading(true);
      try {
        const data = await questionApi.list({
          search: debouncedSearch,
          questionType,
          difficulty,
          bloomLevel,
          topic,
          batchId,
          sort,
          page: pageToLoad,
          limit: 12
        });
        setQuestions(data.questions || []);
        setPagination(data.pagination || { page: 1, limit: 12, total: 0, totalPages: 0 });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    },
    [debouncedSearch, questionType, difficulty, bloomLevel, topic, batchId, sort]
  );

  useEffect(() => {
    loadQuestions(1);
  }, [loadQuestions]);

  const clearAllFilters = () => {
    setSearch('');
    setQuestionType('all');
    setDifficulty('all');
    setBloomLevel('all');
    setTopic('');
    setBatchId('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            Question Bank
            <Badge variant="emerald" size="xs">
              {pagination.total} Questions
            </Badge>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Browse generated questions with source evidence and answer keys. AI-generated questions require review before use.
          </p>
        </div>

        <NavLink to="/app/studio">
          <Button variant="primary" size="sm" leftIcon={Sparkles}>
            Generate Assessment
          </Button>
        </NavLink>
      </div>

      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4">
            <Input
              placeholder="Search question statements, topics, explanations..."
              leftIcon={Search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="md:col-span-2">
            <Select value={questionType} onChange={(e) => setQuestionType(e.target.value)}>
              <option value="all">All Types</option>
              <option value="mcq">MCQ</option>
              <option value="debugging">Debugging</option>
            </Select>
          </div>

          <div className="md:col-span-2">
            <Select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option value="all">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </Select>
          </div>

          <div className="md:col-span-2">
            <Select value={bloomLevel} onChange={(e) => setBloomLevel(e.target.value)}>
              <option value="all">All Bloom's</option>
              <option value="remember">Remember</option>
              <option value="understand">Understand</option>
              <option value="apply">Apply</option>
              <option value="analyze">Analyze</option>
              <option value="evaluate">Evaluate</option>
              <option value="create">Create</option>
            </Select>
          </div>

          <div className="md:col-span-2">
            <Select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="created_desc">Newest First</option>
              <option value="created_asc">Oldest First</option>
              <option value="difficulty_asc">Easy to Hard</option>
              <option value="difficulty_desc">Hard to Easy</option>
            </Select>
          </div>
        </div>

        {(search || questionType !== 'all' || difficulty !== 'all' || bloomLevel !== 'all' || topic || batchId) && (
          <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-800 text-xs">
            <span className="text-slate-400">
              Showing {questions.length} of {pagination.total} questions
            </span>
            <button
              onClick={clearAllFilters}
              className="text-emerald-400 hover:text-emerald-300 font-medium text-xs"
            >
              Clear filters
            </button>
          </div>
        )}
      </Card>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
        </div>
      ) : questions.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No generated questions yet"
          description="Generate an assessment from one of your educational documents in Content Studio."
          actionText="Open Content Studio"
          onAction={() => (window.location.href = '/app/studio')}
        />
      ) : (
        <div className="space-y-4">
          {questions.map((q) => (
            <Card key={q.id} className="p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant={q.question_type === 'debugging' ? 'purple' : 'sky'} size="xs">
                    {q.question_type === 'debugging' ? 'Debugging' : 'MCQ'}
                  </Badge>
                  <Badge variant="auto" size="xs">{q.difficulty}</Badge>
                  <Badge variant="teal" size="xs">Bloom: {q.bloom_level}</Badge>
                  {q.latest_quality_outcome ? (
                    <Badge
                      variant={
                        q.latest_quality_outcome === 'passed'
                          ? 'emerald'
                          : q.latest_quality_outcome === 'critical_issues'
                          ? 'rose'
                          : q.latest_quality_outcome === 'needs_revision'
                          ? 'amber'
                          : 'sky'
                      }
                      size="xs"
                    >
                      Audit: {q.latest_quality_outcome.replace('_', ' ')}
                      {q.latest_audit_score !== null && q.latest_audit_score !== undefined
                        ? ` (${q.latest_audit_score})`
                        : ''}
                    </Badge>
                  ) : (
                    <Badge variant="default" size="xs">Not Audited</Badge>
                  )}
                  {q.topic && <Badge variant="default" size="xs">{q.topic}</Badge>}
                  {q.assessment_title && (
                    <NavLink
                      to={`/app/generations/${q.batch_id}`}
                      className="text-[11px] text-slate-400 hover:text-emerald-400 transition-colors"
                    >
                      {q.assessment_title}
                    </NavLink>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <NavLink to={`/app/reviews/${q.id}`}>
                    <Button variant="ghost" size="sm">
                      Review
                    </Button>
                  </NavLink>
                  {q.latest_audit_report_id ? (
                    <NavLink to="/app/auditor">
                      <Button variant="ghost" size="sm" leftIcon={ShieldCheck}>
                        View Audit
                      </Button>
                    </NavLink>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      isLoading={auditingId === q.id}
                      onClick={() => handleAuditQuestion(q)}
                      leftIcon={ShieldCheck}
                    >
                      Audit
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setInspectQuestion(q)}
                    leftIcon={Eye}
                  >
                    Inspect Question
                  </Button>
                </div>
              </div>

              <p className="text-sm text-slate-100 font-medium leading-relaxed">
                {q.question_text}
              </p>

              {q.source_evidence && q.source_evidence.length > 0 && (
                <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                  <span className="truncate italic">
                    [{q.source_evidence[0].sectionId}] "{q.source_evidence[0].quote}"
                  </span>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-slate-800 text-xs text-slate-400">
          <span>
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} questions)
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page <= 1}
              onClick={() => loadQuestions(pagination.page - 1)}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => loadQuestions(pagination.page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {inspectQuestion && (
        <Modal
          isOpen={!!inspectQuestion}
          onClose={() => setInspectQuestion(null)}
          title={inspectQuestion.assessment_title || 'Question Details'}
          description="AI-generated question. Review carefully before educational use."
          maxWidth="max-w-3xl"
        >
          {inspectQuestion.question_type === 'debugging' ? (
            <DebuggingCard question={inspectQuestion} showAnswerDefault={true} />
          ) : (
            <MCQCard question={inspectQuestion} showAnswerDefault={true} />
          )}
        </Modal>
      )}
    </div>
  );
};
