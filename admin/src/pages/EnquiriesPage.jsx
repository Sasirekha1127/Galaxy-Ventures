import { useCallback, useEffect, useState } from 'react';
import { Eye, Search, Trash2 } from 'lucide-react';
import { enquiriesApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

const CONFIG = {
  contact: {
    title: 'Contact Form Enquiries',
    statuses: ['new', 'in_review', 'resolved'],
    listFn: enquiriesApi.listContact,
    updateFn: enquiriesApi.updateContact,
    deleteFn: enquiriesApi.deleteContact,
  },
  quote: {
    title: 'Quote / Property Management Modal Enquiries',
    statuses: ['new', 'contacted', 'quoted', 'closed'],
    listFn: enquiriesApi.listQuote,
    updateFn: enquiriesApi.updateQuote,
    deleteFn: enquiriesApi.deleteQuote,
  },
};

export default function EnquiriesPage({ type = 'contact' }) {
  const cfg = CONFIG[type];
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await cfg.listFn({ status, search, page, limit: 20 });
      setItems(res.data || []);
      setMeta(res.meta || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [cfg, status, search, page, toast]);

  useEffect(() => {
    setPage(1);
    setStatus('all');
    setSearch('');
  }, [type]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await cfg.updateFn(active.id, {
        status: active.status,
        adminNotes: active.admin_notes || '',
      });
      toast.success('Enquiry updated');
      setActive(null);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete enquiry from "${item.name}"?`)) return;
    try {
      await cfg.deleteFn(item.id);
      toast.success('Enquiry deleted');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="gv-card">
      <div className="gv-card-header">
        <h3>{cfg.title}</h3>
      </div>

      <div className="gv-toolbar">
        <div className="gv-toolbar__filters">
          <div className="gv-search-box">
            <Search size={15} />
            <input
              type="search"
              className="gv-input"
              placeholder="Search name, phone, email, service..."
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
            />
          </div>
          <select
            className="gv-select"
            style={{ width: 170 }}
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
          >
            <option value="all">All Statuses</option>
            {cfg.statuses.map((st) => (
              <option key={st} value={st}>
                {st.replace(/_/g, ' ')}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <p className="gv-muted">Loading enquiries...</p>
      ) : items.length === 0 ? (
        <p className="gv-muted">No enquiries found.</p>
      ) : (
        <div className="gv-table-wrap">
          <table className="gv-table">
            <thead>
              <tr>
                <th>Client</th>
                <th>Service Requested</th>
                {type === 'quote' && <th>District / City</th>}
                <th>Status</th>
                <th>Submitted</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{item.name}</div>
                    <div className="gv-muted" style={{ fontSize: '0.78rem' }}>
                      {item.phone} {item.email ? `· ${item.email}` : ''}
                    </div>
                  </td>
                  <td>
                    <div>{item.service_name}</div>
                    {item.custom_service && (
                      <div className="gv-muted" style={{ fontSize: '0.78rem' }}>
                        Custom: {item.custom_service}
                      </div>
                    )}
                  </td>
                  {type === 'quote' && (
                    <td>
                      {item.city}, {item.district}
                    </td>
                  )}
                  <td>
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="gv-muted" style={{ fontSize: '0.8rem' }}>
                    {new Date(item.created_at).toLocaleString()}
                  </td>
                  <td>
                    <div className="gv-actions-row">
                      <button
                        type="button"
                        className="gv-icon-btn"
                        onClick={() => setActive({ ...item })}
                        aria-label="View & update enquiry"
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        type="button"
                        className="gv-icon-btn gv-icon-btn--danger"
                        onClick={() => handleDelete(item)}
                        aria-label="Delete enquiry"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="gv-pagination">
        <span>Total: {meta.total} enquiries</span>
        <div className="gv-actions-row">
          <button
            type="button"
            className="gv-btn gv-btn--secondary gv-btn--sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </button>
          <span>
            Page {meta.page} of {meta.totalPages}
          </span>
          <button
            type="button"
            className="gv-btn gv-btn--secondary gv-btn--sm"
            disabled={page >= meta.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      </div>

      <Modal
        open={Boolean(active)}
        title={`Enquiry from ${active?.name || ''}`}
        onClose={() => setActive(null)}
      >
        {active && (
          <form onSubmit={handleUpdate} className="gv-form-grid">
            <div className="gv-subcard gv-field--full gv-form-grid">
              <div>
                <strong>Phone:</strong> {active.phone}
              </div>
              <div>
                <strong>Email:</strong> {active.email || '—'}
              </div>
              <div>
                <strong>Service:</strong> {active.service_name}
                {active.custom_service ? ` (${active.custom_service})` : ''}
              </div>
              {type === 'quote' && (
                <div>
                  <strong>Location:</strong> {active.city}, {active.district}
                </div>
              )}
              <div className="gv-field--full">
                <strong>Message:</strong>
                <p style={{ margin: '4px 0 0', whiteSpace: 'pre-wrap' }}>
                  {active.message || 'No message provided.'}
                </p>
              </div>
            </div>

            <div className="gv-field">
              <label>Workflow Status</label>
              <select
                className="gv-select"
                value={active.status}
                onChange={(e) => setActive((a) => ({ ...a, status: e.target.value }))}
              >
                {cfg.statuses.map((st) => (
                  <option key={st} value={st}>
                    {st.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>

            <div className="gv-field gv-field--full">
              <label>Internal Admin Notes</label>
              <textarea
                className="gv-textarea"
                value={active.admin_notes || ''}
                onChange={(e) => setActive((a) => ({ ...a, admin_notes: e.target.value }))}
                placeholder="Add follow-up notes..."
              />
            </div>

            <div className="gv-modal__actions">
              <button
                type="button"
                className="gv-btn gv-btn--secondary"
                onClick={() => setActive(null)}
              >
                Close
              </button>
              <button type="submit" className="gv-btn gv-btn--primary" disabled={saving}>
                {saving ? 'Saving...' : 'Update Enquiry'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
