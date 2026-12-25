import { useEffect, useState } from 'react';
import { Wallet, CheckCircle2, TrendingUp } from 'lucide-react';
import api from '../../services/api';
import { formatCurrency } from '../../utils/helpers';
import StatCard from '../../components/common/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function WorkerEarnings() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/workers/me/dashboard')
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading earnings..." />;

  const monthly = data?.monthlyEarnings || [];
  const maxVal = Math.max(...monthly.map((m) => m.amount), 1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Earnings Overview</h1>
        <p className="text-sm text-slate-500">Revenue tracked from completed jobs on WorkConnect.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Completed Revenue"
          value={formatCurrency(data?.stats?.completedRevenue || 0)}
          icon={Wallet}
          tone="blue"
        />
        <StatCard
          label="Lifetime Worker Total"
          value={formatCurrency(data?.worker?.totalEarnings || 0)}
          icon={TrendingUp}
          tone="violet"
        />
        <StatCard
          label="Completed Jobs"
          value={data?.worker?.completedJobs || 0}
          icon={CheckCircle2}
          tone="emerald"
        />
      </div>

      <div className="card p-6">
        <h2 className="text-lg font-bold text-slate-900">Monthly Completed Earnings</h2>
        {monthly.length === 0 ? (
          <p className="mt-6 text-sm text-slate-500">
            No completed job revenue recorded yet. Complete bookings to see monthly earnings trends.
          </p>
        ) : (
          <div className="mt-6 space-y-4">
            {monthly.map((m) => (
              <div key={m.month} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-700">{m.month}</span>
                  <span className="text-brand-700">{formatCurrency(m.amount)}</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-600 to-accent-600 transition-all"
                    style={{ width: `${Math.max(4, Math.round((m.amount / maxVal) * 100))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
