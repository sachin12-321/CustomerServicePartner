import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  ShieldCheck,
  Clock,
  BadgeCheck,
  Star,
  ArrowRight,
  CheckCircle2,
  CalendarCheck,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import api from '../../services/api';
import { getServiceIcon } from '../../utils/helpers';
import WorkerCard from '../../components/worker/WorkerCard';
import RatingStars from '../../components/common/RatingStars';
import Avatar from '../../components/common/Avatar';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function HomePage() {
  const navigate = useNavigate();
  const [location, setLocation] = useState('');
  const [serviceQuery, setServiceQuery] = useState('');
  const [services, setServices] = useState([]);
  const [featuredWorkers, setFeaturedWorkers] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const [svcRes, wrkRes, revRes] = await Promise.all([
          api.get('/services'),
          api.get('/workers/featured'),
          api.get('/reviews/testimonials'),
        ]);
        if (!mounted) return;
        setServices(svcRes.data.data || []);
        setFeaturedWorkers(wrkRes.data.data || []);
        setTestimonials(revRes.data.data || []);
      } catch {
        // Leave empty arrays if backend is unreachable
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (serviceQuery.trim()) params.set('q', serviceQuery.trim());
    if (location.trim()) params.set('locality', location.trim());
    navigate(`/find-workers?${params.toString()}`);
  };

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-white to-accent-50 pb-20 pt-14 sm:pt-20">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-accent-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-brand-200/40 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-4 py-1.5 text-xs font-bold text-brand-700 shadow-sm backdrop-blur">
              <ShieldCheck className="h-4 w-4 text-brand-600" />
              Verified Local Professionals · Direct Booking &amp; Chat
            </span>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Find Trusted Local{' '}
              <span className="bg-gradient-to-r from-brand-600 to-accent-600 bg-clip-text text-transparent">
                Workers Near You
              </span>
            </h1>

            <p className="mt-5 text-lg text-slate-600 sm:text-xl">
              Connect with skilled professionals for your everyday service needs.
            </p>

            {/* Search Bar */}
            <form
              onSubmit={handleSearch}
              className="mx-auto mt-9 flex max-w-3xl flex-col gap-2.5 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xl shadow-brand-900/5 sm:flex-row sm:items-center"
            >
              <div className="flex flex-1 items-center gap-2.5 rounded-xl px-3 py-2 focus-within:bg-slate-50">
                <MapPin className="h-5 w-5 shrink-0 text-brand-600" />
                <input
                  type="text"
                  placeholder="City or locality"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
                />
              </div>
              <div className="hidden h-7 w-px bg-slate-200 sm:block" />
              <div className="flex flex-1 items-center gap-2.5 rounded-xl px-3 py-2 focus-within:bg-slate-50">
                <Search className="h-5 w-5 shrink-0 text-accent-600" />
                <input
                  type="text"
                  placeholder="Search Electrician, Plumber..."
                  value={serviceQuery}
                  onChange={(e) => setServiceQuery(e.target.value)}
                  className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
                />
              </div>
              <button type="submit" className="btn-primary shrink-0 px-6 py-3">
                Search Workers
              </button>
            </form>

            {/* Trust Stats */}
            <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm font-medium text-slate-600">
              <span className="flex items-center gap-1.5">
                <BadgeCheck className="h-4 w-4 text-brand-600" /> Admin-verified profiles
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-accent-600" /> Real-time availability
              </span>
              <span className="flex items-center gap-1.5">
                <MessageSquare className="h-4 w-4 text-brand-600" /> Instant in-app chat
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Popular Service Categories
            </h2>
            <p className="mt-1.5 text-slate-600">
              Browse skilled local experts across home maintenance, repair, and care.
            </p>
          </div>
          <Link to="/services" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700">
            View all services <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading categories..." />
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {services.slice(0, 8).map((svc) => {
              const Icon = getServiceIcon(svc.icon);
              return (
                <Link
                  key={svc._id}
                  to={`/find-workers?category=${encodeURIComponent(svc.name)}`}
                  className="card group flex flex-col items-start p-5 transition hover:-translate-y-1 hover:border-brand-200 hover:shadow-card"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-50 to-accent-50 text-brand-600 transition group-hover:from-brand-600 group-hover:to-accent-600 group-hover:text-white">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">{svc.name}</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {svc.workerCount || 0} provider{svc.workerCount === 1 ? '' : 's'} · From ₹{svc.basePrice}
                  </p>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Featured Workers */}
      <section className="bg-slate-50/70 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Featured Verified Professionals
              </h2>
              <p className="mt-1.5 text-slate-600">
                Top-rated local workers vetted by our team and reviewed by neighbors.
              </p>
            </div>
            <Link to="/find-workers" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700">
              Browse all workers <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading featured workers..." />
          ) : featuredWorkers.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="text-sm text-slate-600">
                No verified workers are listed yet. Register as a worker to be among the first!
              </p>
              <Link to="/register?role=worker" className="btn-primary mt-4">
                Register as Worker
              </Link>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredWorkers.map((worker) => (
                <WorkerCard key={worker._id} worker={worker} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How WorkConnect Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            How WorkConnect Works
          </h2>
          <p className="mt-2 text-slate-600">
            Book dependable local help in three effortless steps.
          </p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {[
            {
              step: '01',
              icon: Search,
              title: 'Search & Compare',
              desc: 'Filter workers by service, locality, price range, experience, and verified customer ratings.',
            },
            {
              step: '02',
              icon: CalendarCheck,
              title: 'Book a Time Slot',
              desc: 'Choose your preferred date and time with built-in conflict prevention and upfront pricing.',
            },
            {
              step: '03',
              icon: Sparkles,
              title: 'Chat, Complete & Review',
              desc: 'Coordinate live via Socket.IO chat, track job progress, pay securely, and rate the service.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="card relative p-7 text-center">
                <span className="text-xs font-extrabold uppercase tracking-widest text-accent-600">
                  Step {item.step}
                </span>
                <div className="mx-auto mt-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-accent-600 text-white shadow-md">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Why Choose Us & Verified Professionals */}
      <section className="bg-slate-950 py-16 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/20 px-3 py-1 text-xs font-bold text-brand-300">
              <ShieldCheck className="h-4 w-4" /> Verified Professionals
            </span>
            <h2 className="mt-4 text-3xl font-extrabold sm:text-4xl">
              Why Choose WorkConnect?
            </h2>
            <p className="mt-3 text-slate-300">
              We eliminate guesswork when inviting a technician into your home or workplace.
            </p>
            <ul className="mt-7 space-y-4">
              {[
                'Every worker profile undergoes admin review and verification badges.',
                'Transparent starting prices with zero hidden booking markups.',
                'Real-time Socket.IO messaging directly between customers and workers.',
                'Protected double-booking prevention and live status tracking.',
                'Authentic ratings submitted strictly after completed jobs.',
              ].map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm text-slate-200">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { value: '8+', label: 'Core Service Categories' },
              { value: '100%', label: 'Verified Review Policy' },
              { value: '24/7', label: 'Instant Online Booking' },
              { value: 'Live', label: 'Real-Time Chat & Alerts' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur"
              >
                <p className="bg-gradient-to-r from-brand-400 to-accent-400 bg-clip-text text-3xl font-extrabold text-transparent">
                  {stat.value}
                </p>
                <p className="mt-2 text-sm text-slate-300">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      {testimonials.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Customer Testimonials
            </h2>
            <p className="mt-2 text-slate-600">
              Real feedback from verified completed bookings on WorkConnect.
            </p>
          </div>
          <div
            className={`mt-10 grid gap-6 ${
              testimonials.length === 1
                ? 'mx-auto max-w-lg grid-cols-1'
                : testimonials.length === 2
                ? 'mx-auto max-w-4xl md:grid-cols-2'
                : 'md:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {testimonials.map((rev) => (
              <div key={rev._id} className="card flex flex-col p-6">
                <RatingStars rating={rev.rating} />
                <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-700">
                  &ldquo;{rev.comment}&rdquo;
                </p>
                <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4">
                  <Avatar
                    src={rev.customerId?.profileImage}
                    name={rev.customerId?.name || 'Customer'}
                    size="sm"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {rev.customerId?.name || 'Verified Customer'}
                    </p>
                    <p className="text-xs text-slate-500">
                      Booked {rev.workerId?.userId?.name || 'Pro'} · {rev.workerId?.category}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Become a Service Provider CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-600 via-brand-700 to-accent-600 px-8 py-14 text-white shadow-xl sm:px-14">
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
                <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" /> Grow Your Local Business
              </span>
              <h2 className="mt-4 text-3xl font-extrabold sm:text-4xl">
                Are You a Skilled Professional?
              </h2>
              <p className="mt-3 text-brand-100">
                Join WorkConnect to reach customers in your area, manage bookings on your schedule, track earnings, and build a verified reputation.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/register?role=worker"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-brand-700 shadow-lg transition hover:bg-brand-50"
              >
                Become a Service Provider <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/find-workers"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/20"
              >
                Explore Workers
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
