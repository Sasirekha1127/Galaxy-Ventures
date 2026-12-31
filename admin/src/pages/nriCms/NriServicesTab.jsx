import { useState } from 'react';
import { Pencil, Plus, Save, Trash2 } from 'lucide-react';
import { nriApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import { MediaField } from '../../components/MediaPickerModal';
import { StringListEditor } from '../../components/ArrayFieldEditors';

const EMPTY_SERVICE = {
  slug: '',
  title: '',
  shortDescription: '',
  highlights: [''],
  image: '',
  ctaText: 'Enquire Now',
  enquiryCategory: '',
  sortOrder: 1,
  isActive: true,
};

export default function NriServicesTab({
  sections,
  setSections,
  services,
  onSaveSections,
  onReload,
  saving,
  setSaving,
}) {
  const toast = useToast();
  const [modal, setModal] = useState({ open: false, item: null });

  const handleSaveService = async (e) => {
    e.preventDefault();
    const item = modal.item;
    if (!item) return;
    setSaving(true);
    try {
      const payload = {
        ...item,
        highlights: (item.highlights || []).map((h) => String(h || '').trim()).filter(Boolean),
      };
      if (item.id) {
        await nriApi.updateService(item.id, payload);
        toast.success('NRI service updated');
      } else {
        await nriApi.createService(payload);
        toast.success('NRI service created');
      }
      setModal({ open: false, item: null });
      onReload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteService = async (item) => {
    if (!window.confirm(`Delete NRI service "${item.title}"?`)) return;
    try {
      await nriApi.deleteService(item.id);
      toast.success('NRI service deleted');
      onReload();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <form onSubmit={onSaveSections} className="gv-form-grid" style={{ marginBottom: 24 }}>
        <div className="gv-subcard gv-field--full gv-form-grid">
          <h4 className="gv-field--full" style={{ margin: '0 0 4px' }}>
            Section 3 Heading Copy
          </h4>
          <div className="gv-field">
            <label>Eyebrow Label</label>
            <input
              className="gv-input"
              value={sections.servicesEyebrow || ''}
              onChange={(e) => setSections({ ...sections, servicesEyebrow: e.target.value })}
            />
          </div>
          <div className="gv-field">
            <label>Section Heading</label>
            <input
              className="gv-input"
              value={sections.servicesHeading || ''}
              onChange={(e) => setSections({ ...sections, servicesHeading: e.target.value })}
            />
          </div>
          <div className="gv-field gv-field--full">
            <label>Section Subtitle</label>
            <textarea
              className="gv-textarea"
              rows={2}
              value={sections.servicesSubtitle || ''}
              onChange={(e) => setSections({ ...sections, servicesSubtitle: e.target.value })}
            />
          </div>
          <div className="gv-modal__actions gv-field--full" style={{ marginTop: 4 }}>
            <button type="submit" className="gv-btn gv-btn--primary gv-btn--sm" disabled={saving}>
              <Save size={14} /> {saving ? 'Saving...' : 'Save Heading Copy'}
            </button>
          </div>
        </div>
      </form>

      <div className="gv-toolbar">
        <span className="gv-muted">{services.length} NRI Service cards configured</span>
        <button
          type="button"
          className="gv-btn gv-btn--primary gv-btn--sm"
          onClick={() =>
            setModal({
              open: true,
              item: { ...EMPTY_SERVICE, sortOrder: services.length + 1 },
            })
          }
        >
          <Plus size={14} /> Add NRI Service
        </button>
      </div>

      <div className="gv-table-wrap">
        <table className="gv-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Title</th>
              <th>Enquiry Category</th>
              <th>Highlights</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {services.map((svc) => (
              <tr key={svc.id}>
                <td>#{svc.sortOrder}</td>
                <td>
                  <strong>{svc.title}</strong>
                  <div className="gv-muted" style={{ fontSize: '0.78rem' }}>
                    {svc.shortDescription}
                  </div>
                </td>
                <td>{svc.enquiryCategory}</td>
                <td>{(svc.highlights || []).length} bullets</td>
                <td>
                  <StatusBadge status={svc.isActive ? 'active' : 'inactive'} />
                </td>
                <td>
                  <div className="gv-actions-row">
                    <button
                      type="button"
                      className="gv-icon-btn"
                      onClick={() =>
                        setModal({
                          open: true,
                          item: {
                            ...svc,
                            highlights: svc.highlights?.length ? svc.highlights : [''],
                          },
                        })
                      }
                      aria-label="Edit service"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      className="gv-icon-btn gv-icon-btn--danger"
                      onClick={() => handleDeleteService(svc)}
                      aria-label="Delete service"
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

      <Modal
        open={modal.open}
        title={modal.item?.id ? 'Edit NRI Service Card' : 'Add NRI Service Card'}
        onClose={() => setModal({ open: false, item: null })}
      >
        {modal.item && (
          <form onSubmit={handleSaveService} className="gv-form-grid">
            <div className="gv-field">
              <label>Service Title</label>
              <input
                className="gv-input"
                value={modal.item.title || ''}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, title: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field">
              <label>Enquiry Dropdown Value</label>
              <input
                className="gv-input"
                value={modal.item.enquiryCategory || ''}
                onChange={(e) =>
                  setModal((m) => ({
                    ...m,
                    item: { ...m.item, enquiryCategory: e.target.value },
                  }))
                }
                placeholder="e.g., Vacant Land Maintenance"
              />
            </div>
            <div className="gv-field gv-field--full">
              <label>Short Description</label>
              <textarea
                className="gv-textarea"
                rows={3}
                value={modal.item.shortDescription || ''}
                onChange={(e) =>
                  setModal((m) => ({
                    ...m,
                    item: { ...m.item, shortDescription: e.target.value },
                  }))
                }
              />
            </div>
            <StringListEditor
              label="Service Highlights"
              items={modal.item.highlights || []}
              onChange={(next) =>
                setModal((m) => ({ ...m, item: { ...m.item, highlights: next } }))
              }
              addLabel="Add Highlight"
            />
            <MediaField
              label="Card Image"
              value={modal.item.image || ''}
              onChange={(val) =>
                setModal((m) => ({ ...m, item: { ...m.item, image: val } }))
              }
              folder="services"
              fullWidth
            />
            <div className="gv-field">
              <label>CTA Button Label</label>
              <input
                className="gv-input"
                value={modal.item.ctaText || ''}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, ctaText: e.target.value } }))
                }
              />
            </div>
            <div className="gv-field">
              <label>Sort Order</label>
              <input
                type="number"
                className="gv-input"
                min={1}
                value={modal.item.sortOrder || 1}
                onChange={(e) =>
                  setModal((m) => ({
                    ...m,
                    item: { ...m.item, sortOrder: Number(e.target.value) || 1 },
                  }))
                }
              />
            </div>
            <div className="gv-field gv-field--full">
              <label className="gv-checkbox">
                <input
                  type="checkbox"
                  checked={Boolean(modal.item.isActive)}
                  onChange={(e) =>
                    setModal((m) => ({
                      ...m,
                      item: { ...m.item, isActive: e.target.checked },
                    }))
                  }
                />
                <span>Active (Visible on /nri-services)</span>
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
                {saving ? 'Saving...' : 'Save Service'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
