import {
  Zap,
  Droplets,
  Hammer,
  Wind,
  Paintbrush,
  Car,
  Sparkles,
  Wrench,
  Settings,
  ShieldCheck,
  Home,
} from 'lucide-react';

const ICON_MAP = {
  Zap,
  Droplets,
  Hammer,
  Wind,
  Paintbrush,
  Car,
  Sparkles,
  Wrench,
  Settings,
  ShieldCheck,
  Home,
};

export function getServiceIcon(iconName) {
  return ICON_MAP[iconName] || Wrench;
}

export function formatCurrency(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTimeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(dateStr);
}

export function getDashboardPath(role) {
  if (role === 'admin') return '/admin/overview';
  if (role === 'worker') return '/worker/dashboard';
  return '/customer/dashboard';
}

export function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('') || 'U';
}
