import { useCallback, useEffect, useState } from 'react';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/helpers';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [status, setStatus] = useState('All');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/bookings', { params: { status } });
      setBookings(data.data || []);
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Manage Bookings</h1>
          <p className="text-sm text-slate-500">Monitor all bookings across the platform.</p>
        </div>
        <select className="input-field w-44" value={status} onChange={(e) => setStatus(e.target.value)}>
          {['All', 'Pending', 'Accepted', 'Confirmed', 'In Progress', 'Completed', 'Rejected', 'Cancelled'].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading bookings..." />
      ) : bookings.length === 0 ? (
        <EmptyState title="No bookings found" description="No bookings match this status filter." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Service</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Worker</th>
                <th className="px-4 py-3.5">Schedule</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-4 py-3.5">Payment</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((b) => (
                <tr key={b._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-semibold text-slate-900">{b.serviceName}</td>
                  <td className="px-4 py-3.5 text-slate-600">{b.customerId?.name}</td>
                  <td className="px-4 py-3.5 text-slate-600">{b.workerId?.userId?.name}</td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">
                    {formatDate(b.date)} · {b.time}
                  </td>
                  <td className="px-4 py-3.5 font-semibold">{formatCurrency(b.totalPrice)}</td>
                  <td className="px-4 py-3.5"><StatusBadge status={b.paymentStatus} /></td>
                  <td className="px-5 py-3.5"><StatusBadge status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
