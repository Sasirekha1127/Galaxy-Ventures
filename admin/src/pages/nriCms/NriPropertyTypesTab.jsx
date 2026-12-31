import { Save } from 'lucide-react';

export default function NriPropertyTypesTab({ sections, setSections, onSave, saving }) {
  return (
    <form onSubmit={onSave} className="gv-form-grid">
      <div className="gv-subcard gv-field--full gv-form-grid">
        <h4 className="gv-field--full" style={{ margin: '0 0 4px' }}>
          Section 6: Property Types We Manage ({(sections.propertyTypes || []).length} items)
        </h4>
        <div className="gv-field gv-field--full">
          <div className="gv-list-editor">
            {(sections.propertyTypes || []).map((pt, idx) => (
              <div className="gv-list-editor__row" key={idx}>
                <input
                  className="gv-input"
                  placeholder="Property type title"
                  value={pt.title || ''}
                  onChange={(e) => {
                    const next = [...(sections.propertyTypes || [])];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setSections({ ...sections, propertyTypes: next });
                  }}
                />
                <input
                  className="gv-input"
                  placeholder="Short note"
                  value={pt.description || ''}
                  onChange={(e) => {
                    const next = [...(sections.propertyTypes || [])];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setSections({ ...sections, propertyTypes: next });
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="gv-modal__actions gv-field--full">
        <button type="submit" className="gv-btn gv-btn--primary" disabled={saving}>
          <Save size={15} /> {saving ? 'Saving...' : 'Save Property Types'}
        </button>
      </div>
    </form>
  );
}
