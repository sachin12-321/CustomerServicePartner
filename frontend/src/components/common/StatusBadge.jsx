const STATUS_STYLES = {
  Pending: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  Accepted: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200',
  Confirmed: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200',
  'In Progress': 'bg-violet-50 text-violet-700 ring-1 ring-violet-200',
  Completed: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  Cancelled: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
  Rejected: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
  Approved: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  Active: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  Inactive: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
  Open: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  'In Review': 'bg-blue-50 text-blue-700 ring-1 ring-blue-200',
  Resolved: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  Dismissed: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
  Paid: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  Unpaid: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  'Pay After Service': 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
  Refunded: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200',
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-slate-100 text-slate-600 ring-1 ring-slate-200';
  return <span className={`badge ${style}`}>{status || 'Unknown'}</span>;
}
