import { MapPin, ExternalLink, Navigation } from 'lucide-react';

/**
 * Location display using Google Maps Embed when VITE_GOOGLE_MAPS_API_KEY is configured,
 * otherwise renders a clean interactive fallback location card linking to Google Maps.
 */
export default function MapView({ address = '', city = '', locality = '', lat = null, lng = null }) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
  // Deduplicate locality/city segments already contained in address
  const baseAddress = (address || '').trim();
  const extraParts = [locality, city]
    .map((p) => (p || '').trim())
    .filter((p) => p && !baseAddress.toLowerCase().includes(p.toLowerCase()));
  const uniqueExtra = extraParts.filter(
    (p, idx, arr) => arr.findIndex((x) => x.toLowerCase() === p.toLowerCase()) === idx
  );
  const queryText = [baseAddress, ...uniqueExtra].filter(Boolean).join(', ') || 'India';
  const hasCoords = lat !== null && lng !== null && !Number.isNaN(Number(lat)) && !Number.isNaN(Number(lng));
  const mapQuery = hasCoords ? `${lat},${lng}` : encodeURIComponent(queryText);
  const externalUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

  if (apiKey) {
    const embedSrc = `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${mapQuery}`;
    return (
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
        <iframe
          title={`Map for ${queryText}`}
          src={embedSrc}
          className="h-56 w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
        <div className="flex items-center justify-between px-4 py-2.5 text-xs text-slate-600">
          <span className="truncate font-medium">{queryText}</span>
          <a
            href={externalUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1 font-semibold text-brand-600 hover:underline"
          >
            Open Maps <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    );
  }

  // Documented fallback when Google Maps API key is not configured
  return (
    <div className="relative overflow-hidden rounded-2xl border border-brand-100 bg-gradient-to-br from-brand-50 via-white to-accent-50 p-5">
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'radial-gradient(#93c5fd 1px, transparent 1px), radial-gradient(#c4b5fd 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          backgroundPosition: '0 0, 14px 14px',
        }}
      />
      <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-accent-600 text-white shadow">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">
              {locality || city || 'Service Location'}
            </p>
            <p className="text-xs text-slate-600">{queryText}</p>
            {hasCoords && (
              <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                <Navigation className="h-3 w-3" /> {Number(lat).toFixed(4)}, {Number(lng).toFixed(4)}
              </p>
            )}
          </div>
        </div>
        <a
          href={externalUrl}
          target="_blank"
          rel="noreferrer"
          className="btn-secondary shrink-0 px-3.5 py-2 text-xs"
        >
          View on Google Maps <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
      <p className="relative mt-3 text-[11px] text-slate-500">
        Interactive map embed activates automatically when <code>VITE_GOOGLE_MAPS_API_KEY</code> is set.
      </p>
    </div>
  );
}
