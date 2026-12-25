import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  BadgeCheck,
  MapPin,
  Briefcase,
  Clock,
  Calendar,
  ArrowLeft,
  CheckCircle2,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/helpers';
import Avatar from '../../components/common/Avatar';
import RatingStars from '../../components/common/RatingStars';
import StatusBadge from '../../components/common/StatusBadge';
import MapView from '../../components/common/MapView';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import BookingModal from '../../components/booking/BookingModal';

export default function WorkerDetailsPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [worker, setWorker] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingOpen, setBookingOpen] = useState(searchParams.get('book') === '1');

  useEffect(() => {
    setLoading(true);
    api
      .get(`/workers/${id}`)
      .then((res) => {
        setWorker(res.data.data.worker);
        setReviews(res.data.data.reviews || []);
        setBookedSlots(res.data.data.bookedSlots || []);
      })
      .catch(() => setError('Worker profile not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner fullScreen label="Loading worker profile..." />;
  if (error || !worker) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          title="Worker Not Found"
          description={error || 'This profile may have been removed.'}
          action={
            <Link to="/find-workers" className="btn-primary">
              Browse Workers
            </Link>
          }
        />
      </div>
    );
  }

  const user = worker.userId || {};
  const locationText = [
    worker.serviceLocation?.locality,
    worker.serviceLocation?.city,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="min-h-screen bg-slate-50/50 py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/find-workers"
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-600"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Find Workers
        </Link>

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          {/* Left Column */}
          <div className="space-y-6">
            {/* Profile Hero Card */}
            <div className="card p-6 sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <Avatar src={user.profileImage} name={user.name} size="xl" />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                      {user.name}
                    </h1>
                    {worker.verificationStatus === 'Approved' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700">
                        <BadgeCheck className="h-4 w-4" /> Verified Pro
                      </span>
                    ) : (
                      <StatusBadge status={worker.verificationStatus} />
                    )}
                  </div>
                  <p className="mt-1 text-base font-semibold text-accent-600">
                    {worker.category}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-slate-600">
                    <RatingStars
                      rating={worker.averageRating}
                      showValue
                      count={worker.reviewCount}
                    />
                    <span className="inline-flex items-center gap-1">
                      <Briefcase className="h-4 w-4 text-slate-400" />
                      {worker.experience || 0} yrs experience
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      {worker.completedJobs || 0} jobs completed
                    </span>
                  </div>
                  <p className="mt-3 flex items-center gap-1.5 text-sm text-slate-600">
                    <MapPin className="h-4 w-4 text-brand-600" />
                    {locationText || user.city || 'Location flexible'}
                  </p>
                </div>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-5">
                <h2 className="text-base font-bold text-slate-900">About</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {worker.description || 'Skilled local professional committed to quality service.'}
                </p>
              </div>

              {worker.skills?.length > 0 && (
                <div className="mt-5">
                  <h3 className="text-sm font-bold text-slate-900">Skills &amp; Specialties</h3>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {worker.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-gradient-to-r from-brand-50 to-accent-50 px-3 py-1 text-xs font-semibold text-brand-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Services & Pricing */}
            <div className="card p-6">
              <h2 className="text-lg font-bold text-slate-900">Services &amp; Pricing</h2>
              <div className="mt-4 divide-y divide-slate-100">
                {(worker.servicesOffered?.length
                  ? worker.servicesOffered
                  : [
                      {
                        _id: 'default',
                        title: `${worker.category} Standard Inspection & Service`,
                        price: worker.servicePrice,
                        description: 'Standard doorstep visit and diagnosis.',
                      },
                    ]
                ).map((item) => (
                  <div key={item._id} className="flex items-start justify-between gap-4 py-4">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                      {item.description && (
                        <p className="mt-0.5 text-xs text-slate-500">{item.description}</p>
                      )}
                    </div>
                    <span className="shrink-0 text-base font-extrabold text-brand-700">
                      {formatCurrency(item.price)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Service Area Map */}
            <div className="card p-6">
              <h2 className="mb-3 text-lg font-bold text-slate-900">Service Location</h2>
              <MapView
                address={worker.serviceLocation?.address}
                city={worker.serviceLocation?.city}
                locality={worker.serviceLocation?.locality}
                lat={worker.serviceLocation?.coordinates?.lat}
                lng={worker.serviceLocation?.coordinates?.lng}
              />
            </div>

            {/* Reviews */}
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">
                  Customer Reviews ({reviews.length})
                </h2>
                <RatingStars rating={worker.averageRating} showValue />
              </div>

              {reviews.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">
                  No reviews yet. Be the first customer to rate after booking!
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  {reviews.map((rev) => (
                    <div
                      key={rev._id}
                      className="rounded-xl border border-slate-100 bg-slate-50/60 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <Avatar
                            src={rev.customerId?.profileImage}
                            name={rev.customerId?.name || 'Customer'}
                            size="sm"
                          />
                          <div>
                            <p className="text-sm font-bold text-slate-900">
                              {rev.customerId?.name || 'Customer'}
                            </p>
                            <p className="text-xs text-slate-500">
                              {formatDate(rev.createdAt)}
                            </p>
                          </div>
                        </div>
                        <RatingStars rating={rev.rating} />
                      </div>
                      <p className="mt-3 text-sm text-slate-700">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column Sticky Booking Panel */}
          <aside className="space-y-4">
            <div className="card sticky top-20 p-6">
              <div className="flex items-end justify-between border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-medium text-slate-500">Starting Price</p>
                  <p className="text-3xl font-extrabold text-slate-900">
                    {formatCurrency(worker.servicePrice)}
                  </p>
                </div>
                <span
                  className={`badge ${
                    worker.availability?.isAvailable
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {worker.availability?.isAvailable ? 'Available' : 'Busy'}
                </span>
              </div>

              <div className="mt-4 space-y-3 text-sm text-slate-600">
                <div className="flex items-center gap-2.5">
                  <Calendar className="h-4 w-4 text-brand-600" />
                  <span>
                    Days: {(worker.availability?.days || []).join(', ') || 'Mon–Sat'}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-brand-600" />
                  <span>
                    Hours: {worker.availability?.startTime || '09:00'} –{' '}
                    {worker.availability?.endTime || '18:00'}
                  </span>
                </div>
                {user.phone && (
                  <div className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 text-brand-600" />
                    <span>{user.phone}</span>
                  </div>
                )}
              </div>

              <button
                onClick={() => setBookingOpen(true)}
                disabled={!worker.availability?.isAvailable || worker.verificationStatus === 'Rejected'}
                className="btn-primary mt-6 w-full py-3"
              >
                {worker.availability?.isAvailable ? 'Book Now' : 'Currently Unavailable'}
              </button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Free cancellation before job starts
              </p>
            </div>
          </aside>
        </div>
      </div>

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        worker={worker}
        bookedSlots={bookedSlots}
      />
    </div>
  );
}
