import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatDate } from '../../utils/helpers';
import RatingStars from '../../components/common/RatingStars';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function AdminReports() {
  const toast = useToast();
  const [reports, setReports] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    Promise.all([api.get('/admin/reports'), api.get('/admin/reviews')])
      .then(([repRes, revRes]) => {
        setReports(repRes.data.data);
        setReviews(revRes.data.data || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const deleteReview = async (id) => {
    if (!window.confirm('Remove this review? Worker rating will be recalculated.')) return;
    try {
      await api.delete(`/reviews/${id}`);
      toast.success('Review removed.');
      load();
    } catch {
      toast.error('Failed to delete review.');
    }
  };

  if (loading) return <LoadingSpinner label="Generating reports..." />;
  if (!reports) return null;

  const maxCatRev = Math.max(...(reports.categoryRevenue || []).map((c) => c.revenue), 1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Reports &amp; Analytics</h1>
        <p className="text-sm text-slate-500">Revenue by category, top performers, review moderation, and inquiries.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-lg font-bold text-slate-900">Revenue by Category</h2>
          {(reports.categoryRevenue || []).length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No completed booking revenue yet.</p>
          ) : (
            <div className="mt-5 space-y-4">
              {reports.categoryRevenue.map((c) => (
                <div key={c._id} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-700">{c._id} ({c.jobs} jobs)</span>
                    <span className="text-brand-700">{formatCurrency(c.revenue)}</span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-600 to-accent-600"
                      style={{ width: `${Math.max(4, Math.round((c.revenue / maxCatRev) * 100))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-bold text-slate-900">Top Performing Workers</h2>
          <div className="mt-4 space-y-3">
            {(reports.topWorkers || []).map((w, idx) => (
              <div key={w._id} className="flex items-center justify-between border-b border-slate-100 pb-2.5 last:border-0 text-sm">
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">{w.userId?.name}</p>
                    <p className="text-xs text-slate-500">{w.category} · {w.userId?.city}</p>
                  </div>
                </div>
                <div className="text-right text-xs">
                  <p className="font-bold text-slate-900">{w.completedJobs} jobs</p>
                  <RatingStars rating={w.averageRating} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Review Moderation */}
      <div className="card p-6">
        <h2 className="mb-4 text-lg font-bold text-slate-900">Monitor Reviews ({reviews.length})</h2>
        {reviews.length === 0 ? (
          <p className="text-sm text-slate-500">No reviews posted yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {reviews.map((r) => (
              <div key={r._id} className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">{r.customerId?.name}</span>
                    <span className="text-xs text-slate-400">→</span>
                    <span className="text-xs font-semibold text-accent-600">{r.workerId?.userId?.name}</span>
                    <RatingStars rating={r.rating} />
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{r.comment}</p>
                </div>
                <button
                  onClick={() => deleteReview(r._id)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Contact Messages */}
      {(reports.contactMessages || []).length > 0 && (
        <div className="card p-6">
          <h2 className="mb-4 text-lg font-bold text-slate-900">Contact Inquiries</h2>
          <div className="space-y-3">
            {reports.contactMessages.map((m) => (
              <div key={m._id} className="rounded-xl bg-slate-50 p-4 text-sm">
                <div className="flex flex-wrap justify-between gap-2">
                  <p className="font-bold text-slate-900">{m.subject}</p>
                  <span className="text-xs text-slate-500">{formatDate(m.createdAt)}</span>
                </div>
                <p className="text-xs text-slate-500">{m.name} · {m.email}</p>
                <p className="mt-2 text-xs text-slate-700">{m.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
