import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/helpers';
import RatingStars from '../../components/common/RatingStars';
import Avatar from '../../components/common/Avatar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

export default function CustomerReviews() {
  const toast = useToast();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get('/reviews/my')
      .then((res) => setReviews(res.data.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await api.delete(`/reviews/${id}`);
      toast.success('Review deleted.');
      load();
    } catch {
      toast.error('Unable to delete review.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">My Reviews</h1>
        <p className="text-sm text-slate-500">Feedback you have shared after completed bookings.</p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading reviews..." />
      ) : reviews.length === 0 ? (
        <EmptyState
          title="No reviews submitted yet"
          description="After a worker completes your booking, you can leave a rating and review from My Bookings."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((rev) => (
            <div key={rev._id} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar
                    src={rev.workerId?.userId?.profileImage}
                    name={rev.workerId?.userId?.name || 'Worker'}
                    size="sm"
                  />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {rev.workerId?.userId?.name || 'Worker'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {rev.bookingId?.serviceName} · {formatDate(rev.createdAt)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(rev._id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  title="Delete review"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-3">
                <RatingStars rating={rev.rating} />
              </div>
              <p className="mt-2.5 text-sm text-slate-700">{rev.comment}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
