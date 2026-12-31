import { Save } from 'lucide-react';

export default function NriWhyChooseTab({ sections, setSections, onSave, saving }) {
  return (
    <form onSubmit={onSave} className="gv-form-grid">
      <div className="gv-subcard gv-field--full gv-form-grid">
        <h4 className="gv-field--full" style={{ margin: '0 0 4px' }}>
          Section 4 &amp; Section 5: Why Choose Us &amp; How It Works
        </h4>
        <div className="gv-field">
          <label>Why Choose Us Eyebrow</label>
          <input
            className="gv-input"
            value={sections.whyEyebrow || ''}
            onChange={(e) => setSections({ ...sections, whyEyebrow: e.target.value })}
          />
        </div>
        <div className="gv-field">
          <label>Why Choose Us Heading</label>
          <input
            className="gv-input"
            value={sections.whyHeading || ''}
            onChange={(e) => setSections({ ...sections, whyHeading: e.target.value })}
          />
        </div>
        <div className="gv-field">
          <label>How It Works Eyebrow</label>
          <input
            className="gv-input"
            value={sections.howEyebrow || ''}
            onChange={(e) => setSections({ ...sections, howEyebrow: e.target.value })}
          />
        </div>
        <div className="gv-field">
          <label>How It Works Heading</label>
          <input
            className="gv-input"
            value={sections.howHeading || ''}
            onChange={(e) => setSections({ ...sections, howHeading: e.target.value })}
          />
        </div>

        <div className="gv-field gv-field--full">
          <label>Why Choose Highlights ({(sections.whyFeatures || []).length} items)</label>
          <div className="gv-list-editor">
            {(sections.whyFeatures || []).map((feat, idx) => (
              <div className="gv-list-editor__row" key={idx}>
                <input
                  className="gv-input"
                  placeholder="Title"
                  value={feat.title || ''}
                  onChange={(e) => {
                    const next = [...(sections.whyFeatures || [])];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setSections({ ...sections, whyFeatures: next });
                  }}
                />
                <input
                  className="gv-input"
                  placeholder="Description"
                  value={feat.description || ''}
                  onChange={(e) => {
                    const next = [...(sections.whyFeatures || [])];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setSections({ ...sections, whyFeatures: next });
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="gv-modal__actions gv-field--full">
        <button type="submit" className="gv-btn gv-btn--primary" disabled={saving}>
          <Save size={15} /> {saving ? 'Saving...' : 'Save Why Choose & Process'}
        </button>
      </div>
    </form>
  );
}
