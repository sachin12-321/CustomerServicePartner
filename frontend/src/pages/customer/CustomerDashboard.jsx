import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  Clock,
  CheckCircle2,
  Star,
  Search,
  MessageSquare,
  ArrowRight,
} from 'lucide-react';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/helpers';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

export default function CustomerDashboard() {
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/bookings/my'), api.get('/reviews/my')])
      .then(([bRes, rRes]) => {
        setBookings(bRes.data.data || []);
        setReviews(rRes.data.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading your dashboard..." />;

  const active = bookings.filter((b) =>
    ['Pending', 'Accepted', 'Confirmed', 'In Progress'].includes(b.status)
  ).length;
  const completed = bookings.filter((b) => b.status === 'Completed').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Customer Dashboard</h1>
          <p className="text-sm text-slate-500">Track bookings, chat with workers, and manage reviews.</p>
        </div>
        <Link to="/find-workers" className="btn-primary">
          <Search className="h-4 w-4" /> Find a Worker
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Bookings" value={bookings.length} icon={CalendarCheck} tone="blue" />
        <StatCard label="Active Requests" value={active} icon={Clock} tone="amber" />
        <StatCard label="Completed Jobs" value={completed} icon={CheckCircle2} tone="emerald" />
        <StatCard label="Reviews Given" value={reviews.length} icon={Star} tone="violet" />
      </div>

      <div className="card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Recent Bookings</h2>
          <Link
            to="/customer/bookings"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
          >
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {bookings.length === 0 ? (
          <EmptyState
            title="No bookings yet"
            description="Find a trusted electrician, plumber, cleaner, or technician near you."
            action={
              <Link to="/find-workers" className="btn-primary">
                Browse Workers
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-slate-100 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-3 pr-4">Service</th>
                  <th className="py-3 pr-4">Worker</th>
                  <th className="py-3 pr-4">Date &amp; Time</th>
                  <th className="py-3 pr-4">Price</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Chat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.slice(0, 5).map((b) => (
                  <tr key={b._id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-semibold text-slate-900">{b.serviceName}</td>
                    <td className="py-3 pr-4 text-slate-600">
                      {b.workerId?.userId?.name || 'Worker'}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">
                      {formatDate(b.date)} · {b.time}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-slate-900">
                      {formatCurrency(b.totalPrice)}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={b.status} />
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        to={`/messages?bookingId=${b._id}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                      >
                        <MessageSquare className="h-3.5 w-3.5" /> Chat
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
