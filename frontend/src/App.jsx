import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoute from './routes/ProtectedRoute';

// Public pages
import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import ServicesPage from './pages/public/ServicesPage';
import FindWorkersPage from './pages/public/FindWorkersPage';
import WorkerDetailsPage from './pages/public/WorkerDetailsPage';
import ContactPage from './pages/public/ContactPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';

// Customer dashboard pages
import CustomerDashboard from './pages/customer/CustomerDashboard';
import CustomerBookings from './pages/customer/CustomerBookings';
import CustomerReviews from './pages/customer/CustomerReviews';
import ProfileSettings from './pages/customer/ProfileSettings';

// Worker dashboard pages
import WorkerDashboard from './pages/worker/WorkerDashboard';
import WorkerProfile from './pages/worker/WorkerProfile';
import WorkerServices from './pages/worker/WorkerServices';
import WorkerBookings from './pages/worker/WorkerBookings';
import WorkerCustomers from './pages/worker/WorkerCustomers';
import WorkerEarnings from './pages/worker/WorkerEarnings';
import WorkerAvailability from './pages/worker/WorkerAvailability';

// Shared pages
import MessagesPage from './pages/shared/MessagesPage';

// Admin dashboard pages
import AdminOverview from './pages/admin/AdminOverview';
import AdminCustomers from './pages/admin/AdminCustomers';
import AdminWorkers from './pages/admin/AdminWorkers';
import AdminVerifyWorkers from './pages/admin/AdminVerifyWorkers';
import AdminServices from './pages/admin/AdminServices';
import AdminBookings from './pages/admin/AdminBookings';
import AdminComplaints from './pages/admin/AdminComplaints';
import AdminReports from './pages/admin/AdminReports';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
      {/* Public Routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/find-workers" element={<FindWorkersPage />} />
        <Route path="/workers/:id" element={<WorkerDetailsPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Shared Authenticated Messages Route */}
      <Route
        element={
          <ProtectedRoute roles={['customer', 'worker', 'admin']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/messages" element={<MessagesPage />} />
      </Route>

      {/* Customer Routes */}
      <Route
        path="/customer"
        element={
          <ProtectedRoute roles={['customer']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<CustomerDashboard />} />
        <Route path="bookings" element={<CustomerBookings />} />
        <Route path="reviews" element={<CustomerReviews />} />
        <Route path="profile" element={<ProfileSettings />} />
      </Route>

      {/* Worker Routes */}
      <Route
        path="/worker"
        element={
          <ProtectedRoute roles={['worker']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<WorkerDashboard />} />
        <Route path="profile" element={<WorkerProfile />} />
        <Route path="services" element={<WorkerServices />} />
        <Route path="bookings" element={<WorkerBookings />} />
        <Route path="customers" element={<WorkerCustomers />} />
        <Route path="earnings" element={<WorkerEarnings />} />
        <Route path="availability" element={<WorkerAvailability />} />
      </Route>

      {/* Admin Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={['admin']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="overview" replace />} />
        <Route path="overview" element={<AdminOverview />} />
        <Route path="customers" element={<AdminCustomers />} />
        <Route path="workers" element={<AdminWorkers />} />
        <Route path="verify-workers" element={<AdminVerifyWorkers />} />
        <Route path="services" element={<AdminServices />} />
        <Route path="bookings" element={<AdminBookings />} />
        <Route path="complaints" element={<AdminComplaints />} />
        <Route path="reports" element={<AdminReports />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </>
  );
}
