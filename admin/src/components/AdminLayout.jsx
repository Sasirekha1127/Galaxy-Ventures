import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Home,
  Info,
  Briefcase,
  FileText,
  MessageSquareQuote,
  SearchCode,
  Images,
  LayoutGrid,
  Mail,
  ClipboardList,
  Globe,
  Handshake,
  Building2,
  LogOut,
  KeyRound,
  Menu,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authApi } from '../services/api';
import Modal from './Modal';

const NAV_GROUPS = [
  {
    title: 'Overview',
    items: [{ to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true }],
  },
  {
    title: 'Website & Content',
    items: [
      { to: '/home-cms', label: 'Home Page CMS', icon: Home },
      { to: '/about-cms', label: 'About Page CMS', icon: Info },
      { to: '/nri-cms', label: 'NRI Page CMS', icon: Building2 },
      { to: '/gallery-cms', label: 'Gallery CMS', icon: LayoutGrid },
      { to: '/services', label: 'Services Management', icon: Briefcase },
      { to: '/blogs', label: 'Blogs Management', icon: FileText },
      { to: '/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
    ],
  },
  {
    title: 'Growth & Media',
    items: [
      { to: '/seo', label: 'SEO Management', icon: SearchCode },
      { to: '/media', label: 'Media Library', icon: Images },
    ],
  },
  {
    title: 'Enquiries',
    items: [
      { to: '/enquiries/contact', label: 'Contact Enquiries', icon: Mail },
      { to: '/enquiries/quote', label: 'Quote Enquiries', icon: ClipboardList },
      { to: '/enquiries/nri', label: 'NRI Enquiries', icon: Globe },
      { to: '/enquiries/partner', label: 'Partner Enquiries', icon: Handshake },
    ],
  },
];

const ROUTE_TITLES = {
  '/': 'Dashboard',
  '/home-cms': 'Home Page Content Management',
  '/about-cms': 'About Page Content Management',
  '/nri-cms': 'NRI services Page CMS',
  '/gallery-cms': 'Gallery Page Management',
  '/services': 'Services & Categories Management',
  '/blogs': 'Blogs & Categories Management',
  '/testimonials': 'Testimonials Management',
  '/seo': 'SEO Metadata Management',
  '/media': 'Media & Image Library',
  '/enquiries/contact': 'Contact Page Enquiries',
  '/enquiries/quote': 'Quote Modal Enquiries',
  '/enquiries/nri': 'NRI Property Enquiries',
  '/enquiries/partner': 'Partner With Us Enquiries',
};

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const toast = useToast();
  const { pathname } = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pwdOpen, setPwdOpen] = useState(false);
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '' });
  const [savingPwd, setSavingPwd] = useState(false);

  const pageTitle = ROUTE_TITLES[pathname] || 'Admin CMS';

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setSavingPwd(true);
    try {
      await authApi.changePassword(pwdForm);
      toast.success('Password updated successfully');
      setPwdOpen(false);
      setPwdForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="gv-shell">
      <div
        className={`gv-sidebar-backdrop${sidebarOpen ? ' is-open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`gv-sidebar${sidebarOpen ? ' is-open' : ''}`}>
        <div className="gv-sidebar__brand">
          <div className="gv-brand-mark">
            <strong>
              Galaxy <span>Ventures</span>
            </strong>
            <small>Admin CMS Portal</small>
          </div>
        </div>

        <nav className="gv-sidebar__nav" aria-label="Admin navigation">
          {NAV_GROUPS.map((group) => (
            <div className="gv-nav-group" key={group.title}>
              <div className="gv-nav-group__title">{group.title}</div>
              {group.items.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) => `gv-nav-link${isActive ? ' is-active' : ''}`}
                >
                  <Icon size={17} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      <div className="gv-main">
        <header className="gv-topbar">
          <div className="gv-topbar__left">
            <button
              type="button"
              className="gv-icon-btn gv-mobile-toggle"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle sidebar"
            >
              <Menu size={18} />
            </button>
            <h1 className="gv-topbar__title">{pageTitle}</h1>
          </div>

          <div className="gv-topbar__right">
            <span className="gv-muted" style={{ display: 'none' }}>
              {admin?.email}
            </span>
            <div style={{ textAlign: 'right', marginRight: 4 }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--gv-navy)' }}>
                {admin?.name}
              </div>
              <div style={{ fontSize: '0.73rem', color: 'var(--gv-muted)' }}>{admin?.email}</div>
            </div>
            <button
              type="button"
              className="gv-btn gv-btn--secondary gv-btn--sm"
              onClick={() => setPwdOpen(true)}
              title="Change Password"
            >
              <KeyRound size={14} /> Password
            </button>
            <button
              type="button"
              className="gv-btn gv-btn--danger gv-btn--sm"
              onClick={logout}
            >
              <LogOut size={14} /> Logout
            </button>
          </div>
        </header>

        <main className="gv-content">
          <Outlet />
        </main>
      </div>

      <Modal
        open={pwdOpen}
        title="Change Admin Password"
        size="sm"
        onClose={() => setPwdOpen(false)}
      >
        <form onSubmit={handleChangePassword} className="gv-form-grid">
          <div className="gv-field gv-field--full">
            <label htmlFor="cur-pwd">Current Password</label>
            <input
              id="cur-pwd"
              type="password"
              className="gv-input"
              value={pwdForm.currentPassword}
              onChange={(e) =>
                setPwdForm((p) => ({ ...p, currentPassword: e.target.value }))
              }
              required
            />
          </div>
          <div className="gv-field gv-field--full">
            <label htmlFor="new-pwd">New Password (min 8 chars)</label>
            <input
              id="new-pwd"
              type="password"
              className="gv-input"
              minLength={8}
              value={pwdForm.newPassword}
              onChange={(e) => setPwdForm((p) => ({ ...p, newPassword: e.target.value }))}
              required
            />
          </div>
          <div className="gv-modal__actions">
            <button
              type="button"
              className="gv-btn gv-btn--secondary"
              onClick={() => setPwdOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="gv-btn gv-btn--primary" disabled={savingPwd}>
              {savingPwd ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
