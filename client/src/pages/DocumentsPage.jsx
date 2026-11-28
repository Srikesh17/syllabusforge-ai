import React, { useState, useEffect, useCallback } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  FileText,
  Search,
  Filter,
  Plus,
  Copy,
  Archive,
  RotateCcw,
  Trash2,
  Edit,
  ArrowUpDown,
  Tag,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Badge } from '../components/ui/Badge';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { documentApi } from '../services/documentApi.js';

export const DocumentsPage = () => {
  const navigate = useNavigate();

  const [documents, setDocuments] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [subject, setSubject] = useState('');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('updated_desc');

  const [actionDoc, setActionDoc] = useState(null);
  const [actionType, setActionType] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadDocuments = useCallback(async (pageToLoad = 1) => {
    setLoading(true);
    try {
      const data = await documentApi.list({
        search: debouncedSearch,
        subject,
        status,
        sort,
        page: pageToLoad,
        limit: 12
      });
      setDocuments(data.documents || []);
      setPagination(data.pagination || { page: 1, limit: 12, total: 0, totalPages: 0 });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, subject, status, sort]);

  useEffect(() => {
    loadDocuments(1);
  }, [loadDocuments]);

  const handleDuplicate = async (doc) => {
    try {
      await documentApi.duplicate(doc.id);
      loadDocuments(pagination.page);
    } catch (err) {
      console.error(err);
    }
  };

  const handleArchiveToggle = async () => {
    if (!actionDoc) return;
    setActionLoading(true);
    try {
      const newStatus = actionDoc.status === 'archived' ? 'draft' : 'archived';
      await documentApi.update(actionDoc.id, {
        status: newStatus,
        version: actionDoc.version
      });
      setActionDoc(null);
      setActionType(null);
      loadDocuments(pagination.page);
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!actionDoc) return;
    setActionLoading(true);
    try {
      await documentApi.delete(actionDoc.id);
      setActionDoc(null);
      setActionType(null);
      loadDocuments(pagination.page);
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            Educational Document Library
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage course notes, syllabus modules, and educational source material.
          </p>
        </div>
        <NavLink to="/app/studio">
          <Button variant="primary" size="sm" leftIcon={Plus}>
            New Document
          </Button>
        </NavLink>
      </div>

      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5">
            <Input
              placeholder="Search documents by title, subject, or content..."
              leftIcon={Search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="md:col-span-3">
            <Select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">Active Documents (Draft & Ready)</option>
              <option value="draft">Drafts Only</option>
              <option value="ready">Ready for Assessment</option>
              <option value="archived">Archived Documents</option>
            </Select>
          </div>

          <div className="md:col-span-2">
            <Input
              placeholder="Filter by subject..."
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          <div className="md:col-span-2">
            <Select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="updated_desc">Recently Updated</option>
              <option value="updated_asc">Oldest Updated</option>
              <option value="created_desc">Recently Created</option>
              <option value="created_asc">Oldest Created</option>
              <option value="title_asc">Title (A-Z)</option>
              <option value="title_desc">Title (Z-A)</option>
            </Select>
          </div>
        </div>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
        </div>
      ) : documents.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No documents found"
          description="Create your first educational source document or adjust your search filter."
          actionText="Create Document"
          onAction={() => navigate('/app/studio')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {documents.map((doc) => (
            <Card
              key={doc.id}
              className="flex flex-col justify-between p-5 hover:border-slate-700 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <Badge variant="auto" size="xs">
                    {doc.status}
                  </Badge>
                  <span className="text-[10px] text-slate-400 font-mono">
                    v{doc.version}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-100 line-clamp-1 mb-1">
                  {doc.title}
                </h3>

                <div className="flex items-center gap-2 text-xs text-slate-400 mb-3">
                  {doc.subject && <span className="text-emerald-400">{doc.subject}</span>}
                  {doc.subject && doc.topic && <span>•</span>}
                  {doc.topic && <span className="text-slate-300">{doc.topic}</span>}
                </div>

                <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed mb-4">
                  {doc.content_preview || 'No content drafted yet.'}
                </p>

                {doc.tags && doc.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {doc.tags.map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300"
                      >
                        <Tag className="w-2.5 h-2.5" />
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="text-[11px] text-slate-400">
                  {new Date(doc.updated_at).toLocaleDateString()}
                </span>

                <div className="flex items-center gap-1">
                  <NavLink to={`/app/studio/${doc.id}`}>
                    <Button variant="ghost" size="sm" className="px-2" title="Edit Document">
                      <Edit className="w-4 h-4 text-slate-300" />
                    </Button>
                  </NavLink>

                  <Button
                    variant="ghost"
                    size="sm"
                    className="px-2"
                    title="Duplicate Document"
                    onClick={() => handleDuplicate(doc)}
                  >
                    <Copy className="w-4 h-4 text-slate-400 hover:text-slate-200" />
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    className="px-2"
                    title={doc.status === 'archived' ? 'Restore Document' : 'Archive Document'}
                    onClick={() => {
                      setActionDoc(doc);
                      setActionType('archive');
                    }}
                  >
                    {doc.status === 'archived' ? (
                      <RotateCcw className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Archive className="w-4 h-4 text-amber-400" />
                    )}
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    className="px-2"
                    title="Delete Document"
                    onClick={() => {
                      setActionDoc(doc);
                      setActionType('delete');
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-rose-400 hover:text-rose-300" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-slate-800 text-xs text-slate-400">
          <span>
            Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} documents
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page <= 1}
              onClick={() => loadDocuments(pagination.page - 1)}
            >
              Previous
            </Button>
            <span className="font-mono px-2">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => loadDocuments(pagination.page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {actionType === 'delete' && (
        <ConfirmDialog
          isOpen={!!actionDoc}
          onClose={() => {
            setActionDoc(null);
            setActionType(null);
          }}
          onConfirm={handleDelete}
          title="Delete Educational Document"
          message={`Are you sure you want to permanently delete "${actionDoc?.title}"? This action cannot be undone.`}
          confirmText="Delete Document"
          confirmVariant="danger"
          isLoading={actionLoading}
        />
      )}

      {actionType === 'archive' && (
        <ConfirmDialog
          isOpen={!!actionDoc}
          onClose={() => {
            setActionDoc(null);
            setActionType(null);
          }}
          onConfirm={handleArchiveToggle}
          title={actionDoc?.status === 'archived' ? 'Restore Document' : 'Archive Document'}
          message={
            actionDoc?.status === 'archived'
              ? `Restore "${actionDoc?.title}" back to active drafts?`
              : `Archive "${actionDoc?.title}"? It will be hidden from default active document listings.`
          }
          confirmText={actionDoc?.status === 'archived' ? 'Restore' : 'Archive'}
          confirmVariant="primary"
          isLoading={actionLoading}
        />
      )}
    </div>
  );
};
