import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Quote, Star, Trash2 } from 'lucide-react';
import { testimonialsApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

const emptyTestimonial = {
  name: '',
  role: '',
  quote: '',
  rating: 5,
  showInHeroMarquee: true,
  sortOrder: 1,
  isActive: true,
};

export default function TestimonialsPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, item: null });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await testimonialsApi.list();
      setItems(res.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const form = modal.item;
    try {
      if (form.dbId) {
        await testimonialsApi.update(form.dbId, form);
        toast.success('Testimonial updated');
      } else {
        await testimonialsApi.create(form);
        toast.success('Testimonial added');
      }
      setModal({ open: false, item: null });
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete testimonial from "${item.name}"?`)) return;
    try {
      await testimonialsApi.remove(item.dbId);
      toast.success('Testimonial deleted');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="gv-card">
      <div className="gv-card-header">
        <div>
          <h3>Client Testimonials & Hero Marquee Reviews ({items.length})</h3>
          <p className="gv-muted" style={{ margin: '4px 0 0' }}>
            Click Edit on any review card to update its quote, stars, or Hero Marquee visibility.
          </p>
        </div>
        <button
          type="button"
          className="gv-btn gv-btn--primary"
          onClick={() =>
            setModal({
              open: true,
              item: { ...emptyTestimonial, sortOrder: items.length + 1 },
            })
          }
        >
          <Plus size={15} /> Add Testimonial
        </button>
      </div>

      {loading ? (
        <p className="gv-muted">Loading testimonials...</p>
      ) : (
        <div className="gv-cms-grid">
          {items.map((item) => (
            <article className="gv-feature-card" key={item.dbId}>
              <div className="gv-feature-card__head">
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  {Array.from({ length: item.rating || 5 }).map((_, i) => (
                    <Star key={i} size={14} fill="#F59E0B" color="#F59E0B" />
                  ))}
                </div>
                <div className="gv-actions-row">
                  {item.showInHeroMarquee && (
                    <span className="gv-badge gv-badge--info">Hero Marquee</span>
                  )}
                  <StatusBadge status={item.isActive ? 'active' : 'inactive'} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <Quote size={18} color="var(--gv-teal)" style={{ flexShrink: 0, marginTop: 2 }} />
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--gv-text)' }}>
                  “{item.quote}”
                </p>
              </div>

              <div>
                <div style={{ fontWeight: 700, color: 'var(--gv-navy)', fontSize: '0.92rem' }}>
                  {item.name}
                </div>
                {item.role && (
                  <div className="gv-muted" style={{ fontSize: '0.78rem' }}>
                    {item.role}
                  </div>
                )}
              </div>

              <div className="gv-feature-card__foot">
                <button
                  type="button"
                  className="gv-btn gv-btn--primary gv-btn--sm"
                  onClick={() => setModal({ open: true, item: { ...item } })}
                >
                  <Pencil size={13} /> Edit Review
                </button>
                <button
                  type="button"
                  className="gv-btn gv-btn--danger gv-btn--sm"
                  onClick={() => handleDelete(item)}
                >
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modal.open}
        title={modal.item?.dbId ? 'Edit Testimonial' : 'Add Testimonial'}
        onClose={() => setModal({ open: false, item: null })}
      >
        {modal.item && (
          <form onSubmit={handleSave} className="gv-form-grid">
            <div className="gv-field">
              <label>Client Name*</label>
              <input
                className="gv-input"
                value={modal.item.name}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, name: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field">
              <label>Client Role / Location</label>
              <input
                className="gv-input"
                value={modal.item.role || ''}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, role: e.target.value } }))
                }
              />
            </div>
            <div className="gv-field gv-field--full">
              <label>Testimonial Quote*</label>
              <textarea
                className="gv-textarea"
                rows={4}
                value={modal.item.quote}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, quote: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field">
              <label>Rating (1-5)</label>
              <input
                type="number"
                min={1}
                max={5}
                className="gv-input"
                value={modal.item.rating}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, rating: Number(e.target.value) } }))
                }
              />
            </div>
            <div className="gv-field">
              <label>Sort Order</label>
              <input
                type="number"
                className="gv-input"
                value={modal.item.sortOrder}
                onChange={(e) =>
                  setModal((m) => ({
                    ...m,
                    item: { ...m.item, sortOrder: Number(e.target.value) },
                  }))
                }
              />
            </div>
            <div className="gv-field">
              <label className="gv-checkbox-row">
                <input
                  type="checkbox"
                  checked={Boolean(modal.item.showInHeroMarquee)}
                  onChange={(e) =>
                    setModal((m) => ({
                      ...m,
                      item: { ...m.item, showInHeroMarquee: e.target.checked },
                    }))
                  }
                />
                Show in Home Hero Marquee
              </label>
            </div>
            <div className="gv-field">
              <label className="gv-checkbox-row">
                <input
                  type="checkbox"
                  checked={Boolean(modal.item.isActive)}
                  onChange={(e) =>
                    setModal((m) => ({ ...m, item: { ...m.item, isActive: e.target.checked } }))
                  }
                />
                Active
              </label>
            </div>
            <div className="gv-modal__actions">
              <button
                type="button"
                className="gv-btn gv-btn--secondary"
                onClick={() => setModal({ open: false, item: null })}
              >
                Cancel
              </button>
              <button type="submit" className="gv-btn gv-btn--primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Testimonial'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
