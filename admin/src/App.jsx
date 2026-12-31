import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import AdminLayout from './components/AdminLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import HomeCmsPage from './pages/HomeCmsPage';
import AboutCmsPage from './pages/AboutCmsPage';
import ServicesPage from './pages/ServicesPage';
import BlogsPage from './pages/BlogsPage';
import TestimonialsPage from './pages/TestimonialsPage';
import SeoPage from './pages/SeoPage';
import MediaPage from './pages/MediaPage';
import GalleryCmsPage from './pages/GalleryCmsPage';
import EnquiriesPage from './pages/EnquiriesPage';
import NriEnquiriesPage from './pages/NriEnquiriesPage';
import PartnerEnquiriesPage from './pages/PartnerEnquiriesPage';
import NriManagementPage from './pages/NriManagementPage';

function ProtectedRoute({ children }) {
  const { admin, loading } = useAuth();
  if (loading) {
    return (
      <div className="gv-login-page">
        <div className="gv-login-card" style={{ textAlign: 'center' }}>
          <p className="gv-muted">Verifying session...</p>
        </div>
      </div>
    );
  }
  if (!admin) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/" element={<DashboardPage />} />
              <Route path="/home-cms" element={<HomeCmsPage />} />
              <Route path="/about-cms" element={<AboutCmsPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/blogs" element={<BlogsPage />} />
              <Route path="/testimonials" element={<TestimonialsPage />} />
              <Route path="/seo" element={<SeoPage />} />
              <Route path="/media" element={<MediaPage />} />
              <Route path="/gallery-cms" element={<GalleryCmsPage />} />
              <Route path="/nri-cms" element={<NriManagementPage />} />
              <Route path="/enquiries/contact" element={<EnquiriesPage type="contact" />} />
              <Route path="/enquiries/quote" element={<EnquiriesPage type="quote" />} />
              <Route path="/enquiries/nri" element={<NriEnquiriesPage />} />
              <Route path="/enquiries/partner" element={<PartnerEnquiriesPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
