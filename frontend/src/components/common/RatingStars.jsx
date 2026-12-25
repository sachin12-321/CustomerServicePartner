import { Star } from 'lucide-react';

export default function RatingStars({
  rating = 0,
  max = 5,
  size = 'sm',
  interactive = false,
  onChange,
  showValue = false,
  count = null,
}) {
  const sizeClass = size === 'lg' ? 'h-6 w-6' : size === 'md' ? 'h-4.5 w-4.5' : 'h-4 w-4';
  const rounded = Math.round(Number(rating) * 2) / 2;

  return (
    <div className="inline-flex items-center gap-1">
      <div className="flex items-center gap-0.5">
        {Array.from({ length: max }).map((_, idx) => {
          const val = idx + 1;
          const filled = val <= Math.round(rounded);
          if (interactive) {
            return (
              <button
                key={val}
                type="button"
                onClick={() => onChange && onChange(val)}
                className="transition-transform hover:scale-110 focus:outline-none"
                aria-label={`Rate ${val} star${val > 1 ? 's' : ''}`}
              >
                <Star
                  className={`${sizeClass} ${
                    val <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                  }`}
                />
              </button>
            );
          }
          return (
            <Star
              key={val}
              className={`${sizeClass} ${
                filled ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
              }`}
            />
          );
        })}
      </div>
      {showValue && (
        <span className="ml-0.5 text-sm font-semibold text-slate-800">
          {Number(rating) > 0 ? Number(rating).toFixed(1) : 'New'}
        </span>
      )}
      {count !== null && count > 0 && (
        <span className="text-xs text-slate-500">({count})</span>
      )}
    </div>
  );
}
