import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Search,
  CalendarCheck,
  MessageSquare,
  Star,
  UserCog,
  Briefcase,
  Users,
  Wallet,
  Clock,
  ShieldCheck,
  Layers,
  AlertTriangle,
  BarChart3,
  LogOut,
  Menu,
  X,
  Home,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/common/Avatar';
import NotificationBell from '../components/common/NotificationBell';
import logo from '../assets/logo.svg';

const MENUS = {
  customer: [
    { to: '/customer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/find-workers', label: 'Search Workers', icon: Search },
    { to: '/customer/bookings', label: 'My Bookings', icon: CalendarCheck },
    { to: '/messages', label: 'Messages', icon: MessageSquare },
    { to: '/customer/reviews', label: 'Reviews', icon: Star },
    { to: '/customer/profile', label: 'Profile Settings', icon: UserCog },
  ],
  worker: [
    { to: '/worker/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/worker/profile', label: 'My Profile', icon: UserCog },
    { to: '/worker/services', label: 'Manage Services', icon: Briefcase },
    { to: '/worker/bookings', label: 'Booking Requests', icon: CalendarCheck },
    { to: '/worker/customers', label: 'My Customers', icon: Users },
    { to: '/messages', label: 'Messages', icon: MessageSquare },
    { to: '/worker/earnings', label: 'Earnings', icon: Wallet },
    { to: '/worker/availability', label: 'Availability', icon: Clock },
  ],
  admin: [
    { to: '/admin/overview', label: 'Overview', icon: LayoutDashboard },
    { to: '/admin/customers', label: 'Manage Customers', icon: Users },
    { to: '/admin/workers', label: 'Manage Workers', icon: Briefcase },
    { to: '/admin/verify-workers', label: 'Verify Workers', icon: ShieldCheck },
    { to: '/admin/services', label: 'Manage Services', icon: Layers },
    { to: '/admin/bookings', label: 'Manage Bookings', icon: CalendarCheck },
    { to: '/admin/complaints', label: 'Complaints', icon: AlertTriangle },
    { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const items = MENUS[user?.role] || MENUS.customer;
  const roleLabel =
    user?.role === 'admin'
      ? 'Admin Console'
      : user?.role === 'worker'
      ? 'Worker Portal'
      : 'Customer Portal';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
        <Link to="/" className="flex items-center gap-2.5">
          <img src={logo} alt="WorkConnect" className="h-8 w-8 rounded-xl" />
          <span className="text-lg font-extrabold tracking-tight text-slate-900">
            Work<span className="text-brand-600">Connect</span>
          </span>
        </Link>
        <button
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 py-4">
        <span className="inline-flex items-center rounded-full bg-gradient-to-r from-brand-50 to-accent-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-700">
          {roleLabel}
        </span>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-gradient-to-r from-brand-600 to-accent-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <Icon className="h-4.5 w-4.5 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-100 p-4 space-y-2">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
        >
          <Home className="h-4 w-4" /> Back to Website
        </Link>
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-2.5">
          <Avatar src={user?.profileImage} name={user?.name} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-slate-900">{user?.name}</p>
            <p className="truncate text-[11px] text-slate-500">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
            title="Logout"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50/70">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-64 bg-white shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-slate-700 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-sm font-bold text-slate-900">Welcome back, {user?.name?.split(' ')[0]}</p>
              <p className="text-xs text-slate-500 capitalize">{user?.role} account</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/messages"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-brand-300 hover:text-brand-600"
              title="Messages"
            >
              <MessageSquare className="h-5 w-5" />
            </Link>
            <NotificationBell />
            <Avatar src={user?.profileImage} name={user?.name} size="sm" />
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
