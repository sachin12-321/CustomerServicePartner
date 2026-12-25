import { useCallback, useEffect, useState } from 'react';
import { Search, Ban, CheckCircle, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../utils/helpers';
import Avatar from '../../components/common/Avatar';
import StatusBadge from '../../components/common/StatusBadge';
import RatingStars from '../../components/common/RatingStars';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function AdminWorkers() {
  const toast = useToast();
  const [workers, setWorkers] = useState([]);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('All');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/workers', {
        params: { ...(q ? { q } : {}), status },
      });
      setWorkers(data.data || []);
    } finally {
      setLoading(false);
    }
  }, [q, status]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const toggleBlock = async (user) => {
    if (!user) return;
    try {
      await api.patch(`/admin/users/${user._id}/block`, { isBlocked: !user.isBlocked });
      toast.success(user.isBlocked ? 'Worker restored.' : 'Worker suspended.');
      load();
    } catch {
      toast.error('Action failed.');
    }
  };

  const removeWorker = async (worker) => {
    if (!window.confirm(`Permanently delete worker "${worker.userId?.name}"?`)) return;
    try {
      await api.delete(`/admin/users/${worker.userId._id}`);
      toast.success('Worker removed.');
      load();
    } catch {
      toast.error('Could not remove worker.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Manage Workers</h1>
          <p className="text-sm text-slate-500">Oversee all service providers across categories and cities.</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              className="input-field pl-9"
              placeholder="Search workers..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <select className="input-field w-36" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="All">All Status</option>
            <option value="Approved">Approved</option>
            <option value="Pending">Pending</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading workers..." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Worker</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Location</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-4 py-3.5">Rating</th>
                <th className="px-4 py-3.5">Verification</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {workers.map((w) => (
                <tr key={w._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar src={w.userId?.profileImage} name={w.userId?.name} size="sm" />
                      <div>
                        <p className="font-semibold text-slate-900">{w.userId?.name}</p>
                        <p className="text-xs text-slate-400">{w.userId?.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-accent-700">{w.category}</td>
                  <td className="px-4 py-3.5 text-slate-600">
                    {w.serviceLocation?.city || w.userId?.city || '—'}
                  </td>
                  <td className="px-4 py-3.5 font-semibold">{formatCurrency(w.servicePrice)}</td>
                  <td className="px-4 py-3.5">
                    <RatingStars rating={w.averageRating} showValue />
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={w.verificationStatus} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        onClick={() => toggleBlock(w.userId)}
                        className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-100"
                        title={w.userId?.isBlocked ? 'Restore' : 'Suspend'}
                      >
                        {w.userId?.isBlocked ? (
                          <CheckCircle className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <Ban className="h-4 w-4 text-amber-600" />
                        )}
                      </button>
                      <button
                        onClick={() => removeWorker(w)}
                        className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                        title="Remove worker"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
