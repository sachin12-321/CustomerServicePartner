import { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function ContactPage() {
  const toast = useToast();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/contact', form);
      setSubmitted(true);
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
      toast.success('Message sent! Our team will get back to you soon.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-br from-brand-50 via-white to-accent-50 py-14">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h1 className="text-4xl font-extrabold text-slate-900">Contact Us</h1>
          <p className="mt-3 text-slate-600">
            Have a question about bookings, worker verification, or partnerships? Reach out anytime.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[360px_1fr] lg:px-8">
        <div className="space-y-4">
          {[
            { icon: MapPin, title: 'Visit Us', info: 'WorkConnect HQ, MG Road, Bengaluru 560001' },
            { icon: Phone, title: 'Call Support', info: '+91 80 4000 1234 (Mon–Sat, 9 AM–7 PM)' },
            { icon: Mail, title: 'Email Us', info: 'support@workconnect.local' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="card flex items-start gap-4 p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-50 to-accent-50 text-brand-600">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-0.5 text-sm text-slate-600">{item.info}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="card p-6 sm:p-8">
          {submitted ? (
            <div className="py-10 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
              <h2 className="mt-4 text-xl font-bold text-slate-900">Message Received!</h2>
              <p className="mt-2 text-sm text-slate-600">
                Thank you for contacting WorkConnect. Our support team will respond shortly.
              </p>
              <button onClick={() => setSubmitted(false)} className="btn-secondary mt-6">
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">Send us a Message</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text">Full Name</label>
                  <input
                    type="text"
                    className="input-field"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="label-text">Email</label>
                  <input
                    type="email"
                    className="input-field"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text">Phone (Optional)</label>
                  <input
                    type="text"
                    className="input-field"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label-text">Subject</label>
                  <input
                    type="text"
                    className="input-field"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="label-text">Message</label>
                <textarea
                  rows={5}
                  className="input-field"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  required
                  minLength={10}
                />
              </div>
              <button type="submit" disabled={submitting} className="btn-primary">
                <Send className="h-4 w-4" />
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
