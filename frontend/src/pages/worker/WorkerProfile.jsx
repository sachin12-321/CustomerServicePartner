import { useEffect, useState } from 'react';
import { Camera, Save } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Avatar from '../../components/common/Avatar';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function WorkerProfile() {
  const { updateUser, setWorkerProfile } = useAuth();
  const toast = useToast();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [currentImage, setCurrentImage] = useState('');

  const [form, setForm] = useState({
    name: '',
    phone: '',
    category: 'Electrician',
    skills: '',
    experience: '0',
    servicePrice: '299',
    description: '',
    city: '',
    locality: '',
    address: '',
    serviceAreas: '',
    lat: '',
    lng: '',
  });

  useEffect(() => {
    Promise.all([api.get('/workers/me/profile'), api.get('/services')])
      .then(([wRes, sRes]) => {
        const w = wRes.data.data;
        setServices(sRes.data.data || []);
        setCurrentImage(w.userId?.profileImage || '');
        setForm({
          name: w.userId?.name || '',
          phone: w.userId?.phone || '',
          category: w.category || 'Electrician',
          skills: (w.skills || []).join(', '),
          experience: String(w.experience || 0),
          servicePrice: String(w.servicePrice || 299),
          description: w.description || '',
          city: w.serviceLocation?.city || w.userId?.city || '',
          locality: w.serviceLocation?.locality || '',
          address: w.serviceLocation?.address || w.userId?.address || '',
          serviceAreas: (w.serviceLocation?.serviceAreas || []).join(', '),
          lat: w.serviceLocation?.coordinates?.lat ?? '',
          lng: w.serviceLocation?.coordinates?.lng ?? '',
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Only JPG, PNG, and WEBP images are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Max file size is 5 MB.');
      return;
    }
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (imageFile) fd.append('profileImage', imageFile);

      const { data } = await api.put('/workers/me/profile', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setWorkerProfile(data.data);
      if (data.data.userId) {
        updateUser({
          ...data.data.userId,
          id: data.data.userId._id,
          role: 'worker',
        });
        setCurrentImage(data.data.userId.profileImage || '');
      }
      setImageFile(null);
      toast.success('Worker profile saved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading worker profile..." />;

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">My Worker Profile</h1>
        <p className="text-sm text-slate-500">
          Keep your photo, skills, pricing, and working locations accurate to win more bookings.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-6 p-6 sm:p-8">
        <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
          <Avatar src={preview || currentImage} name={form.name} size="xl" />
          <div>
            <label className="btn-secondary cursor-pointer px-4 py-2 text-xs">
              <Camera className="h-4 w-4" /> Upload Profile Photo
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>
            <p className="mt-1.5 text-xs text-slate-500">
              Supports Cloudinary when configured (local uploads fallback in dev). Max 5 MB.
            </p>
          </div>
        </div>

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
            <label className="label-text">Phone</label>
            <input
              type="text"
              className="input-field"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label-text">Primary Category</label>
            <select
              className="input-field"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {services.map((s) => (
                <option key={s._id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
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
              required
            />
          </div>
          <div>
            <label className="label-text">Skills (comma separated)</label>
            <input
              type="text"
              className="input-field"
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
              placeholder="Wiring, Inverter, Lighting"
            />
          </div>
        </div>

        <div>
          <label className="label-text">Professional Bio / Description</label>
          <textarea
            rows={4}
            className="input-field"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div className="border-t border-slate-100 pt-5">
          <h2 className="mb-3 text-base font-bold text-slate-900">Working Locations</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">City</label>
              <input
                type="text"
                className="input-field"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Locality / Neighborhood</label>
              <input
                type="text"
                className="input-field"
                value={form.locality}
                onChange={(e) => setForm({ ...form, locality: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label-text">Base Address</label>
              <input
                type="text"
                className="input-field"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label-text">Areas Covered (comma separated)</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g. Indiranagar, Koramangala, HSR Layout"
                value={form.serviceAreas}
                onChange={(e) => setForm({ ...form, serviceAreas: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Latitude (optional for Maps)</label>
              <input
                type="text"
                className="input-field"
                placeholder="12.9716"
                value={form.lat}
                onChange={(e) => setForm({ ...form, lat: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Longitude (optional for Maps)</label>
              <input
                type="text"
                className="input-field"
                placeholder="77.5946"
                value={form.lng}
                onChange={(e) => setForm({ ...form, lng: e.target.value })}
              />
            </div>
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary">
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Worker Profile'}
        </button>
      </form>
    </div>
  );
}
