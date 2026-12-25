import { Link } from 'react-router-dom';
import { BadgeCheck, MapPin, Briefcase, Clock } from 'lucide-react';
import Avatar from '../common/Avatar';
import RatingStars from '../common/RatingStars';
import { formatCurrency } from '../../utils/helpers';

export default function WorkerCard({ worker, showBookButton = true }) {
  const user = worker.userId || {};
  const location = [worker.serviceLocation?.locality, worker.serviceLocation?.city]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="card group flex h-full flex-col p-5 transition duration-200 hover:-translate-y-1 hover:border-brand-200 hover:shadow-card">
      <div className="flex items-start gap-3.5">
        <Avatar src={user.profileImage} name={user.name || 'Worker'} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate text-base font-bold text-slate-900">
              {user.name || 'Local Professional'}
            </h3>
            {worker.verificationStatus === 'Approved' && (
              <BadgeCheck
                className="h-5 w-5 shrink-0 text-brand-600"
                title="Verified Professional"
              />
            )}
          </div>
          <p className="text-sm font-semibold text-accent-600">{worker.category}</p>
          <div className="mt-1">
            <RatingStars
              rating={worker.averageRating}
              showValue
              count={worker.reviewCount}
            />
          </div>
        </div>
      </div>

      {/* Skills */}
      {worker.skills?.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {worker.skills.slice(0, 3).map((skill) => (
            <span
              key={skill}
              className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600"
            >
              {skill}
            </span>
          ))}
          {worker.skills.length > 3 && (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
              +{worker.skills.length - 3}
            </span>
          )}
        </div>
      )}

      {/* Meta info */}
      <div className="mt-4 space-y-1.5 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <Briefcase className="h-3.5 w-3.5 text-slate-400" />
          <span>{worker.experience || 0} yrs experience · {worker.completedJobs || 0} jobs done</span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="h-3.5 w-3.5 text-slate-400" />
          <span className="truncate">{location || user.city || 'Location flexible'}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="h-3.5 w-3.5 text-slate-400" />
          <span
            className={
              worker.availability?.isAvailable
                ? 'font-semibold text-emerald-600'
                : 'font-semibold text-amber-600'
            }
          >
            {worker.availability?.isAvailable ? 'Available for booking' : 'Currently busy'}
          </span>
          {worker.verificationStatus === 'Pending' && (
            <span className="ml-auto rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
              Pending Verification
            </span>
          )}
        </div>
      </div>

      {/* Footer Price + Actions */}
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
        <div>
          <p className="text-[11px] font-medium text-slate-500">Starts at</p>
          <p className="text-lg font-extrabold text-slate-900">
            {formatCurrency(worker.servicePrice)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to={`/workers/${worker._id}`}
            className="btn-secondary px-3.5 py-2 text-xs"
          >
            View Profile
          </Link>
          {showBookButton && (
            <Link
              to={`/workers/${worker._id}?book=1`}
              className="btn-primary px-3.5 py-2 text-xs"
            >
              Book Now
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
