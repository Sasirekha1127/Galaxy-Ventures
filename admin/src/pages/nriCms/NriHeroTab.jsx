import { Save } from 'lucide-react';
import { MediaField } from '../../components/MediaPickerModal';

export default function NriHeroTab({ sections, setSections, onSave, saving }) {
  return (
    <form onSubmit={onSave} className="gv-form-grid">
      <div className="gv-subcard gv-field--full gv-form-grid">
        <h4 className="gv-field--full" style={{ margin: '0 0 4px' }}>
          Section 1: Hero Banner
        </h4>
        <div className="gv-field gv-field--full">
          <label>Hero Headline</label>
          <input
            className="gv-input"
            value={sections.heroHeading || ''}
            onChange={(e) => setSections({ ...sections, heroHeading: e.target.value })}
            required
          />
        </div>
        <div className="gv-field gv-field--full">
          <label>Hero Description</label>
          <textarea
            className="gv-textarea"
            rows={3}
            value={sections.heroDescription || ''}
            onChange={(e) => setSections({ ...sections, heroDescription: e.target.value })}
          />
        </div>
        <div className="gv-field">
          <label>Primary CTA Label</label>
          <input
            className="gv-input"
            value={sections.heroPrimaryCta || ''}
            onChange={(e) => setSections({ ...sections, heroPrimaryCta: e.target.value })}
          />
        </div>
        <div className="gv-field">
          <label>Secondary CTA Label</label>
          <input
            className="gv-input"
            value={sections.heroSecondaryCta || ''}
            onChange={(e) => setSections({ ...sections, heroSecondaryCta: e.target.value })}
          />
        </div>
        <MediaField
          label="Hero Banner Image"
          value={sections.heroImage || ''}
          onChange={(val) => setSections({ ...sections, heroImage: val })}
          folder="hero"
          fullWidth
        />
      </div>

      <div className="gv-modal__actions gv-field--full">
        <button type="submit" className="gv-btn gv-btn--primary" disabled={saving}>
          <Save size={15} /> {saving ? 'Saving...' : 'Save Hero Banner'}
        </button>
      </div>
    </form>
  );
}
