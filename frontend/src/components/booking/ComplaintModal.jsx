import { useState } from 'react';
import Modal from '../common/Modal';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function ComplaintModal({ open, onClose, booking = null, onSubmitted }) {
  const toast = useToast();
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/complaints', {
        bookingId: booking?._id || null,
        subject,
        description,
      });
      toast.success('Complaint submitted to our support team.');
      setSubject('');
      setDescription('');
      onSubmitted?.();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Report an Issue"
      subtitle={booking ? `Related booking: ${booking.serviceName} (${booking.date})` : 'Tell us what went wrong'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label-text">Subject</label>
          <input
            type="text"
            className="input-field"
            placeholder="e.g. Delayed arrival or billing question"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
            minLength={3}
          />
        </div>
        <div>
          <label className="label-text">Details</label>
          <textarea
            rows={4}
            className="input-field"
            placeholder="Describe the issue clearly so our team can resolve it quickly..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            minLength={10}
          />
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-danger">
            {submitting ? 'Submitting...' : 'Submit Complaint'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
