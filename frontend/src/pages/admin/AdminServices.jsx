import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, getServiceIcon } from '../../utils/helpers';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const ICON_OPTIONS = ['Zap', 'Droplets', 'Hammer', 'Wind', 'Paintbrush', 'Car', 'Sparkles', 'Wrench', 'Settings', 'Home'];

export default function AdminServices() {
  const toast = useToast();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    icon: 'Wrench',
    basePrice: 299,
    status: 'Active',
  });

  const load = () => {
    setLoading(true);
    api
      .get('/services', { params: { includeInactive: 'true' } })
      .then((res) => setServices(res.data.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', description: '', icon: 'Wrench', basePrice: 299, status: 'Active' });
    setModalOpen(true);
  };

  const openEdit = (svc) => {
    setEditing(svc);
    setForm({
      name: svc.name,
      description: svc.description,
      icon: svc.icon,
      basePrice: svc.basePrice,
      status: svc.status,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/services/${editing._id}`, form);
        toast.success('Service updated.');
      } else {
        await api.post('/services', form);
        toast.success('Service created.');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed.');
    }
  };

  const handleDelete = async (svc) => {
    if (!window.confirm(`Delete service category "${svc.name}"?`)) return;
    try {
      await api.delete(`/services/${svc._id}`);
      toast.success('Service deleted.');
      load();
    } catch {
      toast.error('Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Manage Service Categories</h1>
          <p className="text-sm text-slate-500">Add, edit, activate, or remove service categories.</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Category
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading services..." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => {
            const Icon = getServiceIcon(s.icon);
            return (
              <div key={s._id} className="card flex flex-col p-5">
                <div className="flex items-start justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-50 to-accent-50 text-brand-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <StatusBadge status={s.status} />
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900">{s.name}</h3>
                <p className="mt-1 flex-1 text-xs text-slate-600">{s.description}</p>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-xs font-bold text-slate-700">
                    Base {formatCurrency(s.basePrice)} · {s.workerCount || 0} workers
                  </span>
                  <div className="flex gap-1">
                    <button
                      onClick={() => openEdit(s)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-brand-50 hover:text-brand-600"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(s)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Service Category' : 'Add Service Category'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label-text">Category Name</label>
            <input
              type="text"
              className="input-field"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label-text">Description</label>
            <textarea
              rows={3}
              className="input-field"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label-text">Icon</label>
              <select
                className="input-field"
                value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
              >
                {ICON_OPTIONS.map((i) => (
                  <option key={i} value={i}>{i}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Base Price (₹)</label>
              <input
                type="number"
                min="0"
                className="input-field"
                value={form.basePrice}
                onChange={(e) => setForm({ ...form, basePrice: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="label-text">Status</label>
              <select
                className="input-field"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Save Category</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
