import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, FolderKanban, Trash2, ArrowRight, CheckCircle2, FileText } from 'lucide-react';
import { assessmentApi } from '../services/assessmentApi';

export const AssessmentsPage = () => {
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    subject: '',
    targetAudience: '',
    instructions: ''
  });
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const loadAssessments = async () => {
    setLoading(true);
    try {
      const data = await assessmentApi.list();
      setAssessments(data.assessments || []);
    } catch (err) {
      setError(err.message || 'Failed to load assessments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssessments();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (form.title.trim().length < 3) {
      setError('Title must be at least 3 characters.');
      return;
    }
    setCreating(true);
    setError('');
    try {
      const res = await assessmentApi.create(form);
      setShowCreate(false);
      navigate(`/app/assessments/${res.assessment.id}`);
    } catch (err) {
      setError(err.message || 'Failed to create assessment.');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this assessment collection?')) return;
    try {
      await assessmentApi.remove(id);
      await loadAssessments();
    } catch (err) {
      setError(err.message || 'Failed to delete assessment.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Approved Assessments</h2>
          <p className="text-sm text-slate-500">
            Assemble human-approved questions into curated assessments, publish immutable versions, and export.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-slate-900 text-xs font-bold"
        >
          <Plus className="w-4 h-4" />
          New Assessment
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
          {error}
        </div>
      )}

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="p-5 rounded-xl bg-white border border-stone-200 space-y-4"
        >
          <div className="text-sm font-bold text-slate-900">Create Assessment Collection</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Assessment Title *"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="px-3 py-2 rounded-lg bg-white border border-stone-200 text-sm text-slate-900"
              required
            />
            <input
              type="text"
              placeholder="Subject"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="px-3 py-2 rounded-lg bg-white border border-stone-200 text-sm text-slate-900"
            />
            <input
              type="text"
              placeholder="Target Audience"
              value={form.targetAudience}
              onChange={(e) => setForm({ ...form, targetAudience: e.target.value })}
              className="px-3 py-2 rounded-lg bg-white border border-stone-200 text-sm text-slate-900"
            />
            <input
              type="text"
              placeholder="Short description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="px-3 py-2 rounded-lg bg-white border border-stone-200 text-sm text-slate-900"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Student instructions..."
            value={form.instructions}
            onChange={(e) => setForm({ ...form, instructions: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-white border border-stone-200 text-sm text-slate-900"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="px-4 py-2 rounded-lg text-xs text-slate-700 hover:bg-stone-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-slate-900 text-xs font-bold"
            >
              {creating ? 'Creating...' : 'Create & Open Builder'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="p-8 text-center text-sm text-slate-500">Loading assessments...</div>
      ) : assessments.length === 0 ? (
        <div className="p-10 rounded-xl bg-white border border-stone-200 text-center space-y-3">
          <FolderKanban className="w-10 h-10 text-slate-500 mx-auto" />
          <div className="text-sm font-medium text-slate-800">No assessments created yet</div>
          <p className="text-xs text-slate-500">
            Approve questions in the Human Review Queue, then combine them into a publishable assessment.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {assessments.map((item) => (
            <div
              key={item.id}
              className="p-5 rounded-xl bg-white border border-stone-200 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border capitalize ${
                      item.status === 'published'
                        ? 'bg-indigo-600/10 text-indigo-700 border-indigo-500/30'
                        : 'bg-stone-100 text-slate-700 border-stone-300'
                    }`}
                  >
                    {item.status}
                  </span>
                  {item.latest_published_version > 0 && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-indigo-600">
                      <CheckCircle2 className="w-3 h-3" />
                      v{item.latest_published_version}
                    </span>
                  )}
                </div>
                <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                {item.description && (
                  <p className="text-xs text-slate-500 line-clamp-2">{item.description}</p>
                )}
                <div className="flex flex-wrap gap-3 text-xs text-slate-500 pt-1">
                  <span className="inline-flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5" />
                    {item.item_count} question(s)
                  </span>
                  <span>{Number(item.total_marks || 0)} marks</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-stone-100"
                  title="Delete assessment"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <Link
                  to={`/app/assessments/${item.id}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-indigo-600 hover:text-slate-900 text-xs font-semibold text-slate-900 transition-colors"
                >
                  Open Builder
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
