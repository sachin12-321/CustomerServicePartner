import { useCallback, useEffect, useState } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/helpers';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

export default function AdminComplaints() {
  const toast = useToast();
  const [complaints, setComplaints] = useState([]);
  const [status, setStatus] = useState('All');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/complaints', { params: { status } });
      setComplaints(data.data || []);
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  const update = async (id, nextStatus) => {
    const adminNotes = window.prompt(`Add note for marking "${nextStatus}":`) || '';
    try {
      await api.patch(`/admin/complaints/${id}`, { status: nextStatus, adminNotes });
      toast.success(`Complaint marked as ${nextStatus}.`);
      load();
    } catch {
      toast.error('Failed to update complaint.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Complaints &amp; Support</h1>
          <p className="text-sm text-slate-500">Review and resolve user issues efficiently.</p>
        </div>
        <select className="input-field w-40" value={status} onChange={(e) => setStatus(e.target.value)}>
          {['All', 'Open', 'In Review', 'Resolved', 'Dismissed'].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading complaints..." />
      ) : complaints.length === 0 ? (
        <EmptyState title="No complaints found" description="Great news — no issues in this queue." />
      ) : (
        <div className="space-y-4">
          {complaints.map((c) => (
            <div key={c._id} className="card space-y-3 p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900">{c.subject}</h3>
                  <p className="text-xs text-slate-500">
                    Filed by {c.userId?.name} ({c.userId?.role}) · {formatDate(c.createdAt)}
                    {c.bookingId ? ` · Booking: ${c.bookingId.serviceName}` : ''}
                  </p>
                </div>
                <StatusBadge status={c.status} />
              </div>
              <p className="text-sm text-slate-700">{c.description}</p>
              {c.adminNotes && (
                <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
                  <strong>Admin note:</strong> {c.adminNotes}
                </p>
              )}
              <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                <button
                  onClick={() => update(c._id, 'In Review')}
                  className="btn-secondary px-3 py-1.5 text-xs"
                >
                  Mark In Review
                </button>
                <button
                  onClick={() => update(c._id, 'Resolved')}
                  className="inline-flex items-center rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  Resolve
                </button>
                <button
                  onClick={() => update(c._id, 'Dismissed')}
                  className="btn-danger px-3 py-1.5 text-xs"
                >
                  Dismiss
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
