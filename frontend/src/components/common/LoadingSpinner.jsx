import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ fullScreen = false, label = 'Loading...' }) {
  if (fullScreen) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4">
        <Loader2 className="h-9 w-9 animate-spin text-brand-600" />
        <p className="text-sm font-medium text-slate-500">{label}</p>
      </div>
    );
  }
  return (
    <div className="flex items-center justify-center gap-2.5 py-10">
      <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
      <span className="text-sm font-medium text-slate-500">{label}</span>
    </div>
  );
}
