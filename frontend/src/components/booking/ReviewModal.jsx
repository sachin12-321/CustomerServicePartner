import { useState } from 'react';
import Modal from '../common/Modal';
import RatingStars from '../common/RatingStars';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function ReviewModal({ open, onClose, booking, onSubmitted }) {
  const toast = useToast();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!booking) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/reviews', {
        bookingId: booking._id,
        rating,
        comment,
      });
      toast.success('Review submitted! Thank you for your feedback.');
      setComment('');
      setRating(5);
      onSubmitted?.();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Rate & Review Service"
      subtitle={`${booking.serviceName} with ${booking.workerId?.userId?.name || 'Worker'}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label-text">Your Rating</label>
          <RatingStars rating={rating} size="lg" interactive onChange={setRating} />
        </div>
        <div>
          <label className="label-text">Share your experience</label>
          <textarea
            rows={4}
            className="input-field"
            placeholder="Was the worker punctual, skilled, and transparent with pricing?"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            required
            minLength={5}
          />
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? 'Posting...' : 'Submit Review'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
