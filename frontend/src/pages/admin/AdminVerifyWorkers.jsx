import { useCallback, useEffect, useState } from 'react';
import { ShieldCheck, XCircle, MapPin, Briefcase } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../utils/helpers';
import Avatar from '../../components/common/Avatar';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

export default function AdminVerifyWorkers() {
  const toast = useToast();
  const [workers, setWorkers] = useState([]);
  const [tab, setTab] = useState('Pending');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/workers', { params: { status: tab } });
      setWorkers(data.data || []);
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    load();
  }, [load]);

  const handleVerify = async (workerId, status) => {
    const note =
      status === 'Rejected'
        ? window.prompt('Optional rejection reason shown to worker:') || ''
        : 'Verified by WorkConnect Admin';
    try {
      await api.patch(`/admin/workers/${workerId}/verify`, { status, note });
      toast.success(`Worker profile ${status.toLowerCase()}.`);
      load();
    } catch {
      toast.error('Failed to update verification status.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Verify Worker Profiles</h1>
        <p className="text-sm text-slate-500">Approve genuine professionals to award them a verified badge.</p>
      </div>

      <div className="flex gap-2">
        {['Pending', 'Approved', 'Rejected'].map((s) => (
          <button
            key={s}
            onClick={() => setTab(s)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              tab === s
                ? 'bg-gradient-to-r from-brand-600 to-accent-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner label="Loading profiles..." />
      ) : workers.length === 0 ? (
        <EmptyState
          title={`No ${tab.toLowerCase()} worker profiles`}
          description="You are all caught up!"
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {workers.map((w) => (
            <div key={w._id} className="card space-y-4 p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <Avatar src={w.userId?.profileImage} name={w.userId?.name} size="lg" />
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{w.userId?.name}</h3>
                    <p className="text-sm font-semibold text-accent-600">{w.category}</p>
                    <p className="text-xs text-slate-500">{w.userId?.email} · {w.userId?.phone}</p>
                  </div>
                </div>
                <StatusBadge status={w.verificationStatus} />
              </div>

              <p className="text-sm text-slate-600">{w.description}</p>

              <div className="flex flex-wrap gap-3 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Briefcase className="h-3.5 w-3.5" /> {w.experience} yrs exp
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {w.serviceLocation?.locality}, {w.serviceLocation?.city}
                </span>
                <span className="font-bold text-brand-700">
                  From {formatCurrency(w.servicePrice)}
                </span>
              </div>

              {w.skills?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {w.skills.map((s) => (
                    <span key={s} className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600">
                      {s}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex gap-2 border-t border-slate-100 pt-4">
                {w.verificationStatus !== 'Approved' && (
                  <button
                    onClick={() => handleVerify(w._id, 'Approved')}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <ShieldCheck className="h-4 w-4" /> Approve
                  </button>
                )}
                {w.verificationStatus !== 'Rejected' && (
                  <button
                    onClick={() => handleVerify(w._id, 'Rejected')}
                    className="btn-danger flex-1 py-2 text-xs"
                  >
                    <XCircle className="h-4 w-4" /> Reject
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
