export default function StatCard({ label, value, icon: Icon, hint = '', tone = 'blue' }) {
  const tones = {
    blue: 'from-brand-50 to-brand-100/60 text-brand-600',
    violet: 'from-accent-50 to-accent-100/60 text-accent-600',
    emerald: 'from-emerald-50 to-emerald-100/60 text-emerald-600',
    amber: 'from-amber-50 to-amber-100/60 text-amber-600',
    rose: 'from-rose-50 to-rose-100/60 text-rose-600',
  };

  return (
    <div className="card flex items-start justify-between p-5 transition hover:-translate-y-0.5 hover:shadow-card">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
        <p className="mt-2 text-2xl font-extrabold text-slate-900">{value}</p>
        {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      </div>
      {Icon && (
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${
            tones[tone] || tones.blue
          }`}
        >
          <Icon className="h-5 w-5" />
        </div>
      )}
    </div>
  );
}
