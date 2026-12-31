import { Save } from 'lucide-react';
import { MediaField } from '../../components/MediaPickerModal';

export default function NriEnquiryCtaTab({ sections, setSections, onSave, saving }) {
  return (
    <form onSubmit={onSave} className="gv-form-grid">
      <div className="gv-subcard gv-field--full gv-form-grid">
        <h4 className="gv-field--full" style={{ margin: '0 0 4px' }}>
          Section 8 &amp; Section 9: NRI Enquiry Desk &amp; Final CTA
        </h4>
        <div className="gv-field">
          <label>Enquiry Eyebrow</label>
          <input
            className="gv-input"
            value={sections.enquiryEyebrow || ''}
            onChange={(e) => setSections({ ...sections, enquiryEyebrow: e.target.value })}
          />
        </div>
        <div className="gv-field">
          <label>Enquiry Section Heading</label>
          <input
            className="gv-input"
            value={sections.enquiryHeading || ''}
            onChange={(e) => setSections({ ...sections, enquiryHeading: e.target.value })}
          />
        </div>
        <div className="gv-field gv-field--full">
          <label>Enquiry Subtitle</label>
          <textarea
            className="gv-textarea"
            rows={2}
            value={sections.enquirySubtitle || ''}
            onChange={(e) => setSections({ ...sections, enquirySubtitle: e.target.value })}
          />
        </div>
        <div className="gv-field gv-field--full">
          <label>Final CTA Heading</label>
          <input
            className="gv-input"
            value={sections.finalCtaHeading || ''}
            onChange={(e) => setSections({ ...sections, finalCtaHeading: e.target.value })}
          />
        </div>
        <div className="gv-field">
          <label>Final CTA Description</label>
          <input
            className="gv-input"
            value={sections.finalCtaDescription || ''}
            onChange={(e) => setSections({ ...sections, finalCtaDescription: e.target.value })}
          />
        </div>
        <div className="gv-field">
          <label>Final CTA Button Text</label>
          <input
            className="gv-input"
            value={sections.finalCtaButton || ''}
            onChange={(e) => setSections({ ...sections, finalCtaButton: e.target.value })}
          />
        </div>
        <MediaField
          label="Final CTA Background Image"
          value={sections.finalCtaImage || ''}
          onChange={(val) => setSections({ ...sections, finalCtaImage: val })}
          folder="home"
          fullWidth
        />
      </div>

      <div className="gv-modal__actions gv-field--full">
        <button type="submit" className="gv-btn gv-btn--primary" disabled={saving}>
          <Save size={15} /> {saving ? 'Saving...' : 'Save Enquiry & Final CTA'}
        </button>
      </div>
    </form>
  );
}
