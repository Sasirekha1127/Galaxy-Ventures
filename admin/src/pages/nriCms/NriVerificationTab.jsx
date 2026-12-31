import { Save } from 'lucide-react';
import { StringListEditor } from '../../components/ArrayFieldEditors';

export default function NriVerificationTab({ sections, setSections, onSave, saving }) {
  const items = Array.isArray(sections.benefitsItems) ? sections.benefitsItems : [];

  const updateItem = (idx, patch) => {
    const next = [...items];
    next[idx] = { ...next[idx], ...patch };
    setSections({ ...sections, benefitsItems: next });
  };

  return (
    <form onSubmit={onSave} className="gv-form-grid">
      <div className="gv-subcard gv-field--full gv-form-grid">
        <h4 className="gv-field--full" style={{ margin: '0 0 4px' }}>
          NRI Care &amp; Exit Pathways Section
        </h4>
        <div className="gv-field">
          <label>Section Eyebrow</label>
          <input
            className="gv-input"
            value={sections.benefitsEyebrow || ''}
            onChange={(e) => setSections({ ...sections, benefitsEyebrow: e.target.value })}
          />
        </div>
        <div className="gv-field">
          <label>Section Heading</label>
          <input
            className="gv-input"
            value={sections.benefitsHeading || ''}
            onChange={(e) => setSections({ ...sections, benefitsHeading: e.target.value })}
          />
        </div>
        <div className="gv-field gv-field--full">
          <label>Section Description</label>
          <textarea
            className="gv-textarea"
            rows={3}
            value={sections.benefitsDescription || ''}
            onChange={(e) => setSections({ ...sections, benefitsDescription: e.target.value })}
          />
        </div>

        <div className="gv-field gv-field--full">
          <div className="gv-list-editor" style={{ gap: 14 }}>
            {items.map((item, idx) => (
              <div
                key={item.key || idx}
                className="gv-subcard gv-form-grid"
                style={{ margin: 0, padding: 14, background: '#f8fafc' }}
              >
                <div className="gv-field">
                  <label>Report {idx + 1} Title</label>
                  <input
                    className="gv-input"
                    value={item.title || ''}
                    onChange={(e) => updateItem(idx, { title: e.target.value })}
                  />
                </div>
                <div className="gv-field">
                  <label>Top Pill Badge</label>
                  <input
                    className="gv-input"
                    value={item.badge || ''}
                    onChange={(e) => updateItem(idx, { badge: e.target.value })}
                  />
                </div>
                <div className="gv-field gv-field--full">
                  <label>Summary</label>
                  <textarea
                    className="gv-textarea"
                    rows={2}
                    value={item.summary || ''}
                    onChange={(e) => updateItem(idx, { summary: e.target.value })}
                  />
                </div>
                <StringListEditor
                  label="Verification Checklist Points"
                  items={item.checks || []}
                  onChange={(nextChecks) => updateItem(idx, { checks: nextChecks })}
                  addLabel="Add Point"
                />
                <div className="gv-field">
                  <label>WhatsApp / Intake Note</label>
                  <input
                    className="gv-input"
                    value={item.intakeNote || ''}
                    onChange={(e) => updateItem(idx, { intakeNote: e.target.value })}
                  />
                </div>
                <div className="gv-field">
                  <label>Turnaround Note</label>
                  <input
                    className="gv-input"
                    value={item.turnaround || ''}
                    onChange={(e) => updateItem(idx, { turnaround: e.target.value })}
                  />
                </div>
                <div className="gv-field">
                  <label>CTA Button Label</label>
                  <input
                    className="gv-input"
                    value={item.ctaText || ''}
                    onChange={(e) => updateItem(idx, { ctaText: e.target.value })}
                  />
                </div>
                <div className="gv-field">
                  <label>Service Detail Path</label>
                  <input
                    className="gv-input"
                    value={item.detailPath || ''}
                    onChange={(e) => updateItem(idx, { detailPath: e.target.value })}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="gv-modal__actions gv-field--full">
        <button type="submit" className="gv-btn gv-btn--primary" disabled={saving}>
          <Save size={15} /> {saving ? 'Saving...' : 'Save Verification Section'}
        </button>
      </div>
    </form>
  );
}
