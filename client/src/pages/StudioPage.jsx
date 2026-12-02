import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, NavLink } from 'react-router-dom';
import {
  FileText,
  Save,
  CheckCircle2,
  ArrowLeft,
  Tag,
  AlertCircle,
  Loader2,
  ExternalLink
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Badge } from '../components/ui/Badge';
import { GenerationConfig } from '../components/studio/GenerationConfig';
import { GenerationProgress } from '../components/studio/GenerationProgress';
import { MCQCard } from '../components/questions/MCQCard';
import { DebuggingCard } from '../components/questions/DebuggingCard';
import { documentApi } from '../services/documentApi.js';
import { generationApi } from '../services/generationApi.js';

export const StudioPage = () => {
  const { documentId } = useParams();
  const navigate = useNavigate();

  const [doc, setDoc] = useState(null);
  const [availableDocs, setAvailableDocs] = useState([]);
  const [loading, setLoading] = useState(!!documentId);
  const [title, setTitle] = useState('Untitled Educational Document');
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [content, setContent] = useState('');
  const [learningObjectives, setLearningObjectives] = useState('');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [status, setStatus] = useState('draft');
  const [version, setVersion] = useState(1);

  const [saveStatus, setSaveStatus] = useState('Saved');
  const [errorMessage, setErrorMessage] = useState(null);
  const [conflictWarning, setConflictWarning] = useState(false);

  const [aiAvailable, setAiAvailable] = useState(false);
  const [genConfig, setGenConfig] = useState({
    assessmentTitle: '',
    questionType: 'mcq',
    questionCount: 4,
    typeDistribution: { mcq: 2, debugging: 2 },
    difficulty: 'medium',
    bloomLevel: 'apply',
    targetAudience: 'intermediate',
    programmingLanguage: 'python',
    additionalInstructions: ''
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  const [genStage, setGenStage] = useState(null);
  const [genBatch, setGenBatch] = useState(null);
  const [genQuestions, setGenQuestions] = useState([]);
  const [genWarnings, setGenWarnings] = useState([]);
  const [genError, setGenError] = useState(null);

  const isInitialLoad = useRef(true);
  const isSaving = useRef(false);
  const lastSavedState = useRef('');

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const charCount = content.length;

  useEffect(() => {
    async function init() {
      try {
        const [health, docsRes] = await Promise.all([
          generationApi.checkHealth().catch(() => ({ features: { aiGeneration: false } })),
          documentApi.list({ status: 'all', limit: 50 }).catch(() => ({ documents: [] }))
        ]);
        setAiAvailable(Boolean(health?.features?.aiGeneration));
        setAvailableDocs(docsRes?.documents || []);
      } catch {
      }
    }
    init();
  }, []);

  useEffect(() => {
    async function fetchDoc() {
      if (!documentId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const fetched = await documentApi.getById(documentId);
        setDoc(fetched);
        setTitle(fetched.title || '');
        setSubject(fetched.subject || '');
        setTopic(fetched.topic || '');
        setContent(fetched.content || '');
        setLearningObjectives(fetched.learning_objectives || '');
        setTags(fetched.tags || []);
        setStatus(fetched.status || 'draft');
        setVersion(fetched.version || 1);

        setGenConfig((prev) => ({
          ...prev,
          assessmentTitle: prev.assessmentTitle || `${fetched.title} Assessment`
        }));

        lastSavedState.current = JSON.stringify({
          title: fetched.title,
          subject: fetched.subject,
          topic: fetched.topic,
          content: fetched.content,
          learningObjectives: fetched.learning_objectives,
          tags: fetched.tags,
          status: fetched.status
        });
      } catch (err) {
        setErrorMessage(err.message || 'Failed to load document');
      } finally {
        setLoading(false);
        isInitialLoad.current = false;
      }
    }
    fetchDoc();
  }, [documentId]);

  const saveDocument = useCallback(
    async (isManual = false, overrideStatus = null) => {
      if (isSaving.current) return null;

      const targetStatus = overrideStatus || status;
      const currentState = JSON.stringify({
        title,
        subject,
        topic,
        content,
        learningObjectives,
        tags,
        status: targetStatus
      });

      if (!isManual && currentState === lastSavedState.current) {
        return doc;
      }

      setSaveStatus('Saving');
      setErrorMessage(null);
      isSaving.current = true;

      try {
        if (!doc && !documentId) {
          const created = await documentApi.create({
            title: title.trim() || 'Untitled Educational Document',
            subject,
            topic,
            content,
            learningObjectives,
            tags,
            status: targetStatus
          });
          setDoc(created);
          setVersion(created.version);
          setStatus(created.status);
          lastSavedState.current = JSON.stringify({
            title: created.title,
            subject: created.subject,
            topic: created.topic,
            content: created.content,
            learningObjectives: created.learning_objectives,
            tags: created.tags,
            status: created.status
          });
          setSaveStatus('Saved');
          navigate(`/app/studio/${created.id}`, { replace: true });
          return created;
        } else {
          const currentId = doc ? doc.id : documentId;
          const updated = await documentApi.update(currentId, {
            title: title.trim() || 'Untitled Educational Document',
            subject,
            topic,
            content,
            learningObjectives,
            tags,
            status: targetStatus,
            version
          });
          setDoc(updated);
          setVersion(updated.version);
          setStatus(updated.status);
          setConflictWarning(false);
          lastSavedState.current = JSON.stringify({
            title: updated.title,
            subject: updated.subject,
            topic: updated.topic,
            content: updated.content,
            learningObjectives: updated.learning_objectives,
            tags: updated.tags,
            status: updated.status
          });
          setSaveStatus('Saved');
          return updated;
        }
      } catch (err) {
        if (err.status === 409 || err.code === 'VERSION_CONFLICT') {
          setConflictWarning(true);
          setSaveStatus('Save failed');
          setErrorMessage('Version conflict: this document was modified elsewhere. Your unsaved changes are preserved below.');
        } else {
          setSaveStatus('Save failed');
          setErrorMessage(err.message || 'Failed to save document');
        }
        return null;
      } finally {
        isSaving.current = false;
      }
    },
    [doc, documentId, title, subject, topic, content, learningObjectives, tags, status, version, navigate]
  );

  useEffect(() => {
    if (isInitialLoad.current) {
      if (!documentId) isInitialLoad.current = false;
      return;
    }

    const currentState = JSON.stringify({
      title,
      subject,
      topic,
      content,
      learningObjectives,
      tags,
      status
    });

    if (currentState !== lastSavedState.current) {
      setSaveStatus('Unsaved changes');
      const timer = setTimeout(() => {
        saveDocument(false);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [title, subject, topic, content, learningObjectives, tags, status, saveDocument, documentId]);

  const handleAddTag = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const trimmed = tagInput.trim().replace(/^,+|,+$/g, '');
      if (trimmed && !tags.includes(trimmed) && tags.length < 10) {
        setTags([...tags, trimmed]);
        setTagInput('');
      }
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleMarkReady = () => {
    if (!content.trim()) {
      setErrorMessage('Document must contain educational content before being marked ready.');
      return;
    }
    setStatus('ready');
    saveDocument(true, 'ready');
  };

  const handleGenerate = async () => {
    setGenError(null);
    setGenWarnings([]);
    setGenQuestions([]);
    setGenBatch(null);
    setIsGenerating(true);
    setGenStage('submitting');

    try {
      let activeDoc = doc;
      if (!activeDoc || saveStatus === 'Unsaved changes') {
        activeDoc = await saveDocument(true);
        if (!activeDoc) {
          setIsGenerating(false);
          setGenStage(null);
          return;
        }
      }

      setGenStage('generating');

      const requestId = crypto.randomUUID();
      const payload = {
        documentId: activeDoc.id,
        requestId,
        assessmentTitle: genConfig.assessmentTitle.trim(),
        questionType: genConfig.questionType,
        questionCount: Number(genConfig.questionCount),
        typeDistribution: genConfig.questionType === 'mixed' ? genConfig.typeDistribution : undefined,
        difficulty: genConfig.difficulty,
        bloomLevel: genConfig.bloomLevel,
        targetAudience: genConfig.targetAudience,
        programmingLanguage:
          genConfig.questionType === 'debugging' ||
          (genConfig.questionType === 'mixed' && (genConfig.typeDistribution?.debugging || 0) > 0)
            ? genConfig.programmingLanguage
            : undefined,
        additionalInstructions: genConfig.additionalInstructions
      };

      const res = await generationApi.create(payload);
      setGenBatch(res.batch);
      setGenQuestions(res.questions || []);
      setGenWarnings(res.warnings || []);
      setGenStage(null);
    } catch (err) {
      setGenError(err.message || 'Assessment generation failed.');
      setGenStage(null);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRetry = async () => {
    if (!genBatch?.id) return;
    setIsRetrying(true);
    setGenError(null);
    setGenWarnings([]);
    setGenStage('generating');

    try {
      const res = await generationApi.retry(genBatch.id);
      setGenBatch(res.batch);
      setGenQuestions(res.questions || []);
      setGenWarnings(res.warnings || []);
      setGenStage(null);
    } catch (err) {
      setGenError(err.message || 'Retry failed.');
      setGenStage(null);
    } finally {
      setIsRetrying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <NavLink to="/app/documents">
            <Button variant="ghost" size="sm" className="px-2" title="Return to Document Library">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </NavLink>
          <div>
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              Content Studio
              <Badge variant="auto" size="xs">
                {status}
              </Badge>
            </h2>
            <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
              <span>{saveStatus}</span>
              <span>•</span>
              <span className="font-mono">{wordCount} words</span>
              <span>•</span>
              <span className="font-mono">{charCount} characters</span>
              <span>•</span>
              <span className="font-mono">v{version}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {availableDocs.length > 0 && (
            <div className="w-52 hidden md:block">
              <Select
                value={documentId || doc?.id || ''}
                onChange={(e) => {
                  if (e.target.value) {
                    navigate(`/app/studio/${e.target.value}`);
                  }
                }}
              >
                <option value="">Select saved document...</option>
                {availableDocs.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title}
                  </option>
                ))}
              </Select>
            </div>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={() => saveDocument(true)}
            isLoading={saveStatus === 'Saving'}
            leftIcon={Save}
          >
            Save Draft
          </Button>

          {status !== 'ready' && (
            <Button
              variant="primary"
              size="sm"
              onClick={handleMarkReady}
              leftIcon={CheckCircle2}
            >
              Mark as Ready
            </Button>
          )}
        </div>
      </div>

      {conflictWarning && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-bold block text-amber-200">Version Conflict Detected</span>
            {errorMessage}
          </div>
        </div>
      )}

      {errorMessage && !conflictWarning && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-5">
          <Card className="p-5 space-y-4">
            <CardHeader className="pb-3 mb-1">
              <CardTitle>
                <FileText className="w-4 h-4 text-emerald-400" />
                Educational Source Material
              </CardTitle>
            </CardHeader>

            <Input
              label="Document Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Asynchronous JavaScript & Promises"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Subject / Course"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Web Engineering"
              />

              <Input
                label="Topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Event Loop"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-300">
                Learning Objectives
              </label>
              <textarea
                rows={2}
                className="w-full bg-slate-900/90 text-slate-100 text-xs rounded-lg border border-slate-800 p-2.5 leading-relaxed focus:border-emerald-500 focus:outline-none transition-colors"
                placeholder="What will learners understand or be able to apply after this topic?"
                value={learningObjectives}
                onChange={(e) => setLearningObjectives(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-300">
                Source Content
              </label>
              <textarea
                rows={14}
                className="w-full bg-slate-950/70 text-slate-100 font-mono text-xs rounded-lg border border-slate-800 p-4 leading-relaxed focus:border-emerald-500 focus:outline-none transition-colors resize-y"
                placeholder="Draft lecture notes, programming concept explanations, syllabus summaries, and code snippets here..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-300">
                Tags (Up to 10)
              </label>
              <Input
                placeholder="Add a tag and press Enter..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
              />
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {tags.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-200 border border-slate-700"
                    >
                      <Tag className="w-2.5 h-2.5 text-emerald-400" />
                      {t}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(t)}
                        className="text-slate-400 hover:text-rose-400 ml-1"
                      >
                        &times;
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <GenerationConfig
            config={genConfig}
            onChange={setGenConfig}
            onGenerate={handleGenerate}
            isGenerating={isGenerating}
            aiAvailable={aiAvailable}
            hasUnsavedChanges={saveStatus === 'Unsaved changes' || !doc}
            documentReady={content.trim().length >= 30 && status !== 'archived'}
          />

          <GenerationProgress
            stage={genStage}
            status={genBatch?.status}
            error={genError}
            warnings={genWarnings}
            onRetry={genBatch?.status === 'failed' ? handleRetry : null}
            isRetrying={isRetrying}
          />

          {genQuestions.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-100">
                  Generated Assessment ({genQuestions.length})
                </h3>
                {genBatch?.id && (
                  <NavLink
                    to={`/app/generations/${genBatch.id}`}
                    className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-medium"
                  >
                    Open Full View <ExternalLink className="w-3.5 h-3.5" />
                  </NavLink>
                )}
              </div>

              {genQuestions.map((q, idx) =>
                q.question_type === 'debugging' ? (
                  <DebuggingCard key={q.id || idx} question={q} index={idx} />
                ) : (
                  <MCQCard key={q.id || idx} question={q} index={idx} />
                )
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
