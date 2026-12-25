import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  Wallet,
  Star,
  CheckCircle2,
  ShieldAlert,
  BadgeCheck,
  ArrowRight,
  MessageSquare,
} from 'lucide-react';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/helpers';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import RatingStars from '../../components/common/RatingStars';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

export default function WorkerDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/workers/me/dashboard')
      .then((res) => setData(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading worker dashboard..." />;
  if (!data) {
    return (
      <EmptyState
        title="Worker profile unavailable"
        description="Please complete your worker profile or contact support."
      />
    );
  }

  const { stats, recentBookings, reviews, worker } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900">Worker Dashboard</h1>
            {stats.verificationStatus === 'Approved' ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700">
                <BadgeCheck className="h-3.5 w-3.5" /> Verified
              </span>
            ) : (
              <StatusBadge status={stats.verificationStatus} />
            )}
          </div>
          <p className="text-sm text-slate-500">
            {worker.category} · Manage requests, earnings, and customer reviews.
          </p>
        </div>
        <Link to="/worker/bookings" className="btn-primary">
          View Booking Requests ({stats.pending})
        </Link>
      </div>

      {stats.verificationStatus === 'Pending' && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="font-bold">Verification Pending</p>
            <p className="mt-0.5 text-xs text-amber-800">
              Complete your profile photo, skills, and service locations so an admin can verify your account and display the trusted badge.
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Pending Requests" value={stats.pending} icon={CalendarCheck} tone="amber" />
        <StatCard label="Completed Jobs" value={stats.completed} icon={CheckCircle2} tone="emerald" />
        <StatCard
          label="Total Earnings"
          value={formatCurrency(stats.completedRevenue || worker.totalEarnings)}
          icon={Wallet}
          tone="blue"
        />
        <StatCard
          label="Average Rating"
          value={stats.averageRating ? stats.averageRating.toFixed(1) : 'New'}
          hint={`${stats.reviewCount || 0} review(s)`}
          icon={Star}
          tone="violet"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Recent Booking Requests</h2>
            <Link
              to="/worker/bookings"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
            >
              Manage all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentBookings.length === 0 ? (
            <EmptyState
              title="No bookings yet"
              description="Make sure your availability is turned ON and your pricing is updated."
            />
          ) : (
            <div className="space-y-3">
              {recentBookings.map((b) => (
                <div
                  key={b._id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-slate-900">{b.serviceName}</p>
                      <StatusBadge status={b.status} />
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {b.customerId?.name} · {formatDate(b.date)} at {b.time}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-slate-900">
                      {formatCurrency(b.totalPrice)}
                    </span>
                    <Link
                      to={`/messages?bookingId=${b._id}`}
                      className="rounded-lg bg-white p-2 text-brand-600 shadow-sm hover:bg-brand-50"
                    >
                      <MessageSquare className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6">
          <h2 className="mb-4 text-lg font-bold text-slate-900">Recent Reviews</h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-slate-500">No customer reviews received yet.</p>
          ) : (
            <div className="space-y-4">
              {reviews.slice(0, 4).map((r) => (
                <div key={r._id} className="border-b border-slate-100 pb-3 last:border-0">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-slate-900">{r.customerId?.name}</p>
                    <RatingStars rating={r.rating} />
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
