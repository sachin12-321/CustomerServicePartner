import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  MessageSquare,
  Star,
  AlertTriangle,
  CreditCard,
  XCircle,
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatDate } from '../../utils/helpers';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Avatar from '../../components/common/Avatar';
import ReviewModal from '../../components/booking/ReviewModal';
import ComplaintModal from '../../components/booking/ComplaintModal';

const STATUS_TABS = ['All', 'Pending', 'Accepted', 'Confirmed', 'In Progress', 'Completed', 'Cancelled'];

export default function CustomerBookings() {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [filterStatus, setFilterStatus] = useState('All');
  const [loading, setLoading] = useState(true);
  const [reviewBooking, setReviewBooking] = useState(null);
  const [complaintBooking, setComplaintBooking] = useState(null);
  const [busyId, setBusyId] = useState('');

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const params = filterStatus !== 'All' ? { status: filterStatus } : {};
      const { data } = await api.get('/bookings/my', { params });
      setBookings(data.data || []);
    } catch {
      toast.error('Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  }, [filterStatus, toast]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    setBusyId(bookingId);
    try {
      await api.patch(`/bookings/${bookingId}/status`, {
        status: 'Cancelled',
        note: 'Cancelled by customer',
      });
      toast.success('Booking cancelled.');
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to cancel booking.');
    } finally {
      setBusyId('');
    }
  };

  const loadRazorpayScript = () =>
    new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handlePay = async (booking) => {
    setBusyId(booking._id);
    try {
      const { data: orderRes } = await api.post('/payments/create-order', {
        bookingId: booking._id,
      });

      if (orderRes.mode === 'dev-fallback') {
        await api.post('/payments/verify', {
          bookingId: booking._id,
          orderId: orderRes.data.orderId,
          devSimulated: true,
        });
        toast.success('Development test payment confirmed! (Configure Razorpay keys for live payments.)');
        fetchBookings();
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded) {
        toast.error('Failed to load Razorpay checkout SDK. Check your connection.');
        return;
      }

      const rzp = new window.Razorpay({
        key: orderRes.data.keyId,
        amount: orderRes.data.amount,
        currency: orderRes.data.currency,
        name: 'WorkConnect',
        description: booking.serviceName,
        order_id: orderRes.data.orderId,
        handler: async (response) => {
          try {
            await api.post('/payments/verify', {
              bookingId: booking._id,
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
              devSimulated: false,
            });
            toast.success('Payment successful!');
            fetchBookings();
          } catch (verifyErr) {
            toast.error(verifyErr.response?.data?.message || 'Payment verification failed.');
          }
        },
        theme: { color: '#2563eb' },
      });
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment initiation failed.');
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Bookings</h1>
          <p className="text-sm text-slate-500">Track status, chat, pay online, or review completed jobs.</p>
        </div>
        <Link to="/find-workers" className="btn-primary">
          Book New Service
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setFilterStatus(tab)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition ${
              filterStatus === tab
                ? 'bg-gradient-to-r from-brand-600 to-accent-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner label="Loading bookings..." />
      ) : bookings.length === 0 ? (
        <EmptyState
          title="No bookings found"
          description={
            filterStatus === 'All'
              ? 'You have not booked any local service yet.'
              : `No bookings with status "${filterStatus}".`
          }
          action={
            <Link to="/find-workers" className="btn-primary">
              Find Workers
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const workerUser = b.workerId?.userId || {};
            const canCancel = ['Pending', 'Accepted', 'Confirmed'].includes(b.status);
            const canPay =
              b.paymentStatus !== 'Paid' && ['Accepted', 'Confirmed', 'In Progress', 'Completed'].includes(b.status);
            const canReview = b.status === 'Completed' && !b.hasReview;

            return (
              <div key={b._id} className="card p-5 sm:p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex items-start gap-3.5">
                    <Avatar src={workerUser.profileImage} name={workerUser.name} size="md" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900">{b.serviceName}</h3>
                        <StatusBadge status={b.status} />
                        <StatusBadge status={b.paymentStatus} />
                      </div>
                      <p className="mt-0.5 text-sm font-medium text-accent-600">
                        {workerUser.name || 'Worker'} · {b.workerId?.category}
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
                      {canPay && (
                        <button
                          disabled={busyId === b._id}
                          onClick={() => handlePay(b)}
                          className="btn-primary px-3 py-1.5 text-xs"
                        >
                          <CreditCard className="h-3.5 w-3.5" /> Pay Now
                        </button>
                      )}
                      {canReview && (
                        <button
                          onClick={() => setReviewBooking(b)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-600"
                        >
                          <Star className="h-3.5 w-3.5" /> Rate &amp; Review
                        </button>
                      )}
                      <button
                        onClick={() => setComplaintBooking(b)}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        <AlertTriangle className="h-3.5 w-3.5" /> Report
                      </button>
                      {canCancel && (
                        <button
                          disabled={busyId === b._id}
                          onClick={() => handleCancel(b._id)}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ReviewModal
        open={Boolean(reviewBooking)}
        onClose={() => setReviewBooking(null)}
        booking={reviewBooking}
        onSubmitted={fetchBookings}
      />
      <ComplaintModal
        open={Boolean(complaintBooking)}
        onClose={() => setComplaintBooking(null)}
        booking={complaintBooking}
      />
    </div>
  );
}
