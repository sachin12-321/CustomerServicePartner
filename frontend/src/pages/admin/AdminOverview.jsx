import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Briefcase,
  ShieldAlert,
  CalendarCheck,
  Wallet,
  AlertTriangle,
  Star,
  Layers,
  ArrowRight,
} from 'lucide-react';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/helpers';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function AdminOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/overview')
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading platform overview..." />;
  if (!data) return null;

  const { stats, recentBookings, recentComplaints, workersByCategory } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Admin Overview</h1>
        <p className="text-sm text-slate-500">Monitor users, verifications, bookings, revenue, and platform health.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Customers" value={stats.totalCustomers} icon={Users} tone="blue" />
        <StatCard
          label="Workers"
          value={stats.totalWorkers}
          hint={`${stats.approvedWorkers} verified`}
          icon={Briefcase}
          tone="violet"
        />
        <StatCard
          label="Pending Verifications"
          value={stats.pendingVerifications}
          icon={ShieldAlert}
          tone="amber"
        />
        <StatCard
          label="Total Bookings"
          value={stats.totalBookings}
          hint={`${stats.completedBookings} completed`}
          icon={CalendarCheck}
          tone="emerald"
        />
        <StatCard
          label="Completed Revenue"
          value={formatCurrency(stats.totalRevenue)}
          icon={Wallet}
          tone="blue"
        />
        <StatCard label="Open Complaints" value={stats.openComplaints} icon={AlertTriangle} tone="rose" />
        <StatCard label="Service Categories" value={stats.totalServices} icon={Layers} tone="violet" />
        <StatCard label="Reviews Posted" value={stats.totalReviews} icon={Star} tone="amber" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Recent Bookings</h2>
            <Link to="/admin/bookings" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead className="border-b border-slate-100 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-2.5 pr-3">Service</th>
                  <th className="py-2.5 pr-3">Customer</th>
                  <th className="py-2.5 pr-3">Worker</th>
                  <th className="py-2.5 pr-3">Date</th>
                  <th className="py-2.5 pr-3">Amount</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentBookings.map((b) => (
                  <tr key={b._id}>
                    <td className="py-2.5 pr-3 font-semibold text-slate-900">{b.serviceName}</td>
                    <td className="py-2.5 pr-3 text-slate-600">{b.customerId?.name}</td>
                    <td className="py-2.5 pr-3 text-slate-600">{b.workerId?.userId?.name}</td>
                    <td className="py-2.5 pr-3 text-slate-500">{formatDate(b.date)}</td>
                    <td className="py-2.5 pr-3 font-semibold">{formatCurrency(b.totalPrice)}</td>
                    <td className="py-2.5"><StatusBadge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="mb-4 text-lg font-bold text-slate-900">Workers by Category</h2>
            <div className="space-y-3">
              {workersByCategory.map((c) => (
                <div key={c._id} className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">{c._id}</span>
                  <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700">
                    {c.count}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Recent Complaints</h2>
              <Link to="/admin/complaints" className="text-xs font-semibold text-brand-600 hover:underline">
                Manage
              </Link>
            </div>
            {recentComplaints.length === 0 ? (
              <p className="text-xs text-slate-500">No complaints filed.</p>
            ) : (
              <div className="space-y-2.5">
                {recentComplaints.map((c) => (
                  <div key={c._id} className="rounded-xl bg-slate-50 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-bold text-slate-900">{c.subject}</p>
                      <StatusBadge status={c.status} />
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500">{c.userId?.name}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
