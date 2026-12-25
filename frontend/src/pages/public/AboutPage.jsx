import { Link } from 'react-router-dom';
import { ShieldCheck, Users, Target, HeartHandshake } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="bg-white">
      <section className="bg-gradient-to-br from-brand-50 via-white to-accent-50 py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            About <span className="bg-gradient-to-r from-brand-600 to-accent-600 bg-clip-text text-transparent">WorkConnect</span>
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            We are on a mission to make finding trustworthy local service professionals effortless for customers while empowering skilled workers with steady, fair income opportunities.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Target,
              title: 'Our Mission',
              desc: 'Bridge the trust gap between local households and independent skilled technicians.',
            },
            {
              icon: ShieldCheck,
              title: 'Verified Quality',
              desc: 'Admin-reviewed worker profiles, transparent rates, and real post-job ratings.',
            },
            {
              icon: Users,
              title: 'Worker First',
              desc: 'No unfair lock-ins. Professionals set their own prices, locations, and working hours.',
            },
            {
              icon: HeartHandshake,
              title: 'Built on Trust',
              desc: 'Clear booking timelines, real-time messaging, and responsive dispute support.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="card p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-50 to-accent-50 text-brand-600">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="card mt-14 grid gap-8 p-8 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              Solving a Real-World Local Service Challenge
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Customers often spend hours calling unverified numbers for an urgent electrician, plumber, or appliance technician. At the same time, talented local workers struggle to find consistent customers online.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              WorkConnect brings both sides together in one modern marketplace with search filters, conflict-free scheduling, live Socket.IO chat, notifications, optional online payments, and dedicated dashboards for customers, workers, and administrators.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/find-workers" className="btn-primary">
                Find Workers
              </Link>
              <Link to="/register?role=worker" className="btn-secondary">
                Join as Worker
              </Link>
            </div>
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-brand-600 to-accent-600 p-8 text-white">
            <h3 className="text-xl font-bold">Core Platform Highlights</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-brand-50">
              <li>• Role-based portals for Customers, Workers &amp; Admins</li>
              <li>• MongoDB-powered search across category, city, locality &amp; price</li>
              <li>• Verified booking lifecycle with slot-conflict prevention</li>
              <li>• Real-time customer-worker chat &amp; instant notifications</li>
              <li>• Honest review averages recalculated from completed jobs</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
