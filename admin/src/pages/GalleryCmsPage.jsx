import { useCallback, useEffect, useState } from 'react';
import { Edit2, Image as ImageIcon, Plus, Search, Sparkles, Trash2 } from 'lucide-react';
import { galleryApi, resolveMediaUrl } from '../services/api';
import { useToast } from '../context/ToastContext';
import { MediaField } from '../components/MediaPickerModal';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

const CATEGORY_SUGGESTIONS = [
  'Managed Properties',
  'Vacant Land Care',
  'Legal & Documentation',
  'NRI Asset Care',
  'Advisory',
];

const EMPTY_FORM = {
  title: '',
  caption: '',
  category: 'Managed Properties',
  imagePath: '',
  aspectRatio: 'landscape',
  showInHero: false,
  heroSlot: '',
  sortOrder: 0,
  isActive: true,
};

export default function GalleryCmsPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadGallery = useCallback(async () => {
    setLoading(true);
    try {
      const res = await galleryApi.list({ category, status, search, page, limit: 30 });
      setItems(res.data || []);
      setMeta(res.meta || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [category, status, search, page, toast]);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      sortOrder: (meta.total || items.length) + 1,
    });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      title: item.title || '',
      caption: item.caption || '',
      category: item.category || 'Managed Properties',
      imagePath: item.imagePath || '',
      aspectRatio: item.aspectRatio || 'landscape',
      showInHero: Boolean(item.showInHero),
      heroSlot: item.heroSlot || '',
      sortOrder: item.sortOrder ?? 0,
      isActive: Boolean(item.isActive),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('Title is required');
      return;
    }
    if (!form.imagePath.trim()) {
      toast.error('Please select or upload an image');
      return;
    }

    setSaving(true);
    const payload = {
      title: form.title.trim(),
      caption: form.caption.trim(),
      category: form.category.trim() || 'Managed Properties',
      imagePath: form.imagePath.trim(),
      aspectRatio: form.aspectRatio,
      showInHero: form.showInHero,
      heroSlot: form.showInHero && form.heroSlot ? Number(form.heroSlot) : null,
      sortOrder: Number(form.sortOrder || 0),
      isActive: form.isActive,
    };

    try {
      if (editing) {
        await galleryApi.update(editing.id, payload);
        toast.success('Gallery item updated');
      } else {
        await galleryApi.create(payload);
        toast.success('Gallery item created');
      }
      setModalOpen(false);
      loadGallery();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.title}" from the Gallery?`)) return;
    try {
      await galleryApi.remove(item.id);
      toast.success('Gallery item deleted');
      loadGallery();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="gv-card">
      <div className="gv-card-header">
        <div>
          <h3>Gallery &amp; Hero Collage Management</h3>
          <p className="gv-muted" style={{ margin: '4px 0 0', fontSize: '0.84rem' }}>
            Manage all images displayed on <code>/gallery</code>, assign Hero Collage slots (1–12),
            and control masonry proportions. Images uploaded into the <code>gallery</code> folder in
            Media Library also appear automatically.
          </p>
        </div>
        <button type="button" className="gv-btn gv-btn--primary" onClick={openCreate}>
          <Plus size={16} /> Add Gallery Image
        </button>
      </div>

      <div className="gv-toolbar">
        <div className="gv-toolbar__filters" style={{ flexWrap: 'wrap' }}>
          <div className="gv-search-box">
            <Search size={15} />
            <input
              type="search"
              className="gv-input"
              placeholder="Search gallery title, caption..."
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
            />
          </div>

          <select
            className="gv-select"
            style={{ width: 200 }}
            value={category}
            onChange={(e) => {
              setPage(1);
              setCategory(e.target.value);
            }}
          >
            <option value="all">All Categories</option>
            {CATEGORY_SUGGESTIONS.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            className="gv-select"
            style={{ width: 150 }}
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="gv-muted">Loading gallery items...</p>
      ) : items.length === 0 ? (
        <p className="gv-muted">No gallery items found.</p>
      ) : (
        <div className="gv-table-wrap">
          <table className="gv-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Title &amp; Category</th>
                <th>Proportion</th>
                <th>Hero Collage</th>
                <th>Order</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <img
                      src={resolveMediaUrl(item.imagePath)}
                      alt={item.title}
                      style={{
                        width: 68,
                        height: 48,
                        objectFit: 'cover',
                        borderRadius: 8,
                        border: '1px solid #e2e8f0',
                      }}
                    />
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{item.title}</div>
                    <div className="gv-muted" style={{ fontSize: '0.78rem' }}>
                      {item.category}
                    </div>
                  </td>
                  <td style={{ textTransform: 'capitalize', fontSize: '0.86rem' }}>
                    <ImageIcon size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                    {item.aspectRatio}
                  </td>
                  <td>
                    {item.showInHero ? (
                      <span className="gv-badge gv-badge--info">
                        <Sparkles size={11} style={{ marginRight: 4 }} />
                        Hero {item.heroSlot ? `#${item.heroSlot}` : ''}
                      </span>
                    ) : (
                      <span className="gv-muted" style={{ fontSize: '0.8rem' }}>Grid only</span>
                    )}
                  </td>
                  <td>{item.sortOrder}</td>
                  <td>
                    <StatusBadge status={item.isActive ? 'active' : 'inactive'} />
                  </td>
                  <td>
                    <div className="gv-row-actions">
                      <button
                        type="button"
                        className="gv-btn gv-btn--secondary gv-btn--sm"
                        onClick={() => openEdit(item)}
                      >
                        <Edit2 size={13} /> Edit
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

      {modalOpen && (
        <Modal
          title={editing ? `Edit Gallery Item — ${editing.title}` : 'Add Gallery Image'}
          onClose={() => setModalOpen(false)}
          footer={
            <>
              <button
                type="button"
                className="gv-btn gv-btn--secondary"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                form="gallery-cms-form"
                className="gv-btn gv-btn--primary"
                disabled={saving}
              >
                {saving ? 'Saving...' : editing ? 'Update Item' : 'Create Item'}
              </button>
            </>
          }
        >
          <form id="gallery-cms-form" onSubmit={handleSubmit}>
            <div className="gv-form-grid">
              <MediaField
                label="Gallery Image*"
                value={form.imagePath}
                onChange={(val) => setForm((f) => ({ ...f, imagePath: val }))}
                folder="gallery"
                fullWidth
              />

              <div className="gv-field gv-field--full">
                <label className="gv-field__label">Title*</label>
                <input
                  type="text"
                  className="gv-input"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="e.g., Residential Villa Perimeter Inspection"
                  required
                />
              </div>

              <div className="gv-field">
                <label className="gv-field__label">Category</label>
                <input
                  type="text"
                  list="gallery-categories-list"
                  className="gv-input"
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                />
                <datalist id="gallery-categories-list">
                  {CATEGORY_SUGGESTIONS.map((cat) => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
              </div>

              <div className="gv-field">
                <label className="gv-field__label">Masonry Proportion</label>
                <select
                  className="gv-select"
                  value={form.aspectRatio}
                  onChange={(e) => setForm((f) => ({ ...f, aspectRatio: e.target.value }))}
                >
                  <option value="landscape">Landscape (Wide)</option>
                  <option value="portrait">Portrait (Tall)</option>
                  <option value="square">Square (1:1)</option>
                </select>
              </div>

              <div className="gv-field gv-field--full">
                <label className="gv-field__label">Caption / Description</label>
                <textarea
                  rows={2}
                  className="gv-textarea"
                  value={form.caption}
                  onChange={(e) => setForm((f) => ({ ...f, caption: e.target.value }))}
                  placeholder="Short description shown on hover and inside the lightbox..."
                />
              </div>

              <div className="gv-field">
                <label className="gv-field__label">Sort Order</label>
                <input
                  type="number"
                  className="gv-input"
                  value={form.sortOrder}
                  onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
                />
              </div>

              <div className="gv-field">
                <label className="gv-field__label">Hero Collage Slot (1–12 optional)</label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  className="gv-input"
                  disabled={!form.showInHero}
                  value={form.heroSlot}
                  onChange={(e) => setForm((f) => ({ ...f, heroSlot: e.target.value }))}
                  placeholder="Auto"
                />
              </div>

              <div className="gv-field">
                <label className="gv-checkbox">
                  <input
                    type="checkbox"
                    checked={form.showInHero}
                    onChange={(e) => setForm((f) => ({ ...f, showInHero: e.target.checked }))}
                  />
                  <span>Feature in Hero Collage</span>
                </label>
              </div>

              <div className="gv-field">
                <label className="gv-checkbox">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                  />
                  <span>Published (Visible on /gallery)</span>
                </label>
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
