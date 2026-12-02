import React, { useState, useEffect, useCallback } from 'react';
import { NavLink } from 'react-router-dom';
import {
  History,
  Search,
  Sparkles,
  Loader2,
  RotateCcw,
  ExternalLink,
  Clock
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { generationApi } from '../services/generationApi.js';

export const GenerationHistoryPage = () => {
  const [batches, setBatches] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [retryingId, setRetryingId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadBatches = useCallback(
    async (pageToLoad = 1) => {
      setLoading(true);
      try {
        const data = await generationApi.list({
          search: debouncedSearch,
          status,
          page: pageToLoad,
          limit: 12
        });
        setBatches(data.batches || []);
        setPagination(data.pagination || { page: 1, limit: 12, total: 0, totalPages: 0 });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    },
    [debouncedSearch, status]
  );

  useEffect(() => {
    loadBatches(1);
  }, [loadBatches]);

  const handleRetry = async (batchId) => {
    setRetryingId(batchId);
    try {
      await generationApi.retry(batchId);
      loadBatches(pagination.page);
    } catch (err) {
      console.error(err);
    } finally {
      setRetryingId(null);
    }
  };

  const getStatusBadgeVariant = (s) => {
    switch (s) {
      case 'completed':
        return 'emerald';
      case 'insufficient_source':
        return 'amber';
      case 'failed':
        return 'rose';
      default:
        return 'sky';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            Generation History
            <Badge variant="emerald" size="xs">
              {pagination.total} Batches
            </Badge>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Track assessment generation batches, source document snapshots, and completion statuses.
          </p>
        </div>

        <NavLink to="/app/studio">
          <Button variant="primary" size="sm" leftIcon={Sparkles}>
            New Generation
          </Button>
        </NavLink>
      </div>

      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8">
            <Input
              placeholder="Search by assessment title or source document..."
              leftIcon={Search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="md:col-span-4">
            <Select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">All Statuses</option>
              <option value="completed">Completed</option>
              <option value="insufficient_source">Insufficient Source</option>
              <option value="failed">Failed</option>
              <option value="processing">Processing</option>
            </Select>
          </div>
        </div>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
        </div>
      ) : batches.length === 0 ? (
        <EmptyState
          icon={History}
          title="No generation history yet"
          description="Select an educational document in Content Studio to generate your first assessment batch."
          actionText="Open Content Studio"
          onAction={() => (window.location.href = '/app/studio')}
        />
      ) : (
        <div className="space-y-3">
          {batches.map((b) => (
            <Card key={b.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-bold text-slate-100">{b.assessment_title}</h3>
                  <Badge variant={getStatusBadgeVariant(b.status)} size="xs">
                    {b.status.replace('_', ' ')}
                  </Badge>
                  {b.configuration?.difficulty && (
                    <Badge variant="default" size="xs">
                      {b.configuration.difficulty}
                    </Badge>
                  )}
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-400 flex-wrap">
                  <span>
                    Source: <strong className="text-slate-300">{b.document_title || 'Deleted document'}</strong> (v{b.document_version})
                  </span>
                  <span>•</span>
                  <span>
                    Questions: <strong className="text-emerald-400">{b.generated_count}</strong> / {b.requested_count}
                  </span>
                  {b.latency_ms && (
                    <>
                      <span>•</span>
                      <span className="flex items-center gap-1 font-mono text-[11px]">
                        <Clock className="w-3 h-3" /> {(b.latency_ms / 1000).toFixed(1)}s
                      </span>
                    </>
                  )}
                  <span>•</span>
                  <span>{new Date(b.created_at).toLocaleString()}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {b.status === 'failed' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRetry(b.id)}
                    isLoading={retryingId === b.id}
                    leftIcon={RotateCcw}
                  >
                    Retry
                  </Button>
                )}

                <NavLink to={`/app/generations/${b.id}`}>
                  <Button variant="secondary" size="sm" rightIcon={ExternalLink}>
                    View Assessment
                  </Button>
                </NavLink>
              </div>
            </Card>
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-slate-800 text-xs text-slate-400">
          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page <= 1}
              onClick={() => loadBatches(pagination.page - 1)}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => loadBatches(pagination.page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
