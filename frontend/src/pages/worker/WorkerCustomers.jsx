import { useEffect, useState } from 'react';
import { Phone, Mail, MapPin } from 'lucide-react';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/helpers';
import Avatar from '../../components/common/Avatar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

export default function WorkerCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/workers/me/dashboard')
      .then((res) => setCustomers(res.data.data?.customers || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading customers..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">My Customers</h1>
        <p className="text-sm text-slate-500">Customers who have booked your services on WorkConnect.</p>
      </div>

      {customers.length === 0 ? (
        <EmptyState
          title="No customers yet"
          description="Once customers book your services, their history will appear here."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {customers.map((entry) => (
            <div key={entry.customer._id} className="card p-5">
              <div className="flex items-center gap-3">
                <Avatar src={entry.customer.profileImage} name={entry.customer.name} size="md" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{entry.customer.name}</h3>
                  <p className="text-xs text-slate-500">Last booking: {formatDate(entry.lastBookingDate)}</p>
                </div>
              </div>
              <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-slate-400" /> {entry.customer.phone}</p>
                <p className="flex items-center gap-2"><Mail className="h-3.5 w-3.5 text-slate-400" /> {entry.customer.email}</p>
                {entry.customer.city && (
                  <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-slate-400" /> {entry.customer.city}</p>
                )}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <span className="font-semibold text-slate-600">
                  {entry.bookingCount} booking(s) · {entry.completedCount} done
                </span>
                <span className="font-extrabold text-brand-700">
                  {formatCurrency(entry.totalSpent)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
