import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  MessageSquare,
  Check,
  X,
  Play,
  CheckCircle2,
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatDate } from '../../utils/helpers';
import StatusBadge from '../../components/common/StatusBadge';
import Avatar from '../../components/common/Avatar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const TABS = ['All', 'Pending', 'Accepted', 'Confirmed', 'In Progress', 'Completed', 'Rejected', 'Cancelled'];

export default function WorkerBookings() {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const params = statusFilter !== 'All' ? { status: statusFilter } : {};
      const { data } = await api.get('/bookings/my', { params });
      setBookings(data.data || []);
    } catch {
      toast.error('Unable to load booking requests.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, toast]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const updateStatus = async (bookingId, status, note = '') => {
    setBusyId(bookingId);
    try {
      await api.patch(`/bookings/${bookingId}/status`, { status, note });
      toast.success(`Booking marked as ${status}.`);
      loadBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Status update failed.');
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Booking Requests</h1>
        <p className="text-sm text-slate-500">Accept or reject incoming requests and update job progress.</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setStatusFilter(tab)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition ${
              statusFilter === tab
                ? 'bg-gradient-to-r from-brand-600 to-accent-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner label="Loading requests..." />
      ) : bookings.length === 0 ? (
        <EmptyState
          title="No booking requests"
          description="Incoming customer bookings will appear here."
        />
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div key={b._id} className="card p-5 sm:p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex items-start gap-3.5">
                  <Avatar
                    src={b.customerId?.profileImage}
                    name={b.customerId?.name || 'Customer'}
                    size="md"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">{b.serviceName}</h3>
                      <StatusBadge status={b.status} />
                      <StatusBadge status={b.paymentStatus} />
                    </div>
                    <p className="mt-0.5 text-sm font-medium text-brand-700">
                      {b.customerId?.name} · {b.customerId?.phone}
                    </p>
                    <p className="mt-2 text-sm text-slate-600">{b.description}</p>
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" /> {formatDate(b.date)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" /> {b.time}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" /> {b.address}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-start gap-3 lg:items-end">
                  <p className="text-2xl font-extrabold text-slate-900">
                    {formatCurrency(b.totalPrice)}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      to={`/messages?bookingId=${b._id}`}
                      className="btn-secondary px-3 py-1.5 text-xs"
                    >
                      <MessageSquare className="h-3.5 w-3.5" /> Chat
                    </Link>

                    {b.status === 'Pending' && (
                      <>
                        <button
                          disabled={busyId === b._id}
                          onClick={() => updateStatus(b._id, 'Accepted', 'Accepted by worker')}
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <Check className="h-3.5 w-3.5" /> Accept
                        </button>
                        <button
                          disabled={busyId === b._id}
                          onClick={() => updateStatus(b._id, 'Rejected', 'Unavailable for this slot')}
                          className="btn-danger px-3 py-1.5 text-xs"
                        >
                          <X className="h-3.5 w-3.5" /> Reject
                        </button>
                      </>
                    )}

                    {['Accepted', 'Confirmed'].includes(b.status) && (
                      <button
                        disabled={busyId === b._id}
                        onClick={() => updateStatus(b._id, 'In Progress', 'Work started')}
                        className="btn-primary px-3 py-1.5 text-xs"
                      >
                        <Play className="h-3.5 w-3.5" /> Start Job
                      </button>
                    )}

                    {['Accepted', 'Confirmed', 'In Progress'].includes(b.status) && (
                      <button
                        disabled={busyId === b._id}
                        onClick={() => updateStatus(b._id, 'Completed', 'Job completed successfully')}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Mark Completed
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
