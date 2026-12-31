import { useCallback, useEffect, useState } from 'react';
import { Eye, Globe, MapPin, MessageCircle, Search, Trash2 } from 'lucide-react';
import { nriApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

const NRI_STATUSES = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

const NRI_SERVICE_FILTERS = [
  'Vacant Land Maintenance',
  'Property Monitoring',
  'Property Consultancy',
  'Sell My Property',
  'Documentation Assistance',
  'Complete Property Management',
  'Other',
];

export default function NriEnquiriesPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [status, setStatus] = useState('all');
  const [service, setService] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await nriApi.listEnquiries({ status, service, search, page, limit: 20 });
      setItems(res.data || []);
      setMeta(res.meta || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [status, service, search, page, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleOpenDetail = async (item) => {
    setActive({ ...item });
    try {
      const res = await nriApi.getEnquiry(item.id);
      if (res.data) setActive(res.data);
    } catch {
      // keep row snapshot if detail refresh fails
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!active) return;
    setSaving(true);
    try {
      await nriApi.updateEnquiry(active.id, {
        status: active.status,
        adminNotes: active.admin_notes || '',
      });
      toast.success('NRI enquiry updated');
      setActive(null);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete NRI enquiry from "${item.full_name}"?`)) return;
    try {
      await nriApi.deleteEnquiry(item.id);
      toast.success('NRI enquiry deleted');
      if (active?.id === item.id) setActive(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="gv-card">
      <div className="gv-card-header">
        <div>
          <h3>NRI Property Enquiries</h3>
          <p className="gv-muted" style={{ margin: '4px 0 0', fontSize: '0.84rem' }}>
            Manage international owner requests from the /nri-services enquiry desk.
          </p>
        </div>
      </div>

      <div className="gv-toolbar">
        <div className="gv-toolbar__filters" style={{ flexWrap: 'wrap' }}>
          <div className="gv-search-box">
            <Search size={15} />
            <input
              type="search"
              className="gv-input"
              placeholder="Search name, email, property location, country..."
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
            />
          </div>

          <select
            className="gv-select"
            style={{ width: 220 }}
            value={service}
            onChange={(e) => {
              setPage(1);
              setService(e.target.value);
            }}
            aria-label="Filter by required service"
          >
            <option value="all">All NRI services</option>
            {NRI_SERVICE_FILTERS.map((svc) => (
              <option key={svc} value={svc}>
                {svc}
              </option>
            ))}
          </select>

          <select
            className="gv-select"
            style={{ width: 170 }}
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            {NRI_STATUSES.map((st) => (
              <option key={st.value} value={st.value}>
                {st.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <p className="gv-muted">Loading NRI enquiries...</p>
      ) : items.length === 0 ? (
        <p className="gv-muted">No NRI enquiries found matching the selected filters.</p>
      ) : (
        <div className="gv-table-wrap">
          <table className="gv-table">
            <thead>
              <tr>
                <th>Client & Country</th>
                <th>Property Location & Type</th>
                <th>Required Service</th>
                <th>Status</th>
                <th>Submitted</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{item.full_name}</div>
                    <div className="gv-muted" style={{ fontSize: '0.78rem' }}>
                      <Globe size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                      {item.country_of_residence} · {item.whatsapp_number}
                    </div>
                    <div className="gv-muted" style={{ fontSize: '0.76rem' }}>
                      {item.email}
                    </div>
                  </td>
                  <td>
                    <div>
                      <MapPin size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                      {item.property_location}
                    </div>
                    <div className="gv-muted" style={{ fontSize: '0.78rem' }}>
                      {item.property_type}
                      {item.property_size ? ` · ${item.property_size}` : ''}
                    </div>
                  </td>
                  <td>
                    <div>{item.required_service}</div>
                    {item.admin_notes && (
                      <div className="gv-muted" style={{ fontSize: '0.75rem', marginTop: 2 }}>
                        Notes added
                      </div>
                    )}
                  </td>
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
                        onClick={() => handleOpenDetail(item)}
                        aria-label="View & update NRI enquiry"
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        type="button"
                        className="gv-icon-btn gv-icon-btn--danger"
                        onClick={() => handleDelete(item)}
                        aria-label="Delete NRI enquiry"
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
        <span>Total: {meta.total} NRI enquiries</span>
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
        title={`NRI Enquiry — ${active?.full_name || ''}`}
        onClose={() => setActive(null)}
      >
        {active && (
          <form onSubmit={handleUpdate} className="gv-form-grid">
            <div className="gv-subcard gv-field--full gv-form-grid">
              <div>
                <strong>Full Name:</strong> {active.full_name}
              </div>
              <div>
                <strong>Email:</strong> {active.email}
              </div>
              <div>
                <strong>Country of Residence:</strong> {active.country_of_residence}
              </div>
              <div>
                <strong>WhatsApp:</strong>{' '}
                <span>
                  <MessageCircle size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                  {active.whatsapp_number}
                </span>
              </div>
              <div>
                <strong>Property Location:</strong> {active.property_location}
              </div>
              <div>
                <strong>Property Type:</strong> {active.property_type}
              </div>
              <div>
                <strong>Property Size:</strong> {active.property_size || '—'}
              </div>
              <div>
                <strong>Required Service:</strong> {active.required_service}
              </div>
              <div>
                <strong>Submitted On:</strong> {new Date(active.created_at).toLocaleString()}
              </div>
              <div>
                <strong>Last Updated:</strong>{' '}
                {active.updated_at ? new Date(active.updated_at).toLocaleString() : '—'}
              </div>
              <div className="gv-field--full">
                <strong>Additional Information:</strong>
                <p style={{ margin: '4px 0 0', whiteSpace: 'pre-wrap' }}>
                  {active.message || 'No additional notes provided.'}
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
                {NRI_STATUSES.map((st) => (
                  <option key={st.value} value={st.value}>
                    {st.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="gv-field gv-field--full">
              <label>Internal Admin Notes & History Log</label>
              <textarea
                className="gv-textarea"
                rows={4}
                value={active.admin_notes || ''}
                onChange={(e) => setActive((a) => ({ ...a, admin_notes: e.target.value }))}
                placeholder="Record calls, WhatsApp updates, inspection schedule, or action log..."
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
