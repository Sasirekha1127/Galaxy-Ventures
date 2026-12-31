import { useCallback, useEffect, useState } from 'react';
import { Check, Pencil, Plus, Save, Search, Trash2 } from 'lucide-react';
import { resolveMediaUrl, servicesApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { MediaField } from '../components/MediaPickerModal';
import { StringListEditor } from '../components/ArrayFieldEditors';

const emptyService = (categories) => ({
  categoryId: categories[0]?.id || '',
  slug: '',
  number: '10',
  title: '',
  tagline: '',
  description: '',
  popupSummary: '',
  overview: '',
  turnaround: '',
  reporting: '',
  image: '',
  sortOrder: 10,
  showInHomeSlider: true,
  showInPopup: true,
  isActive: true,
  metaTitle: '',
  metaDescription: '',
  deliverables: [''],
  idealFor: [''],
  processSteps: [{ step: '01', title: '', text: '' }],
});

export default function ServicesPage() {
  const toast = useToast();
  const [tab, setTab] = useState('services');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [overview, setOverview] = useState(null);

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');

  const [svcModal, setSvcModal] = useState({ open: false, item: null });
  const [catModal, setCatModal] = useState({ open: false, item: null });
  const [overviewModal, setOverviewModal] = useState({ open: false, draft: null });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [svcRes, catRes, ovRes] = await Promise.all([
        servicesApi.list({ search, categoryId: catFilter }),
        servicesApi.listCategories(),
        servicesApi.getOverview(),
      ]);
      setServices(svcRes.data || []);
      setCategories(catRes.data || []);
      setOverview(ovRes.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, catFilter, toast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const saveService = async (e) => {
    e.preventDefault();
    setSaving(true);
    const form = svcModal.item;
    const payload = {
      ...form,
      deliverables: (form.deliverables || []).map((d) => d.trim()).filter(Boolean),
      idealFor: (form.idealFor || []).map((a) => a.trim()).filter(Boolean),
      processSteps: (form.processSteps || []).filter((p) => p.title.trim() && p.text.trim()),
    };

    try {
      if (form.dbId) {
        await servicesApi.update(form.dbId, payload);
        toast.success('Service updated');
      } else {
        await servicesApi.create(payload);
        toast.success('Service created');
      }
      setSvcModal({ open: false, item: null });
      loadAll();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteService = async (item) => {
    if (!window.confirm(`Delete service "${item.title}"?`)) return;
    try {
      await servicesApi.remove(item.dbId);
      toast.success('Service deleted');
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const saveCategory = async (e) => {
    e.preventDefault();
    setSaving(true);
    const form = catModal.item;
    try {
      if (form.id) {
        await servicesApi.updateCategory(form.id, form);
        toast.success('Category updated');
      } else {
        await servicesApi.createCategory(form);
        toast.success('Category created');
      }
      setCatModal({ open: false, item: null });
      loadAll();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteCategory = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await servicesApi.deleteCategory(cat.id);
      toast.success('Category deleted');
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const saveOverview = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await servicesApi.updateOverview(overviewModal.draft);
      setOverview(res.data);
      setOverviewModal({ open: false, draft: null });
      toast.success('Services overview updated');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const updateStep = (idx, key, val) => {
    const next = [...(svcModal.item.processSteps || [])];
    next[idx] = { ...next[idx], [key]: val };
    setSvcModal((m) => ({ ...m, item: { ...m.item, processSteps: next } }));
  };

  return (
    <div className="gv-card">
      <div className="gv-tabs">
        <button
          type="button"
          className={`gv-tab${tab === 'services' ? ' is-active' : ''}`}
          onClick={() => setTab('services')}
        >
          Property Services ({services.length})
        </button>
        <button
          type="button"
          className={`gv-tab${tab === 'categories' ? ' is-active' : ''}`}
          onClick={() => setTab('categories')}
        >
          Service Categories ({categories.length})
        </button>
        <button
          type="button"
          className={`gv-tab${tab === 'overview' ? ' is-active' : ''}`}
          onClick={() => setTab('overview')}
        >
          Overview Banner Card
        </button>
      </div>

      {tab === 'services' && (
        <>
          <div className="gv-toolbar">
            <div className="gv-toolbar__filters">
              <div className="gv-search-box">
                <Search size={15} />
                <input
                  type="search"
                  className="gv-input"
                  placeholder="Search services..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <select
                className="gv-select"
                style={{ width: 200 }}
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              className="gv-btn gv-btn--primary"
              onClick={() =>
                setSvcModal({
                  open: true,
                  item: {
                    ...emptyService(categories),
                    number: String(services.length + 1).padStart(2, '0'),
                    sortOrder: services.length + 1,
                  },
                })
              }
            >
              <Plus size={15} /> Add Service
            </button>
          </div>

          {loading ? (
            <p className="gv-muted">Loading services...</p>
          ) : (
            <div className="gv-cms-grid">
              {services.map((svc) => (
                <article className="gv-visual-card" key={svc.dbId}>
                  <div className="gv-visual-card__media">
                    {svc.image && <img src={resolveMediaUrl(svc.image)} alt={svc.title} />}
                    <span className="gv-visual-card__badge-tl">#{svc.number}</span>
                    <div className="gv-visual-card__badge-tr">
                      <StatusBadge status={svc.isActive ? 'active' : 'inactive'} />
                    </div>
                  </div>
                  <div className="gv-visual-card__body">
                    <div className="gv-visual-card__eyebrow">{svc.category}</div>
                    <h4 className="gv-visual-card__title">{svc.title}</h4>
                    <p className="gv-visual-card__desc">{svc.description}</p>
                    <div className="gv-visual-card__chips">
                      <span className="gv-badge gv-badge--neutral">
                        {svc.deliverables?.length || 0} deliverables
                      </span>
                      {svc.showInHomeSlider && (
                        <span className="gv-badge gv-badge--info">Home Slider</span>
                      )}
                      {svc.showInPopup && (
                        <span className="gv-badge gv-badge--info">Quick Snap</span>
                      )}
                    </div>
                  </div>
                  <div className="gv-visual-card__foot">
                    <button
                      type="button"
                      className="gv-btn gv-btn--primary gv-btn--sm"
                      onClick={() => setSvcModal({ open: true, item: { ...svc } })}
                    >
                      <Pencil size={13} /> Edit Service
                    </button>
                    <button
                      type="button"
                      className="gv-btn gv-btn--danger gv-btn--sm"
                      onClick={() => deleteService(svc)}
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {tab === 'categories' && (
        <>
          <div className="gv-toolbar">
            <h3>Service Categories</h3>
            <button
              type="button"
              className="gv-btn gv-btn--primary"
              onClick={() =>
                setCatModal({
                  open: true,
                  item: {
                    name: '',
                    slug: '',
                    sortOrder: categories.length + 1,
                    isActive: true,
                  },
                })
              }
            >
              <Plus size={15} /> Add Category
            </button>
          </div>
          <div className="gv-cms-grid gv-cms-grid--compact">
            {categories.map((cat) => (
              <article className="gv-feature-card" key={cat.id}>
                <div className="gv-feature-card__head">
                  <span className="gv-feature-card__num">{cat.sort_order}</span>
                  <StatusBadge status={cat.is_active ? 'active' : 'inactive'} />
                </div>
                <h4 className="gv-visual-card__title">{cat.name}</h4>
                <div className="gv-muted" style={{ fontSize: '0.82rem' }}>
                  /{cat.slug} · <strong>{cat.service_count}</strong> services
                </div>
                <div className="gv-feature-card__foot">
                  <button
                    type="button"
                    className="gv-btn gv-btn--primary gv-btn--sm"
                    onClick={() =>
                      setCatModal({
                        open: true,
                        item: {
                          id: cat.id,
                          name: cat.name,
                          slug: cat.slug,
                          sortOrder: cat.sort_order,
                          isActive: cat.is_active === 1,
                        },
                      })
                    }
                  >
                    <Pencil size={13} /> Edit
                  </button>
                  <button
                    type="button"
                    className="gv-icon-btn gv-icon-btn--danger"
                    onClick={() => deleteCategory(cat)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {tab === 'overview' && overview && (
        <div className="gv-cms-grid">
          <article className="gv-banner-card">
            <div className="gv-banner-card__hero">
              {overview.bgImage && (
                <img
                  src={resolveMediaUrl(overview.bgImage)}
                  alt={overview.title}
                  className="gv-banner-card__bg"
                />
              )}
              <div className="gv-banner-card__scrim">
                <span className="gv-banner-card__pill" style={{ alignSelf: 'flex-start' }}>
                  {overview.eyebrow}
                </span>
                <h4 className="gv-banner-card__title">{overview.title}</h4>
              </div>
            </div>
            <div className="gv-banner-card__body">
              <p className="gv-visual-card__desc">{overview.description}</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {(overview.highlights || []).map((h, i) => (
                  <div key={i} style={{ fontSize: '0.82rem', display: 'flex', gap: 6, alignItems: 'center' }}>
                    <Check size={13} color="var(--gv-teal)" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="gv-banner-card__foot">
              <span className="gv-muted" style={{ fontSize: '0.78rem' }}>Services Umbrella Banner</span>
              <button
                type="button"
                className="gv-btn gv-btn--primary gv-btn--sm"
                onClick={() => setOverviewModal({ open: true, draft: { ...overview } })}
              >
                <Pencil size={13} /> Edit Banner
              </button>
            </div>
          </article>
        </div>
      )}

      {/* Overview Edit Modal */}
      <Modal
        open={overviewModal.open}
        title="Edit Services Overview Banner"
        size="lg"
        onClose={() => setOverviewModal({ open: false, draft: null })}
      >
        {overviewModal.draft && (
          <form onSubmit={saveOverview} className="gv-form-grid">
            <div className="gv-field">
              <label>Eyebrow</label>
              <input
                className="gv-input"
                value={overviewModal.draft.eyebrow || ''}
                onChange={(e) =>
                  setOverviewModal((m) => ({
                    ...m,
                    draft: { ...m.draft, eyebrow: e.target.value },
                  }))
                }
              />
            </div>
            <div className="gv-field">
              <label>Title</label>
              <input
                className="gv-input"
                value={overviewModal.draft.title || ''}
                onChange={(e) =>
                  setOverviewModal((m) => ({
                    ...m,
                    draft: { ...m.draft, title: e.target.value },
                  }))
                }
              />
            </div>
            <div className="gv-field gv-field--full">
              <label>Description</label>
              <textarea
                className="gv-textarea"
                value={overviewModal.draft.description || ''}
                onChange={(e) =>
                  setOverviewModal((m) => ({
                    ...m,
                    draft: { ...m.draft, description: e.target.value },
                  }))
                }
              />
            </div>
            <StringListEditor
              label="Overview Highlights"
              items={overviewModal.draft.highlights || []}
              onChange={(arr) =>
                setOverviewModal((m) => ({
                  ...m,
                  draft: { ...m.draft, highlights: arr },
                }))
              }
              addLabel="Add Highlight"
            />
            <MediaField
              label="Services Grid Background Image"
              value={overviewModal.draft.bgImage || ''}
              onChange={(val) =>
                setOverviewModal((m) => ({
                  ...m,
                  draft: { ...m.draft, bgImage: val },
                }))
              }
              folder="home"
              fullWidth
            />
            <div className="gv-modal__actions">
              <button
                type="button"
                className="gv-btn gv-btn--secondary"
                onClick={() => setOverviewModal({ open: false, draft: null })}
              >
                Cancel
              </button>
              <button type="submit" className="gv-btn gv-btn--primary" disabled={saving}>
                <Save size={14} /> {saving ? 'Saving...' : 'Save Overview'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Service Create / Edit Modal */}
      <Modal
        open={svcModal.open}
        title={svcModal.item?.dbId ? `Edit Service: ${svcModal.item.title}` : 'Add Service'}
        size="lg"
        onClose={() => setSvcModal({ open: false, item: null })}
      >
        {svcModal.item && (
          <form onSubmit={saveService} className="gv-form-grid">
            <div className="gv-field">
              <label>Service Title*</label>
              <input
                className="gv-input"
                value={svcModal.item.title}
                onChange={(e) =>
                  setSvcModal((m) => ({ ...m, item: { ...m.item, title: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field">
              <label>URL Slug (auto if blank)</label>
              <input
                className="gv-input"
                value={svcModal.item.slug}
                onChange={(e) =>
                  setSvcModal((m) => ({ ...m, item: { ...m.item, slug: e.target.value } }))
                }
              />
            </div>
            <div className="gv-field">
              <label>Category*</label>
              <select
                className="gv-select"
                value={svcModal.item.categoryId}
                onChange={(e) =>
                  setSvcModal((m) => ({
                    ...m,
                    item: { ...m.item, categoryId: Number(e.target.value) },
                  }))
                }
                required
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="gv-field">
              <label>Display Number & Sort Order</label>
              <div className="gv-actions-row">
                <input
                  className="gv-input"
                  placeholder="01"
                  value={svcModal.item.number}
                  onChange={(e) =>
                    setSvcModal((m) => ({ ...m, item: { ...m.item, number: e.target.value } }))
                  }
                />
                <input
                  type="number"
                  className="gv-input"
                  value={svcModal.item.sortOrder}
                  onChange={(e) =>
                    setSvcModal((m) => ({
                      ...m,
                      item: { ...m.item, sortOrder: Number(e.target.value) },
                    }))
                  }
                />
              </div>
            </div>
            <div className="gv-field gv-field--full">
              <label>Tagline</label>
              <input
                className="gv-input"
                value={svcModal.item.tagline || ''}
                onChange={(e) =>
                  setSvcModal((m) => ({ ...m, item: { ...m.item, tagline: e.target.value } }))
                }
              />
            </div>
            <div className="gv-field gv-field--full">
              <label>Card Short Description*</label>
              <textarea
                className="gv-textarea"
                rows={2}
                value={svcModal.item.description}
                onChange={(e) =>
                  setSvcModal((m) => ({ ...m, item: { ...m.item, description: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field gv-field--full">
              <label>Detailed Overview*</label>
              <textarea
                className="gv-textarea"
                rows={3}
                value={svcModal.item.overview}
                onChange={(e) =>
                  setSvcModal((m) => ({ ...m, item: { ...m.item, overview: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field">
              <label>Popup Summary</label>
              <input
                className="gv-input"
                value={svcModal.item.popupSummary || ''}
                onChange={(e) =>
                  setSvcModal((m) => ({ ...m, item: { ...m.item, popupSummary: e.target.value } }))
                }
              />
            </div>
            <div className="gv-field">
              <label>Turnaround / Reporting</label>
              <div className="gv-actions-row">
                <input
                  className="gv-input"
                  placeholder="Turnaround"
                  value={svcModal.item.turnaround || ''}
                  onChange={(e) =>
                    setSvcModal((m) => ({ ...m, item: { ...m.item, turnaround: e.target.value } }))
                  }
                />
                <input
                  className="gv-input"
                  placeholder="Reporting"
                  value={svcModal.item.reporting || ''}
                  onChange={(e) =>
                    setSvcModal((m) => ({ ...m, item: { ...m.item, reporting: e.target.value } }))
                  }
                />
              </div>
            </div>

            <MediaField
              label="Service Image"
              value={svcModal.item.image || ''}
              onChange={(val) =>
                setSvcModal((m) => ({ ...m, item: { ...m.item, image: val } }))
              }
              folder="services"
              fullWidth
            />

            <StringListEditor
              label="Key Deliverables"
              items={svcModal.item.deliverables || []}
              onChange={(arr) =>
                setSvcModal((m) => ({ ...m, item: { ...m.item, deliverables: arr } }))
              }
              addLabel="Add Deliverable"
            />

            <StringListEditor
              label="Ideal For (Audiences)"
              items={svcModal.item.idealFor || []}
              onChange={(arr) =>
                setSvcModal((m) => ({ ...m, item: { ...m.item, idealFor: arr } }))
              }
              addLabel="Add Audience"
            />

            <div className="gv-field gv-field--full">
              <label>How We Execute (Process Steps)</label>
              <div className="gv-list-editor">
                {(svcModal.item.processSteps || []).map((st, idx) => (
                  <div className="gv-subcard gv-form-grid" key={idx}>
                    <div className="gv-field">
                      <label>Step #</label>
                      <input
                        className="gv-input"
                        value={st.step || ''}
                        onChange={(e) => updateStep(idx, 'step', e.target.value)}
                      />
                    </div>
                    <div className="gv-field">
                      <label>Step Title</label>
                      <input
                        className="gv-input"
                        value={st.title || ''}
                        onChange={(e) => updateStep(idx, 'title', e.target.value)}
                      />
                    </div>
                    <div className="gv-field gv-field--full">
                      <label>Step Description</label>
                      <div className="gv-list-editor__row">
                        <input
                          className="gv-input"
                          value={st.text || ''}
                          onChange={(e) => updateStep(idx, 'text', e.target.value)}
                        />
                        <button
                          type="button"
                          className="gv-icon-btn gv-icon-btn--danger"
                          onClick={() =>
                            setSvcModal((m) => ({
                              ...m,
                              item: {
                                ...m.item,
                                processSteps: m.item.processSteps.filter((_, i) => i !== idx),
                              },
                            }))
                          }
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                <div>
                  <button
                    type="button"
                    className="gv-btn gv-btn--secondary gv-btn--sm"
                    onClick={() =>
                      setSvcModal((m) => ({
                        ...m,
                        item: {
                          ...m.item,
                          processSteps: [
                            ...(m.item.processSteps || []),
                            {
                              step: String((m.item.processSteps?.length || 0) + 1).padStart(2, '0'),
                              title: '',
                              text: '',
                            },
                          ],
                        },
                      }))
                    }
                  >
                    <Plus size={14} /> Add Process Step
                  </button>
                </div>
              </div>
            </div>

            <div className="gv-field">
              <label>SEO Meta Title</label>
              <input
                className="gv-input"
                value={svcModal.item.metaTitle || ''}
                onChange={(e) =>
                  setSvcModal((m) => ({ ...m, item: { ...m.item, metaTitle: e.target.value } }))
                }
              />
            </div>
            <div className="gv-field">
              <label>SEO Meta Description</label>
              <input
                className="gv-input"
                value={svcModal.item.metaDescription || ''}
                onChange={(e) =>
                  setSvcModal((m) => ({
                    ...m,
                    item: { ...m.item, metaDescription: e.target.value },
                  }))
                }
              />
            </div>

            <div className="gv-field gv-field--full gv-actions-row">
              <label className="gv-checkbox-row">
                <input
                  type="checkbox"
                  checked={Boolean(svcModal.item.showInHomeSlider)}
                  onChange={(e) =>
                    setSvcModal((m) => ({
                      ...m,
                      item: { ...m.item, showInHomeSlider: e.target.checked },
                    }))
                  }
                />
                Show in Home Slider
              </label>
              <label className="gv-checkbox-row">
                <input
                  type="checkbox"
                  checked={Boolean(svcModal.item.showInPopup)}
                  onChange={(e) =>
                    setSvcModal((m) => ({
                      ...m,
                      item: { ...m.item, showInPopup: e.target.checked },
                    }))
                  }
                />
                Show in Quick Snap Popup
              </label>
              <label className="gv-checkbox-row">
                <input
                  type="checkbox"
                  checked={Boolean(svcModal.item.isActive)}
                  onChange={(e) =>
                    setSvcModal((m) => ({
                      ...m,
                      item: { ...m.item, isActive: e.target.checked },
                    }))
                  }
                />
                Active
              </label>
            </div>

            <div className="gv-modal__actions">
              <button
                type="button"
                className="gv-btn gv-btn--secondary"
                onClick={() => setSvcModal({ open: false, item: null })}
              >
                Cancel
              </button>
              <button type="submit" className="gv-btn gv-btn--primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Service'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Category Modal */}
      <Modal
        open={catModal.open}
        title={catModal.item?.id ? 'Edit Service Category' : 'Add Service Category'}
        size="sm"
        onClose={() => setCatModal({ open: false, item: null })}
      >
        {catModal.item && (
          <form onSubmit={saveCategory} className="gv-form-grid">
            <div className="gv-field gv-field--full">
              <label>Category Name*</label>
              <input
                className="gv-input"
                value={catModal.item.name}
                onChange={(e) =>
                  setCatModal((m) => ({ ...m, item: { ...m.item, name: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field gv-field--full">
              <label>Slug (optional)</label>
              <input
                className="gv-input"
                value={catModal.item.slug}
                onChange={(e) =>
                  setCatModal((m) => ({ ...m, item: { ...m.item, slug: e.target.value } }))
                }
              />
            </div>
            <div className="gv-field">
              <label>Sort Order</label>
              <input
                type="number"
                className="gv-input"
                value={catModal.item.sortOrder}
                onChange={(e) =>
                  setCatModal((m) => ({
                    ...m,
                    item: { ...m.item, sortOrder: Number(e.target.value) },
                  }))
                }
              />
            </div>
            <div className="gv-field" style={{ justifyContent: 'flex-end' }}>
              <label className="gv-checkbox-row">
                <input
                  type="checkbox"
                  checked={Boolean(catModal.item.isActive)}
                  onChange={(e) =>
                    setCatModal((m) => ({ ...m, item: { ...m.item, isActive: e.target.checked } }))
                  }
                />
                Active
              </label>
            </div>
            <div className="gv-modal__actions">
              <button
                type="button"
                className="gv-btn gv-btn--secondary"
                onClick={() => setCatModal({ open: false, item: null })}
              >
                Cancel
              </button>
              <button type="submit" className="gv-btn gv-btn--primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Category'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
