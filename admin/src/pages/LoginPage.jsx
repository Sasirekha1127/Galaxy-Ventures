import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { AlertCircle, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { admin, loading, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (loading) {
    return (
      <div className="gv-login-page">
        <div className="gv-login-card" style={{ textAlign: 'center' }}>
          <p className="gv-muted">Checking session...</p>
        </div>
      </div>
    );
  }

  if (admin) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="gv-login-page">
      <div className="gv-login-card">
        <div className="gv-login-head">
          <span className="gv-login-badge">Admin Portal</span>
          <h1 style={{ fontSize: '1.65rem', marginBottom: 6 }}>
            Galaxy <span style={{ color: 'var(--gv-teal)' }}>Ventures</span>
          </h1>
          <p className="gv-muted" style={{ margin: 0 }}>
            Sign in to manage website content, media, SEO, and enquiries.
          </p>
        </div>

        {error && (
          <div className="gv-alert gv-alert--error" role="alert">
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="gv-form-grid">
          <div className="gv-field gv-field--full">
            <label htmlFor="admin-email">Email Address</label>
            <input
              id="admin-email"
              type="email"
              className="gv-input"
              placeholder="admin@galaxyventures.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoFocus
              required
            />
          </div>

          <div className="gv-field gv-field--full">
            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              className="gv-input"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="gv-field gv-field--full" style={{ marginTop: 4 }}>
            <button
              type="submit"
              className="gv-btn gv-btn--primary"
              style={{ width: '100%', padding: '11px 16px' }}
              disabled={submitting}
            >
              <Lock size={15} />
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
