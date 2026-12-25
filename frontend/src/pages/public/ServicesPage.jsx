import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import api from '../../services/api';
import { getServiceIcon, formatCurrency } from '../../utils/helpers';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/services')
      .then((res) => setServices(res.data.data || []))
      .catch(() => setError('Could not load services. Please try again.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-br from-brand-50 via-white to-accent-50 py-14">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
            Our Local Services
          </h1>
          <p className="mt-3 text-slate-600">
            Explore every category of trusted professionals ready to help at your doorstep.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {loading ? (
          <LoadingSpinner label="Loading service categories..." />
        ) : error ? (
          <EmptyState title="Unable to load services" description={error} />
        ) : services.length === 0 ? (
          <EmptyState title="No services available" description="Check back soon for new categories." />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((svc) => {
              const Icon = getServiceIcon(svc.icon);
              return (
                <div
                  key={svc._id}
                  className="card group flex flex-col p-6 transition hover:-translate-y-1 hover:border-brand-200 hover:shadow-card"
                >
                  <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-50 to-accent-50 p-3 text-brand-600 transition group-hover:from-brand-600 group-hover:to-accent-600 group-hover:text-white">
                    <Icon className="h-7 w-7" />
                  </div>
                  <h2 className="mt-4 text-lg font-bold text-slate-900">{svc.name}</h2>
                  <p className="mt-2 flex-1 text-sm text-slate-600">{svc.description}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                    <span className="font-semibold text-slate-700">
                      From {formatCurrency(svc.basePrice)}
                    </span>
                    <span className="rounded-full bg-brand-50 px-2.5 py-0.5 font-semibold text-brand-700">
                      {svc.workerCount || 0} workers
                    </span>
                  </div>
                  <Link
                    to={`/find-workers?category=${encodeURIComponent(svc.name)}`}
                    className="btn-secondary mt-4 w-full justify-center py-2 text-xs"
                  >
                    Find {svc.name}s <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
