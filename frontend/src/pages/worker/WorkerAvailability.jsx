import { useEffect, useState } from 'react';
import { Save, Plus, X } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const ALL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function WorkerAvailability() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newBlockedDate, setNewBlockedDate] = useState('');

  const [availability, setAvailability] = useState({
    isAvailable: true,
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    startTime: '09:00',
    endTime: '18:00',
    blockedDates: [],
  });

  useEffect(() => {
    api
      .get('/workers/me/profile')
      .then((res) => {
        if (res.data.data?.availability) {
          setAvailability(res.data.data.availability);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleDay = (day) => {
    setAvailability((prev) => ({
      ...prev,
      days: prev.days.includes(day)
        ? prev.days.filter((d) => d !== day)
        : [...prev.days, day],
    }));
  };

  const addBlockedDate = () => {
    if (!newBlockedDate || availability.blockedDates.includes(newBlockedDate)) return;
    setAvailability((prev) => ({
      ...prev,
      blockedDates: [...prev.blockedDates, newBlockedDate].sort(),
    }));
    setNewBlockedDate('');
  };

  const removeBlockedDate = (d) => {
    setAvailability((prev) => ({
      ...prev,
      blockedDates: prev.blockedDates.filter((x) => x !== d),
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/workers/me/availability', availability);
      toast.success('Availability settings saved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to save availability.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading availability..." />;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Availability Settings</h1>
        <p className="text-sm text-slate-500">Control when customers can book you.</p>
      </div>

      <div className="card space-y-6 p-6">
        <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">
          <div>
            <p className="text-sm font-bold text-slate-900">Accepting New Bookings</p>
            <p className="text-xs text-slate-500">
              Toggle off if you are temporarily fully booked or on leave.
            </p>
          </div>
          <label className="relative inline-flex cursor-pointer items-center">
            <input
              type="checkbox"
              checked={availability.isAvailable}
              onChange={(e) =>
                setAvailability({ ...availability, isAvailable: e.target.checked })
              }
              className="peer sr-only"
            />
            <div className="h-6 w-11 rounded-full bg-slate-300 transition peer-checked:bg-brand-600 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5" />
          </label>
        </div>

        <div>
          <label className="label-text">Working Days</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {ALL_DAYS.map((day) => {
              const active = availability.days.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                    active
                      ? 'bg-gradient-to-r from-brand-600 to-accent-600 text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Start Time</label>
            <input
              type="time"
              className="input-field"
              value={availability.startTime}
              onChange={(e) => setAvailability({ ...availability, startTime: e.target.value })}
            />
          </div>
          <div>
            <label className="label-text">End Time</label>
            <input
              type="time"
              className="input-field"
              value={availability.endTime}
              onChange={(e) => setAvailability({ ...availability, endTime: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="label-text">Blocked Dates (Days Off)</label>
          <div className="flex gap-2">
            <input
              type="date"
              className="input-field max-w-xs"
              value={newBlockedDate}
              onChange={(e) => setNewBlockedDate(e.target.value)}
            />
            <button type="button" onClick={addBlockedDate} className="btn-secondary">
              <Plus className="h-4 w-4" /> Block Date
            </button>
          </div>
          {availability.blockedDates.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {availability.blockedDates.map((d) => (
                <span
                  key={d}
                  className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700"
                >
                  {d}
                  <button type="button" onClick={() => removeBlockedDate(d)}>
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <button onClick={handleSave} disabled={saving} className="btn-primary">
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Availability'}
        </button>
      </div>
    </div>
  );
}
