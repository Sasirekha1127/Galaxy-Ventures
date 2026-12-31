import { useCallback, useEffect, useState } from 'react';
import { Briefcase, Calendar, Clock, Eye, Handshake, Mail, Phone, Search, Trash2 } from 'lucide-react';
import { enquiriesApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

const PARTNER_STATUSES = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'partnered', label: 'Partnered' },
  { value: 'closed', label: 'Closed' },
];

function formatPreferredDate(value) {
  if (!value) return '—';
  const raw = String(value).slice(0, 10);
  const parsed = new Date(`${raw}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatPreferredTime(timeStr) {
  if (!timeStr) return '—';
  const [hStr, mStr] = String(timeStr).split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return timeStr;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${mStr || '00'} ${suffix}`;
}

export default function PartnerEnquiriesPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [status, setStatus] = useState('all');
  const [hasBusiness, setHasBusiness] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await enquiriesApi.listPartner({ status, hasBusiness, search, page, limit: 20 });
      setItems(res.data || []);
      setMeta(res.meta || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [status, hasBusiness, search, page, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleOpenDetail = async (item) => {
    setActive({ ...item });
    try {
      const res = await enquiriesApi.getPartner(item.id);
      if (res.data) setActive(res.data);
    } catch {
      // keep table snapshot if detail fetch fails
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!active) return;
    setSaving(true);
    try {
      await enquiriesApi.updatePartner(active.id, {
        status: active.status,
        adminNotes: active.admin_notes || '',
      });
      toast.success('Partner enquiry updated');
      setActive(null);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete partnership enquiry from "${item.full_name}"?`)) return;
    try {
      await enquiriesApi.deletePartner(item.id);
      toast.success('Partner enquiry deleted');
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
          <h3>Partner With Us Enquiries</h3>
          <p className="gv-muted" style={{ margin: '4px 0 0', fontSize: '0.84rem' }}>
            Manage partnership requests submitted through the navbar Partner With Us popup.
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
              placeholder="Search name, email, phone, business..."
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
            />
          </div>

          <select
            className="gv-select"
            style={{ width: 205 }}
            value={hasBusiness}
            onChange={(e) => {
              setPage(1);
              setHasBusiness(e.target.value);
            }}
            aria-label="Filter by current business status"
          >
            <option value="all">Current Business: All</option>
            <option value="yes">Current Business: Yes</option>
            <option value="no">Current Business: No</option>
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
            {PARTNER_STATUSES.map((st) => (
              <option key={st.value} value={st.value}>
                {st.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <p className="gv-muted">Loading partner enquiries...</p>
      ) : items.length === 0 ? (
        <p className="gv-muted">No partner enquiries found matching the selected filters.</p>
      ) : (
        <div className="gv-table-wrap">
          <table className="gv-table">
            <thead>
              <tr>
                <th>Applicant &amp; Contact</th>
                <th>Current Business</th>
                <th>Convenient Slot</th>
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
                      <Phone size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                      {item.phone}
                    </div>
                    <div className="gv-muted" style={{ fontSize: '0.76rem' }}>
                      <Mail size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                      {item.email}
                    </div>
                  </td>
                  <td>
                    {item.has_current_business ? (
                      <div>
                        <span className="gv-badge gv-badge--info" style={{ marginBottom: 4 }}>
                          <Briefcase size={11} style={{ marginRight: 4 }} />
                          Yes · {item.business_name}
                        </span>
                        {item.business_brief && (
                          <div
                            className="gv-muted"
                            style={{
                              fontSize: '0.78rem',
                              maxWidth: 260,
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                            title={item.business_brief}
                          >
                            {item.business_brief}
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="gv-badge gv-badge--neutral">No Existing Business</span>
                    )}
                  </td>
                  <td>
                    <div style={{ fontWeight: 500, fontSize: '0.86rem' }}>
                      <Calendar size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                      {formatPreferredDate(item.preferred_date)}
                    </div>
                    <div className="gv-muted" style={{ fontSize: '0.78rem' }}>
                      <Clock size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                      {formatPreferredTime(item.preferred_time)}
                    </div>
                  </td>
                  <td>
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="gv-muted" style={{ fontSize: '0.82rem' }}>
                    {new Date(item.created_at).toLocaleDateString()}
                  </td>
                  <td>
                    <div className="gv-row-actions">
                      <button
                        type="button"
                        className="gv-btn gv-btn--secondary gv-btn--sm"
                        onClick={() => handleOpenDetail(item)}
                      >
                        <Eye size={13} /> View
                      </button>
                      <button
                        type="button"
                        className="gv-btn gv-btn--danger gv-btn--sm"
                        onClick={() => handleDelete(item)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {meta.totalPages > 1 && (
        <div className="gv-pagination">
          <span className="gv-muted" style={{ fontSize: '0.82rem' }}>
            Page {meta.page} of {meta.totalPages} ({meta.total} total)
          </span>
          <div className="gv-row-actions">
            <button
              type="button"
              className="gv-btn gv-btn--secondary gv-btn--sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Prev
            </button>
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
      )}

      {active && (
        <Modal
          title={`Partner Request — ${active.full_name}`}
          onClose={() => setActive(null)}
          footer={
            <>
              <button
                type="button"
                className="gv-btn gv-btn--secondary"
                onClick={() => setActive(null)}
              >
                Close
              </button>
              <button
                type="submit"
                form="partner-enquiry-update-form"
                className="gv-btn gv-btn--primary"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </>
          }
        >
          <form id="partner-enquiry-update-form" onSubmit={handleUpdate}>
            <div className="gv-form-grid" style={{ marginBottom: 16 }}>
              <div>
                <div className="gv-field__label">Full Name</div>
                <div>{active.full_name}</div>
              </div>
              <div>
                <div className="gv-field__label">Email Address</div>
                <div>
                  <a href={`mailto:${active.email}`}>{active.email}</a>
                </div>
              </div>
              <div>
                <div className="gv-field__label">Phone Number</div>
                <div>
                  <a href={`tel:${active.phone}`}>{active.phone}</a>
                </div>
              </div>
              <div>
                <div className="gv-field__label">Convenient Date &amp; Time to Connect</div>
                <div>
                  {formatPreferredDate(active.preferred_date)} at{' '}
                  {formatPreferredTime(active.preferred_time)}
                </div>
              </div>
              <div>
                <div className="gv-field__label">Has Current Business?</div>
                <div>
                  <span
                    className={`gv-badge ${
                      active.has_current_business ? 'gv-badge--info' : 'gv-badge--neutral'
                    }`}
                  >
                    <Handshake size={12} style={{ marginRight: 4 }} />
                    {active.has_current_business ? 'Yes — Existing Business' : 'No'}
                  </span>
                </div>
              </div>
              {active.has_current_business ? (
                <div>
                  <div className="gv-field__label">Business Name</div>
                  <div style={{ fontWeight: 600 }}>{active.business_name || '—'}</div>
                </div>
              ) : null}
            </div>

            {active.has_current_business ? (
              <div className="gv-field" style={{ marginBottom: 16 }}>
                <span className="gv-field__label">Business Brief</span>
                <div
                  style={{
                    background: '#f8fafc',
                    padding: 12,
                    borderRadius: 10,
                    border: '1px solid #e2e8f0',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {active.business_brief || 'No brief provided'}
                </div>
              </div>
            ) : null}

            <div className="gv-field">
              <label className="gv-field__label">Pipeline Status</label>
              <select
                className="gv-select"
                value={active.status}
                onChange={(e) => setActive({ ...active, status: e.target.value })}
              >
                {PARTNER_STATUSES.map((st) => (
                  <option key={st.value} value={st.value}>
                    {st.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="gv-field" style={{ marginTop: 12 }}>
              <label className="gv-field__label">Internal Admin Notes</label>
              <textarea
                className="gv-textarea"
                rows={4}
                value={active.admin_notes || ''}
                onChange={(e) => setActive({ ...active, admin_notes: e.target.value })}
                placeholder="Log partnership call notes, next follow-up time, or onboarding status..."
              />
            </div>

            <div className="gv-muted" style={{ fontSize: '0.78rem', marginTop: 10 }}>
              Submitted on {new Date(active.created_at).toLocaleString()}
              {active.updated_at ? ` · Last updated ${new Date(active.updated_at).toLocaleString()}` : ''}
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
