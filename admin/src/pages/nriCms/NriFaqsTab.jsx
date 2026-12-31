import { useState } from 'react';
import { Pencil, Plus, Save, Trash2 } from 'lucide-react';
import { nriApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';

const EMPTY_FAQ = {
  question: '',
  answer: '',
  sortOrder: 1,
  isActive: true,
};

export default function NriFaqsTab({
  sections,
  setSections,
  faqs,
  onSaveSections,
  onReload,
  saving,
  setSaving,
}) {
  const toast = useToast();
  const [modal, setModal] = useState({ open: false, item: null });

  const handleSaveFaq = async (e) => {
    e.preventDefault();
    const item = modal.item;
    if (!item) return;
    setSaving(true);
    try {
      if (item.id) {
        await nriApi.updateFaq(item.id, item);
        toast.success('NRI FAQ updated');
      } else {
        await nriApi.createFaq(item);
        toast.success('NRI FAQ created');
      }
      setModal({ open: false, item: null });
      onReload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteFaq = async (item) => {
    if (!window.confirm(`Delete FAQ "${item.question}"?`)) return;
    try {
      await nriApi.deleteFaq(item.id);
      toast.success('NRI FAQ deleted');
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
            Section 7: FAQ Headings
          </h4>
          <div className="gv-field">
            <label>FAQ Eyebrow</label>
            <input
              className="gv-input"
              value={sections.faqEyebrow || ''}
              onChange={(e) => setSections({ ...sections, faqEyebrow: e.target.value })}
            />
          </div>
          <div className="gv-field">
            <label>FAQ Heading</label>
            <input
              className="gv-input"
              value={sections.faqHeading || ''}
              onChange={(e) => setSections({ ...sections, faqHeading: e.target.value })}
            />
          </div>
          <div className="gv-modal__actions gv-field--full" style={{ marginTop: 4 }}>
            <button type="submit" className="gv-btn gv-btn--primary gv-btn--sm" disabled={saving}>
              <Save size={14} /> {saving ? 'Saving...' : 'Save FAQ Heading'}
            </button>
          </div>
        </div>
      </form>

      <div className="gv-toolbar">
        <span className="gv-muted">{faqs.length} NRI FAQs configured</span>
        <button
          type="button"
          className="gv-btn gv-btn--primary gv-btn--sm"
          onClick={() =>
            setModal({
              open: true,
              item: { ...EMPTY_FAQ, sortOrder: faqs.length + 1 },
            })
          }
        >
          <Plus size={14} /> Add FAQ
        </button>
      </div>

      <div className="gv-table-wrap">
        <table className="gv-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Question</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {faqs.map((faq) => (
              <tr key={faq.id}>
                <td>#{faq.sortOrder}</td>
                <td>
                  <strong>{faq.question}</strong>
                  <div className="gv-muted" style={{ fontSize: '0.78rem', marginTop: 2 }}>
                    {faq.answer}
                  </div>
                </td>
                <td>
                  <StatusBadge status={faq.isActive ? 'active' : 'inactive'} />
                </td>
                <td>
                  <div className="gv-actions-row">
                    <button
                      type="button"
                      className="gv-icon-btn"
                      onClick={() => setModal({ open: true, item: { ...faq } })}
                      aria-label="Edit FAQ"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      className="gv-icon-btn gv-icon-btn--danger"
                      onClick={() => handleDeleteFaq(faq)}
                      aria-label="Delete FAQ"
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
        title={modal.item?.id ? 'Edit NRI FAQ' : 'Add NRI FAQ'}
        onClose={() => setModal({ open: false, item: null })}
      >
        {modal.item && (
          <form onSubmit={handleSaveFaq} className="gv-form-grid">
            <div className="gv-field gv-field--full">
              <label>Question</label>
              <input
                className="gv-input"
                value={modal.item.question || ''}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, question: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field gv-field--full">
              <label>Answer</label>
              <textarea
                className="gv-textarea"
                rows={4}
                value={modal.item.answer || ''}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, answer: e.target.value } }))
                }
                required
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
            <div className="gv-field">
              <label className="gv-checkbox" style={{ marginTop: 28 }}>
                <input
                  type="checkbox"
                  checked={Boolean(modal.item.isActive)}
                  onChange={(e) =>
                    setModal((m) => ({ ...m, item: { ...m.item, isActive: e.target.checked } }))
                  }
                />
                <span>Active</span>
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
                {saving ? 'Saving...' : 'Save FAQ'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
