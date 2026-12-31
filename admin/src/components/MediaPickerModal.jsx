import { useCallback, useEffect, useState } from 'react';
import { Image as ImageIcon, Search, Upload, X } from 'lucide-react';
import { mediaApi, resolveMediaUrl } from '../services/api';
import { useToast } from '../context/ToastContext';
import Modal from './Modal';

const FOLDERS = ['all', 'gallery', 'nri', 'hero', 'home', 'about', 'services', 'blogs', 'settings', 'general'];

export function MediaPickerModal({
  open,
  defaultFolder = 'general',
  onSelect,
  onClose,
}) {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [folder, setFolder] = useState('all');
  const [uploadFolder, setUploadFolder] = useState(
    defaultFolder === 'all' ? 'general' : defaultFolder,
  );
  const [search, setSearch] = useState('');

  const loadMedia = useCallback(async () => {
    setLoading(true);
    try {
      const res = await mediaApi.list({ folder, search, limit: 60 });
      setItems(res.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [folder, search, toast]);

  useEffect(() => {
    if (open) {
      loadMedia();
    }
  }, [open, loadMedia]);

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setUploading(true);
    try {
      const res = await mediaApi.upload(file, uploadFolder);
      toast.success(
        res.data?.deduplicated
          ? 'Duplicate image matched existing file in library'
          : 'Image uploaded',
      );
      await loadMedia();
      if (res.data?.file_path) {
        onSelect(res.data.file_path);
        onClose();
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Modal open={open} title="Select or Upload Image" size="lg" onClose={onClose}>
      <div className="gv-toolbar">
        <div className="gv-toolbar__filters">
          <div className="gv-search-box">
            <Search size={15} />
            <input
              type="search"
              className="gv-input"
              placeholder="Search image name or path..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="gv-select"
            style={{ width: 150 }}
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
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
            style={{ width: 130 }}
            value={uploadFolder}
            onChange={(e) => setUploadFolder(e.target.value)}
            aria-label="Upload folder"
          >
            {FOLDERS.filter((f) => f !== 'all').map((f) => (
              <option key={f} value={f}>
                Upload: {f}
              </option>
            ))}
          </select>
          <label className="gv-btn gv-btn--primary" style={{ cursor: 'pointer' }}>
            <Upload size={15} />
            {uploading ? 'Uploading...' : 'Upload New'}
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
        <p className="gv-muted">Loading media library...</p>
      ) : items.length === 0 ? (
        <p className="gv-muted">No images found in this folder.</p>
      ) : (
        <div className="gv-media-grid">
          {items.map((item) => (
            <div
              key={item.id}
              className="gv-media-card"
              onClick={() => {
                onSelect(item.file_path);
                onClose();
              }}
              style={{ cursor: 'pointer' }}
            >
              <div className="gv-media-card__img-wrap">
                <img src={resolveMediaUrl(item.file_path)} alt={item.original_name} />
              </div>
              <div className="gv-media-card__body">
                <span className="gv-media-card__name" title={item.original_name}>
                  {item.original_name}
                </span>
                <span className="gv-badge gv-badge--neutral">{item.folder}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}

export function MediaField({
  label,
  value,
  onChange,
  folder = 'general',
  fullWidth = false,
}) {
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <div className={`gv-field${fullWidth ? ' gv-field--full' : ''}`}>
      {label && <label>{label}</label>}
      <div className="gv-media-field">
        {value ? (
          <img
            src={resolveMediaUrl(value)}
            alt={label || 'Selected media'}
            className="gv-media-field__preview"
          />
        ) : (
          <div
            className="gv-media-field__preview"
            style={{ display: 'grid', placeItems: 'center', color: '#94A3B8' }}
          >
            <ImageIcon size={20} />
          </div>
        )}
        <div className="gv-media-field__meta">
          <div className="gv-media-field__path">{value || 'No image selected'}</div>
        </div>
        <div className="gv-actions-row">
          <button
            type="button"
            className="gv-btn gv-btn--secondary gv-btn--sm"
            onClick={() => setPickerOpen(true)}
          >
            Choose Image
          </button>
          {value && (
            <button
              type="button"
              className="gv-icon-btn gv-icon-btn--danger"
              onClick={() => onChange('')}
              aria-label="Clear image"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        defaultFolder={folder}
        onSelect={onChange}
        onClose={() => setPickerOpen(false)}
      />
    </div>
  );
}
