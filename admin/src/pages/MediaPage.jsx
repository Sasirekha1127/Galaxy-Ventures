import { useCallback, useEffect, useState } from 'react';
import { Copy, Search, Trash2, Upload } from 'lucide-react';
import { mediaApi, resolveMediaUrl } from '../services/api';
import { useToast } from '../context/ToastContext';

const FOLDERS = ['all', 'gallery', 'nri', 'hero', 'home', 'about', 'services', 'blogs', 'settings', 'general'];

export default function MediaPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [folder, setFolder] = useState('all');
  const [uploadFolder, setUploadFolder] = useState('general');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const loadMedia = useCallback(async () => {
    setLoading(true);
    try {
      const res = await mediaApi.list({ folder, search, page, limit: 24 });
      setItems(res.data || []);
      setMeta(res.meta || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [folder, search, page, toast]);

  useEffect(() => {
    loadMedia();
  }, [loadMedia]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    try {
      const res = await mediaApi.upload(file, uploadFolder);
      toast.success(
        res.data?.deduplicated
          ? 'Duplicate SHA-256 detected — reused existing image'
          : 'Image uploaded successfully',
      );
      loadMedia();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.original_name}"?`)) return;
    try {
      await mediaApi.remove(item.id);
      toast.success('Image deleted');
      loadMedia();
    } catch (err) {
      if (err.errors?.length) {
        const refs = err.errors.map((r) => `${r.table} (${r.count})`).join(', ');
        toast.error(`${err.message}: ${refs}`);
      } else {
        toast.error(err.message);
      }
    }
  };

  const copyPath = (filePath) => {
    navigator.clipboard?.writeText(filePath);
    toast.info(`Copied ${filePath}`);
  };

  return (
    <div className="gv-card">
      <div className="gv-toolbar">
        <div className="gv-toolbar__filters">
          <div className="gv-search-box">
            <Search size={15} />
            <input
              type="search"
              className="gv-input"
              placeholder="Search uploaded images..."
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
            />
          </div>

          <select
            className="gv-select"
            style={{ width: 160 }}
            value={folder}
            onChange={(e) => {
              setPage(1);
              setFolder(e.target.value);
            }}
          >
            {FOLDERS.map((f) => (
              <option key={f} value={f}>
                {f === 'all' ? 'All Folders' : f}
              </option>
            ))}
          </select>
        </div>

        <div className="gv-actions-row">
          <select
            className="gv-select"
            style={{ width: 140 }}
            value={uploadFolder}
            onChange={(e) => setUploadFolder(e.target.value)}
          >
            {FOLDERS.filter((f) => f !== 'all').map((f) => (
              <option key={f} value={f}>
                Folder: {f}
              </option>
            ))}
          </select>
          <label className="gv-btn gv-btn--primary" style={{ cursor: 'pointer' }}>
            <Upload size={15} /> {uploading ? 'Uploading...' : 'Upload Image'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/svg+xml"
              hidden
              disabled={uploading}
              onChange={handleUpload}
            />
          </label>
        </div>
      </div>

      {loading ? (
        <p className="gv-muted">Loading media files...</p>
      ) : items.length === 0 ? (
        <p className="gv-muted">No images found.</p>
      ) : (
        <div className="gv-media-grid">
          {items.map((item) => (
            <div key={item.id} className="gv-media-card">
              <div className="gv-media-card__img-wrap">
                <img src={resolveMediaUrl(item.file_path)} alt={item.original_name} />
              </div>
              <div className="gv-media-card__body">
                <div className="gv-media-card__name" title={item.original_name}>
                  {item.original_name}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="gv-badge gv-badge--neutral">{item.folder}</span>
                  <span className="gv-muted" style={{ fontSize: '0.73rem' }}>
                    {Math.round((item.file_size || 0) / 1024)} KB
                  </span>
                </div>
                <div className="gv-actions-row" style={{ justifyContent: 'space-between', marginTop: 4 }}>
                  <button
                    type="button"
                    className="gv-btn gv-btn--secondary gv-btn--sm"
                    onClick={() => copyPath(item.file_path)}
                  >
                    <Copy size={13} /> Copy Path
                  </button>
                  <button
                    type="button"
                    className="gv-icon-btn gv-icon-btn--danger"
                    onClick={() => handleDelete(item)}
                    aria-label="Delete image"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="gv-pagination">
        <span>Total: {meta.total} files</span>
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
    </div>
  );
}
