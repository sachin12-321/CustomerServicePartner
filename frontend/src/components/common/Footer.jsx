import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';
import logo from '../../assets/logo.svg';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <img src={logo} alt="WorkConnect" className="h-9 w-9 rounded-xl" />
              <span className="text-xl font-extrabold text-white">
                Work<span className="text-brand-400">Connect</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Connecting homeowners and businesses with verified, skilled local service professionals — fast, transparent, and reliable.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">Popular Services</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              {['Electrician', 'Plumber', 'Carpenter', 'AC Repair', 'Painter', 'Cleaning'].map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/find-workers?category=${encodeURIComponent(cat)}`}
                    className="text-slate-400 transition hover:text-white"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">Company</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/about" className="text-slate-400 hover:text-white">About Us</Link></li>
              <li><Link to="/services" className="text-slate-400 hover:text-white">All Services</Link></li>
              <li><Link to="/find-workers" className="text-slate-400 hover:text-white">Find Workers</Link></li>
              <li><Link to="/register?role=worker" className="text-slate-400 hover:text-white">Become a Worker</Link></li>
              <li><Link to="/contact" className="text-slate-400 hover:text-white">Contact Support</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">Contact</h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                MG Road, Bengaluru, Karnataka 560001
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-brand-400" />
                +91 80 4000 1234
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-brand-400" />
                support@workconnect.local
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} WorkConnect. All rights reserved.</p>
          <p>Trusted local services marketplace built with React, Node.js, MongoDB &amp; Socket.IO.</p>
        </div>
      </div>
    </footer>
  );
}
