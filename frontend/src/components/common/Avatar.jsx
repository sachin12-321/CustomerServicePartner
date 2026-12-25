import { resolveImageUrl } from '../../services/api';
import { getInitials } from '../../utils/helpers';

export default function Avatar({ src, name = 'User', size = 'md', className = '' }) {
  const sizes = {
    xs: 'h-7 w-7 text-[11px]',
    sm: 'h-9 w-9 text-xs',
    md: 'h-11 w-11 text-sm',
    lg: 'h-16 w-16 text-lg',
    xl: 'h-24 w-24 text-2xl',
  };

  const resolved = resolveImageUrl(src);
  if (resolved) {
    return (
      <img
        src={resolved}
        alt={name}
        className={`${sizes[size]} shrink-0 rounded-full object-cover ring-2 ring-white shadow-sm ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizes[size]} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-600 to-accent-600 font-bold text-white ring-2 ring-white shadow-sm ${className}`}
    >
      {getInitials(name)}
    </div>
  );
}
