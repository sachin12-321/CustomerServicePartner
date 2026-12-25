import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, MapPin, FileText, IndianRupee } from 'lucide-react';
import Modal from '../common/Modal';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../utils/helpers';

const TIME_SLOTS = [
  '08:00', '09:00', '09:30', '10:00', '10:30', '11:00',
  '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00',
];

export default function BookingModal({ open, onClose, worker, bookedSlots = [], onBooked }) {
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const offeredServices = worker?.servicesOffered?.length
    ? worker.servicesOffered
    : worker?.categoryId
    ? [
        {
          serviceId: worker.categoryId._id || worker.categoryId,
          title: `${worker.category} Standard Service`,
          price: worker.servicePrice || 299,
        },
      ]
    : [];

  const todayStr = new Date().toISOString().slice(0, 10);

  const [serviceChoice, setServiceChoice] = useState(0);
  const [date, setDate] = useState(todayStr);
  const [time, setTime] = useState('10:00');
  const [address, setAddress] = useState(user?.address || '');
  const [city, setCity] = useState(user?.city || worker?.serviceLocation?.city || '');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.address && !address) setAddress(user.address);
    if (user?.city && !city) setCity(user.city);
  }, [user, address, city]);

  if (!worker) return null;

  const selectedOffering = offeredServices[serviceChoice] || offeredServices[0];
  const bookedTimesForDate = new Set(
    bookedSlots.filter((s) => s.date === date).map((s) => s.time)
  );
  const isDateBlocked = worker.availability?.blockedDates?.includes(date);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isAuthenticated) {
      toast.info('Please log in as a customer to book this worker.');
      onClose();
      navigate('/login', { state: { from: `/workers/${worker._id}?book=1` } });
      return;
    }
    if (user.role !== 'customer') {
      setError('Only customer accounts can create bookings.');
      return;
    }
    if (!selectedOffering?.serviceId) {
      setError('This worker has not configured a bookable service category yet.');
      return;
    }
    if (isDateBlocked) {
      setError('Worker is unavailable on this date. Please pick another date.');
      return;
    }
    if (bookedTimesForDate.has(time)) {
      setError('This time slot is already taken. Please select a free slot.');
      return;
    }

    setSubmitting(true);
    try {
      const sid = selectedOffering.serviceId._id || selectedOffering.serviceId;
      const { data } = await api.post('/bookings', {
        workerId: worker._id,
        serviceId: sid,
        serviceName: selectedOffering.title,
        description,
        date,
        time,
        address,
        city,
      });
      toast.success('Booking request submitted successfully!');
      onBooked?.(data.data);
      onClose();
      navigate('/customer/bookings');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to complete booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Book ${worker.userId?.name || 'Worker'}`}
      subtitle={`${worker.category} · ${worker.serviceLocation?.city || 'Local Service'}`}
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div>
          <label className="label-text">Select Service</label>
          <select
            className="input-field"
            value={serviceChoice}
            onChange={(e) => setServiceChoice(Number(e.target.value))}
          >
            {offeredServices.map((s, idx) => (
              <option key={idx} value={idx}>
                {s.title} — {formatCurrency(s.price)}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-brand-600" /> Preferred Date
            </label>
            <input
              type="date"
              min={todayStr}
              className="input-field"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
            {isDateBlocked && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                Worker is unavailable on this date.
              </p>
            )}
          </div>
          <div>
            <label className="label-text flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-brand-600" /> Preferred Time
            </label>
            <select
              className="input-field"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
            >
              {TIME_SLOTS.map((slot) => {
                const taken = bookedTimesForDate.has(slot);
                return (
                  <option key={slot} value={slot} disabled={taken}>
                    {slot} {taken ? '(Booked)' : ''}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label-text flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-brand-600" /> Service Address
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="House/Flat no., Street, Landmark"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
              minLength={5}
            />
          </div>
          <div>
            <label className="label-text">City</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g. Bengaluru"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>
          <div className="flex flex-col justify-end">
            <div className="flex items-center justify-between rounded-xl bg-brand-50 px-4 py-2.5">
              <span className="text-xs font-semibold text-brand-700">Estimated Total</span>
              <span className="inline-flex items-center text-base font-extrabold text-brand-900">
                <IndianRupee className="h-4 w-4" />
                {Number(selectedOffering?.price || worker.servicePrice || 0).toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>

        <div>
          <label className="label-text flex items-center gap-1.5">
            <FileText className="h-4 w-4 text-brand-600" /> Describe the Problem
          </label>
          <textarea
            rows={3}
            className="input-field"
            placeholder="Share details about the issue, appliance brand, or specific requirements..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            minLength={5}
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? 'Submitting...' : 'Confirm Booking Request'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
