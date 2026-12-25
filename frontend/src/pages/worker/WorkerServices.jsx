import { useEffect, useState } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function WorkerServices() {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [offerings, setOfferings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/services'), api.get('/workers/me/profile')])
      .then(([sRes, wRes]) => {
        const cats = sRes.data.data || [];
        setCategories(cats);
        const existing = (wRes.data.data?.servicesOffered || []).map((item) => ({
          serviceId: item.serviceId?._id || item.serviceId,
          title: item.title,
          price: item.price,
          description: item.description || '',
        }));
        setOfferings(existing);
      })
      .finally(() => setLoading(false));
  }, []);

  const addRow = () => {
    const defaultCat = categories[0];
    if (!defaultCat) return;
    setOfferings((prev) => [
      ...prev,
      { serviceId: defaultCat._id, title: `${defaultCat.name} Service`, price: defaultCat.basePrice || 299, description: '' },
    ]);
  };

  const updateRow = (idx, field, val) => {
    setOfferings((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: val } : row))
    );
  };

  const removeRow = (idx) => {
    setOfferings((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/workers/me/services', { servicesOffered: offerings });
      toast.success('Service packages updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save services.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading services..." />;

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Manage Services &amp; Pricing</h1>
          <p className="text-sm text-slate-500">Define exact service packages customers can book from your profile.</p>
        </div>
        <button onClick={addRow} className="btn-secondary">
          <Plus className="h-4 w-4" /> Add Service Package
        </button>
      </div>

      <div className="space-y-4">
        {offerings.length === 0 ? (
          <div className="card p-8 text-center text-sm text-slate-500">
            No custom packages added yet. Click &ldquo;Add Service Package&rdquo; to list your offerings.
          </div>
        ) : (
          offerings.map((row, idx) => (
            <div key={idx} className="card space-y-3 p-5">
              <div className="grid gap-3 sm:grid-cols-[1fr_2fr_130px_auto] sm:items-end">
                <div>
                  <label className="label-text text-xs">Category</label>
                  <select
                    className="input-field py-2 text-xs"
                    value={row.serviceId}
                    onChange={(e) => updateRow(idx, 'serviceId', e.target.value)}
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label-text text-xs">Service Title</label>
                  <input
                    type="text"
                    className="input-field py-2 text-xs"
                    value={row.title}
                    onChange={(e) => updateRow(idx, 'title', e.target.value)}
                    placeholder="e.g. Split AC Jet Cleaning"
                  />
                </div>
                <div>
                  <label className="label-text text-xs">Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="input-field py-2 text-xs"
                    value={row.price}
                    onChange={(e) => updateRow(idx, 'price', Number(e.target.value))}
                  />
                </div>
                <button
                  onClick={() => removeRow(idx)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
                  title="Remove"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div>
                <label className="label-text text-xs">Description</label>
                <input
                  type="text"
                  className="input-field py-2 text-xs"
                  value={row.description}
                  onChange={(e) => updateRow(idx, 'description', e.target.value)}
                  placeholder="Briefly explain what is included in this price..."
                />
              </div>
            </div>
          ))
        )}
      </div>

      <button onClick={handleSave} disabled={saving} className="btn-primary">
        <Save className="h-4 w-4" />
        {saving ? 'Saving...' : 'Save Services'}
      </button>
    </div>
  );
}
