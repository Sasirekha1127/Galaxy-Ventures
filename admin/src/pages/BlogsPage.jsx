import { useCallback, useEffect, useState } from 'react';
import { Calendar, Clock, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { blogsApi, resolveMediaUrl } from '../services/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { MediaField } from '../components/MediaPickerModal';
import { StringListEditor } from '../components/ArrayFieldEditors';

const emptyBlog = (categories) => ({
  categoryId: categories[0]?.id || '',
  slug: '',
  title: '',
  excerpt: '',
  quote: '',
  content: [''],
  keyTakeaways: [''],
  author: 'Galaxy Ventures Team',
  authorRole: 'Property Management Desk',
  date: '',
  readTime: '5 min read',
  image: '',
  sortOrder: 0,
  isActive: true,
  metaTitle: '',
  metaDescription: '',
});

export default function BlogsPage() {
  const toast = useToast();
  const [tab, setTab] = useState('blogs');
  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [blogModal, setBlogModal] = useState({ open: false, item: null });
  const [catModal, setCatModal] = useState({ open: false, item: null });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [bRes, cRes] = await Promise.all([
        blogsApi.list({ page, limit: 15, search, categoryId: catFilter }),
        blogsApi.listCategories(),
      ]);
      setBlogs(bRes.data || []);
      setMeta(bRes.meta || { page: 1, totalPages: 1, total: 0 });
      setCategories(cRes.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, search, catFilter, toast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const saveBlog = async (e) => {
    e.preventDefault();
    setSaving(true);
    const form = blogModal.item;
    const payload = {
      ...form,
      content: (form.content || []).map((p) => p.trim()).filter(Boolean),
      keyTakeaways: (form.keyTakeaways || []).map((t) => t.trim()).filter(Boolean),
    };
    try {
      if (form.id) {
        await blogsApi.update(form.id, payload);
        toast.success('Blog article updated');
      } else {
        await blogsApi.create(payload);
        toast.success('Blog article published');
      }
      setBlogModal({ open: false, item: null });
      loadAll();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteBlog = async (post) => {
    if (!window.confirm(`Delete article "${post.title}"?`)) return;
    try {
      await blogsApi.remove(post.id);
      toast.success('Blog article deleted');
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
        await blogsApi.updateCategory(form.id, form);
        toast.success('Blog category updated');
      } else {
        await blogsApi.createCategory(form);
        toast.success('Blog category created');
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
      await blogsApi.deleteCategory(cat.id);
      toast.success('Category deleted');
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="gv-card">
      <div className="gv-tabs">
        <button
          type="button"
          className={`gv-tab${tab === 'blogs' ? ' is-active' : ''}`}
          onClick={() => setTab('blogs')}
        >
          Blog Articles ({meta.total})
        </button>
        <button
          type="button"
          className={`gv-tab${tab === 'categories' ? ' is-active' : ''}`}
          onClick={() => setTab('categories')}
        >
          Blog Categories ({categories.length})
        </button>
      </div>

      {tab === 'blogs' ? (
        <>
          <div className="gv-toolbar">
            <div className="gv-toolbar__filters">
              <div className="gv-search-box">
                <Search size={15} />
                <input
                  type="search"
                  className="gv-input"
                  placeholder="Search articles..."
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
                value={catFilter}
                onChange={(e) => {
                  setPage(1);
                  setCatFilter(e.target.value);
                }}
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
              onClick={() => setBlogModal({ open: true, item: emptyBlog(categories) })}
            >
              <Plus size={15} /> Add Article
            </button>
          </div>

          {loading ? (
            <p className="gv-muted">Loading blog articles...</p>
          ) : (
            <div className="gv-cms-grid">
              {blogs.map((post) => (
                <article className="gv-visual-card" key={post.id}>
                  <div className="gv-visual-card__media">
                    {post.image && <img src={resolveMediaUrl(post.image)} alt={post.title} />}
                    <span className="gv-visual-card__badge-tl">{post.category}</span>
                    <div className="gv-visual-card__badge-tr">
                      <StatusBadge
                        status={post.isActive ? 'published' : 'draft'}
                        label={post.isActive ? 'Published' : 'Draft'}
                      />
                    </div>
                  </div>
                  <div className="gv-visual-card__body">
                    <div className="gv-actions-row gv-muted" style={{ fontSize: '0.76rem' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Calendar size={12} /> {post.date || 'Unscheduled'}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={12} /> {post.readTime}
                      </span>
                    </div>
                    <h4 className="gv-visual-card__title">{post.title}</h4>
                    <p className="gv-visual-card__desc">{post.excerpt}</p>
                  </div>
                  <div className="gv-visual-card__foot">
                    <button
                      type="button"
                      className="gv-btn gv-btn--primary gv-btn--sm"
                      onClick={() => setBlogModal({ open: true, item: { ...post } })}
                    >
                      <Pencil size={13} /> Edit Article
                    </button>
                    <button
                      type="button"
                      className="gv-btn gv-btn--danger gv-btn--sm"
                      onClick={() => deleteBlog(post)}
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="gv-pagination">
            <span>Total: {meta.total} articles</span>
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
        </>
      ) : (
        <>
          <div className="gv-toolbar">
            <h3>Blog Categories</h3>
            <button
              type="button"
              className="gv-btn gv-btn--primary"
              onClick={() =>
                setCatModal({
                  open: true,
                  item: { name: '', slug: '', sortOrder: categories.length + 1, isActive: true },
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
                  /{cat.slug} · <strong>{cat.post_count}</strong> articles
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

      {/* Blog Article Modal */}
      <Modal
        open={blogModal.open}
        title={blogModal.item?.id ? `Edit Article: ${blogModal.item.title}` : 'New Blog Article'}
        size="lg"
        onClose={() => setBlogModal({ open: false, item: null })}
      >
        {blogModal.item && (
          <form onSubmit={saveBlog} className="gv-form-grid">
            <div className="gv-field gv-field--full">
              <label>Article Title*</label>
              <input
                className="gv-input"
                value={blogModal.item.title}
                onChange={(e) =>
                  setBlogModal((m) => ({ ...m, item: { ...m.item, title: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field">
              <label>Category*</label>
              <select
                className="gv-select"
                value={blogModal.item.categoryId}
                onChange={(e) =>
                  setBlogModal((m) => ({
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
              <label>URL Slug (auto if blank)</label>
              <input
                className="gv-input"
                value={blogModal.item.slug}
                onChange={(e) =>
                  setBlogModal((m) => ({ ...m, item: { ...m.item, slug: e.target.value } }))
                }
              />
            </div>
            <div className="gv-field">
              <label>Author & Role</label>
              <div className="gv-actions-row">
                <input
                  className="gv-input"
                  value={blogModal.item.author || ''}
                  onChange={(e) =>
                    setBlogModal((m) => ({ ...m, item: { ...m.item, author: e.target.value } }))
                  }
                />
                <input
                  className="gv-input"
                  value={blogModal.item.authorRole || ''}
                  onChange={(e) =>
                    setBlogModal((m) => ({ ...m, item: { ...m.item, authorRole: e.target.value } }))
                  }
                />
              </div>
            </div>
            <div className="gv-field">
              <label>Publish Date & Read Time</label>
              <div className="gv-actions-row">
                <input
                  className="gv-input"
                  placeholder="Dec 24, 2026"
                  value={blogModal.item.date || ''}
                  onChange={(e) =>
                    setBlogModal((m) => ({ ...m, item: { ...m.item, date: e.target.value } }))
                  }
                />
                <input
                  className="gv-input"
                  placeholder="5 min read"
                  value={blogModal.item.readTime || ''}
                  onChange={(e) =>
                    setBlogModal((m) => ({ ...m, item: { ...m.item, readTime: e.target.value } }))
                  }
                />
              </div>
            </div>
            <div className="gv-field gv-field--full">
              <label>Excerpt*</label>
              <textarea
                className="gv-textarea"
                rows={2}
                value={blogModal.item.excerpt}
                onChange={(e) =>
                  setBlogModal((m) => ({ ...m, item: { ...m.item, excerpt: e.target.value } }))
                }
                required
              />
            </div>
            <MediaField
              label="Cover Image"
              value={blogModal.item.image || ''}
              onChange={(val) =>
                setBlogModal((m) => ({ ...m, item: { ...m.item, image: val } }))
              }
              folder="blogs"
              fullWidth
            />
            <StringListEditor
              label="Article Body Paragraphs*"
              items={blogModal.item.content || []}
              onChange={(arr) =>
                setBlogModal((m) => ({ ...m, item: { ...m.item, content: arr } }))
              }
              placeholder="Write article paragraph..."
              addLabel="Add Paragraph"
              multiline
            />
            <div className="gv-field gv-field--full">
              <label>Highlight Blockquote</label>
              <textarea
                className="gv-textarea"
                rows={2}
                value={blogModal.item.quote || ''}
                onChange={(e) =>
                  setBlogModal((m) => ({ ...m, item: { ...m.item, quote: e.target.value } }))
                }
              />
            </div>
            <StringListEditor
              label="Key Takeaways"
              items={blogModal.item.keyTakeaways || []}
              onChange={(arr) =>
                setBlogModal((m) => ({ ...m, item: { ...m.item, keyTakeaways: arr } }))
              }
              addLabel="Add Takeaway"
            />
            <div className="gv-field">
              <label>SEO Meta Title</label>
              <input
                className="gv-input"
                value={blogModal.item.metaTitle || ''}
                onChange={(e) =>
                  setBlogModal((m) => ({ ...m, item: { ...m.item, metaTitle: e.target.value } }))
                }
              />
            </div>
            <div className="gv-field">
              <label>SEO Meta Description</label>
              <input
                className="gv-input"
                value={blogModal.item.metaDescription || ''}
                onChange={(e) =>
                  setBlogModal((m) => ({
                    ...m,
                    item: { ...m.item, metaDescription: e.target.value },
                  }))
                }
              />
            </div>
            <div className="gv-field">
              <label>Sort Order</label>
              <input
                type="number"
                className="gv-input"
                value={blogModal.item.sortOrder}
                onChange={(e) =>
                  setBlogModal((m) => ({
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
                  checked={Boolean(blogModal.item.isActive)}
                  onChange={(e) =>
                    setBlogModal((m) => ({ ...m, item: { ...m.item, isActive: e.target.checked } }))
                  }
                />
                Published on Website
              </label>
            </div>
            <div className="gv-modal__actions">
              <button
                type="button"
                className="gv-btn gv-btn--secondary"
                onClick={() => setBlogModal({ open: false, item: null })}
              >
                Cancel
              </button>
              <button type="submit" className="gv-btn gv-btn--primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Article'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Blog Category Modal */}
      <Modal
        open={catModal.open}
        title={catModal.item?.id ? 'Edit Blog Category' : 'Add Blog Category'}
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
