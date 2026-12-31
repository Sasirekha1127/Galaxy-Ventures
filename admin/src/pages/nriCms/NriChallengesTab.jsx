import { Plus, Save, Trash2 } from 'lucide-react';
import { MediaField } from '../../components/MediaPickerModal';

export default function NriChallengesTab({ sections, setSections, onSave, saving }) {
  const cards = sections.introCards || [];

  const updateCard = (idx, patch) => {
    const next = [...cards];
    next[idx] = { ...next[idx], ...patch };
    setSections({ ...sections, introCards: next });
  };

  const addCard = () => {
    setSections({
      ...sections,
      introCards: [
        ...cards,
        {
          key: `card-${Date.now()}`,
          icon: 'shield',
          image: '',
          title: '',
          description: '',
          servicePreset: 'Complete Property Management',
        },
      ],
    });
  };

  const removeCard = (idx) => {
    setSections({
      ...sections,
      introCards: cards.filter((_, i) => i !== idx),
    });
  };

  return (
    <form onSubmit={onSave} className="gv-form-grid">
      <div className="gv-subcard gv-field--full gv-form-grid">
        <h4 className="gv-field--full" style={{ margin: '0 0 4px' }}>
          Section 2: NRI Property Challenges &amp; Solutions
        </h4>
        <div className="gv-field">
          <label>Eyebrow Label</label>
          <input
            className="gv-input"
            value={sections.introEyebrow || ''}
            onChange={(e) => setSections({ ...sections, introEyebrow: e.target.value })}
          />
        </div>
        <div className="gv-field">
          <label>Main Heading</label>
          <input
            className="gv-input"
            value={sections.introHeading || ''}
            onChange={(e) => setSections({ ...sections, introHeading: e.target.value })}
            required
          />
        </div>
        <div className="gv-field gv-field--full">
          <label>Description</label>
          <textarea
            className="gv-textarea"
            rows={4}
            value={sections.introDescription || ''}
            onChange={(e) => setSections({ ...sections, introDescription: e.target.value })}
          />
        </div>
        <MediaField
          label="Section Background Image"
          value={sections.introImage || ''}
          onChange={(val) => setSections({ ...sections, introImage: val })}
          folder="nri"
          fullWidth
        />

        <div className="gv-field gv-field--full">
          <div className="gv-toolbar" style={{ marginBottom: 10 }}>
            <label style={{ margin: 0 }}>Solution Cards ({cards.length})</label>
            <button
              type="button"
              className="gv-btn gv-btn--secondary gv-btn--sm"
              onClick={addCard}
            >
              <Plus size={14} /> Add Card
            </button>
          </div>
          <div className="gv-list-editor" style={{ gap: 12 }}>
            {cards.map((card, idx) => (
              <div
                key={card.key || idx}
                className="gv-subcard gv-form-grid"
                style={{ margin: 0, padding: 14, background: '#f8fafc' }}
              >
                <div className="gv-field">
                  <label>Card {idx + 1} Title</label>
                  <input
                    className="gv-input"
                    placeholder="e.g., WHEN YOU CANNOT VISIT"
                    value={card.title || ''}
                    onChange={(e) => updateCard(idx, { title: e.target.value })}
                  />
                </div>
                <div className="gv-field">
                  <label>Icon Style &amp; Preset Service</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <select
                      className="gv-select"
                      value={card.icon || 'camera'}
                      onChange={(e) => updateCard(idx, { icon: e.target.value })}
                    >
                      <option value="camera">Camera / Inspection</option>
                      <option value="shield">Shield / Land Care</option>
                      <option value="handshake">Sell / Buyer Support</option>
                    </select>
                    <input
                      className="gv-input"
                      placeholder="Service preset"
                      value={card.servicePreset || ''}
                      onChange={(e) => updateCard(idx, { servicePreset: e.target.value })}
                    />
                    <button
                      type="button"
                      className="gv-icon-btn gv-icon-btn--danger"
                      onClick={() => removeCard(idx)}
                      aria-label="Remove card"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="gv-field gv-field--full">
                  <label>Card Description</label>
                  <textarea
                    className="gv-textarea"
                    rows={2}
                    value={card.description || ''}
                    onChange={(e) => updateCard(idx, { description: e.target.value })}
                  />
                </div>
                <MediaField
                  label={`Card ${idx + 1} Image`}
                  value={card.image || ''}
                  onChange={(val) => updateCard(idx, { image: val })}
                  folder="about"
                  fullWidth
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="gv-modal__actions gv-field--full">
        <button type="submit" className="gv-btn gv-btn--primary" disabled={saving}>
          <Save size={15} /> {saving ? 'Saving...' : 'Save Challenges Section'}
        </button>
      </div>
    </form>
  );
}
