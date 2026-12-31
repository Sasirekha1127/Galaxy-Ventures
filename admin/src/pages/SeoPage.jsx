import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { resolveMediaUrl, seoApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import { MediaField } from '../components/MediaPickerModal';

const emptySeo = {
  routeKey: '',
  pageLabel: '',
  metaTitle: '',
  metaDescription: '',
  metaKeywords: '',
  ogTitle: '',
  ogDescription: '',
  ogImage: '',
  canonicalUrl: '',
  robots: 'index, follow',
};

export default function SeoPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, item: null, isNew: false });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await seoApi.list();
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
      await seoApi.upsert(form.routeKey.trim().toLowerCase(), form);
      toast.success('SEO metadata saved');
      setModal({ open: false, item: null, isNew: false });
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="gv-card">
      <div className="gv-card-header">
        <div>
          <h3>Per-Route SEO & Google Snippet Preview Cards</h3>
          <p className="gv-muted" style={{ margin: '4px 0 0' }}>
            Preview how each page appears in search results and click Edit SEO to update metadata.
          </p>
        </div>
        <button
          type="button"
          className="gv-btn gv-btn--primary"
          onClick={() => setModal({ open: true, item: { ...emptySeo }, isNew: true })}
        >
          <Plus size={15} /> Add Route SEO
        </button>
      </div>

      {loading ? (
        <p className="gv-muted">Loading SEO records...</p>
      ) : (
        <div className="gv-cms-grid">
          {items.map((item) => (
            <article className="gv-seo-card" key={item.id}>
              <div className="gv-feature-card__head">
                <div className="gv-actions-row">
                  <span className="gv-badge gv-badge--info">{item.routeKey}</span>
                  <strong>{item.pageLabel}</strong>
                </div>
                <span className="gv-badge gv-badge--neutral">{item.robots}</span>
              </div>

              <div className="gv-serp-preview">
                <div className="gv-serp-preview__url">
                  {item.canonicalUrl || `https://galaxyventures.in/${item.routeKey === 'home' ? '' : item.routeKey}`}
                </div>
                <div className="gv-serp-preview__title">{item.metaTitle}</div>
                <p className="gv-serp-preview__desc">
                  {item.metaDescription || 'No meta description configured yet.'}
                </p>
              </div>

              {item.ogImage && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <img src={resolveMediaUrl(item.ogImage)} alt={item.pageLabel} className="gv-thumb" />
                  <span className="gv-muted" style={{ fontSize: '0.78rem' }}>
                    Open Graph Share Image
                  </span>
                </div>
              )}

              <div className="gv-feature-card__foot">
                <span className="gv-muted" style={{ fontSize: '0.78rem' }}>
                  {item.metaKeywords ? 'Keywords set' : 'No keywords'}
                </span>
                <button
                  type="button"
                  className="gv-btn gv-btn--primary gv-btn--sm"
                  onClick={() => setModal({ open: true, item: { ...item }, isNew: false })}
                >
                  <Pencil size={13} /> Edit SEO
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modal.open}
        title={modal.isNew ? 'Add Route SEO' : `Edit SEO: ${modal.item?.pageLabel}`}
        size="lg"
        onClose={() => setModal({ open: false, item: null, isNew: false })}
      >
        {modal.item && (
          <form onSubmit={handleSave} className="gv-form-grid">
            <div className="gv-field">
              <label>Route Key*</label>
              <input
                className="gv-input"
                value={modal.item.routeKey}
                disabled={!modal.isNew}
                placeholder="home, about, services, blogs, contact"
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, routeKey: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field">
              <label>Page Label*</label>
              <input
                className="gv-input"
                value={modal.item.pageLabel}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, pageLabel: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field gv-field--full">
              <label>Meta Title*</label>
              <input
                className="gv-input"
                value={modal.item.metaTitle}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, metaTitle: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field gv-field--full">
              <label>Meta Description</label>
              <textarea
                className="gv-textarea"
                value={modal.item.metaDescription || ''}
                onChange={(e) =>
                  setModal((m) => ({
                    ...m,
                    item: { ...m.item, metaDescription: e.target.value },
                  }))
                }
              />
            </div>
            <div className="gv-field gv-field--full">
              <label>Meta Keywords</label>
              <input
                className="gv-input"
                value={modal.item.metaKeywords || ''}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, metaKeywords: e.target.value } }))
                }
              />
            </div>
            <div className="gv-field">
              <label>Open Graph Title</label>
              <input
                className="gv-input"
                value={modal.item.ogTitle || ''}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, ogTitle: e.target.value } }))
                }
              />
            </div>
            <div className="gv-field">
              <label>Robots Directive</label>
              <input
                className="gv-input"
                value={modal.item.robots || 'index, follow'}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, robots: e.target.value } }))
                }
              />
            </div>
            <div className="gv-field gv-field--full">
              <label>Open Graph Description</label>
              <textarea
                className="gv-textarea"
                rows={2}
                value={modal.item.ogDescription || ''}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, ogDescription: e.target.value } }))
                }
              />
            </div>
            <div className="gv-field gv-field--full">
              <label>Canonical URL</label>
              <input
                className="gv-input"
                placeholder="https://galaxyventures.in/..."
                value={modal.item.canonicalUrl || ''}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, canonicalUrl: e.target.value } }))
                }
              />
            </div>
            <MediaField
              label="Open Graph Share Image"
              value={modal.item.ogImage || ''}
              onChange={(val) => setModal((m) => ({ ...m, item: { ...m.item, ogImage: val } }))}
              folder="settings"
              fullWidth
            />
            <div className="gv-modal__actions">
              <button
                type="button"
                className="gv-btn gv-btn--secondary"
                onClick={() => setModal({ open: false, item: null, isNew: false })}
              >
                Cancel
              </button>
              <button type="submit" className="gv-btn gv-btn--primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save SEO'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
