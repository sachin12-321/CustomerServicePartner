import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { UserPlus, User, Wrench } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getDashboardPath } from '../../utils/helpers';
import logo from '../../assets/logo.svg';

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'worker' ? 'worker' : 'customer';

  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState(initialRole);
  const [services, setServices] = useState([]);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    city: '',
    address: '',
    // Worker fields
    category: 'Electrician',
    locality: '',
    experience: '2',
    servicePrice: '299',
    skills: '',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/services').then((res) => setServices(res.data.data || [])).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
        role,
        city: form.city,
        address: form.address,
      };
      if (role === 'worker') {
        Object.assign(payload, {
          category: form.category,
          locality: form.locality,
          experience: Number(form.experience) || 0,
          servicePrice: Number(form.servicePrice) || 299,
          skills: form.skills,
          description: form.description,
        });
      }
      const data = await register(payload);
      toast.success('Account created successfully!');
      navigate(getDashboardPath(data.user.role), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-gradient-to-br from-brand-50 via-white to-accent-50 px-4 py-12">
      <div className="card w-full max-w-2xl p-8">
        <div className="text-center">
          <img src={logo} alt="WorkConnect" className="mx-auto h-12 w-12 rounded-2xl shadow-md" />
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Create your WorkConnect Account</h1>
          <p className="mt-1 text-sm text-slate-500">
            Choose whether you want to book services or offer your skills
          </p>
        </div>

        {/* Role Selector */}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole('customer')}
            className={`flex items-center justify-center gap-2 rounded-xl border-2 px-4 py-3 text-sm font-bold transition ${
              role === 'customer'
                ? 'border-brand-600 bg-brand-50 text-brand-700'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
            }`}
          >
            <User className="h-4.5 w-4.5" /> I&apos;m a Customer
          </button>
          <button
            type="button"
            onClick={() => setRole('worker')}
            className={`flex items-center justify-center gap-2 rounded-xl border-2 px-4 py-3 text-sm font-bold transition ${
              role === 'worker'
                ? 'border-accent-600 bg-accent-50 text-accent-700'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
            }`}
          >
            <Wrench className="h-4.5 w-4.5" /> I&apos;m a Worker
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Full Name</label>
              <input
                type="text"
                className="input-field"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                minLength={2}
              />
            </div>
            <div>
              <label className="label-text">Phone Number</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g. 9876543210"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
                minLength={7}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Email Address</label>
              <input
                type="email"
                className="input-field"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label-text">Password</label>
              <input
                type="password"
                className="input-field"
                placeholder="Min 6 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                minLength={6}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">City</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g. Bengaluru"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Address</label>
              <input
                type="text"
                className="input-field"
                placeholder="Street, area, landmark"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
          </div>

          {role === 'worker' && (
            <div className="space-y-4 rounded-2xl border border-accent-100 bg-accent-50/40 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-accent-700">
                Service Provider Details
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text">Service Category</label>
                  <select
                    className="input-field"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    {(services.length
                      ? services.map((s) => s.name)
                      : [
                          'Electrician',
                          'Plumber',
                          'Carpenter',
                          'AC Repair',
                          'Painter',
                          'Mechanic',
                          'Cleaning',
                          'Appliance Repair',
                        ]
                    ).map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label-text">Locality / Working Area</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="e.g. Indiranagar"
                    value={form.locality}
                    onChange={(e) => setForm({ ...form, locality: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text">Experience (Years)</label>
                  <input
                    type="number"
                    min="0"
                    className="input-field"
                    value={form.experience}
                    onChange={(e) => setForm({ ...form, experience: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label-text">Starting Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="input-field"
                    value={form.servicePrice}
                    onChange={(e) => setForm({ ...form, servicePrice: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="label-text">Skills (comma separated)</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Wiring, MCB Repair, Fan Installation"
                  value={form.skills}
                  onChange={(e) => setForm({ ...form, skills: e.target.value })}
                />
              </div>
              <div>
                <label className="label-text">Short Bio</label>
                <textarea
                  rows={2}
                  className="input-field"
                  placeholder="Tell customers about your experience and specialties..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
            </div>
          )}

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            <UserPlus className="h-4 w-4" />
            {submitting
              ? 'Creating account...'
              : role === 'worker'
              ? 'Register as Service Provider'
              : 'Create Customer Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
