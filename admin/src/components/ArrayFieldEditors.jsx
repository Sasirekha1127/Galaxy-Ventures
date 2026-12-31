import { Plus, Trash2 } from 'lucide-react';

export function StringListEditor({
  label,
  items = [],
  onChange,
  placeholder = 'Enter item...',
  addLabel = 'Add Item',
  multiline = false,
}) {
  const updateItem = (idx, value) => {
    const next = [...items];
    next[idx] = value;
    onChange(next);
  };

  const removeItem = (idx) => {
    onChange(items.filter((_, i) => i !== idx));
  };

  const addItem = () => {
    onChange([...items, '']);
  };

  return (
    <div className="gv-field gv-field--full">
      {label && <label>{label}</label>}
      <div className="gv-list-editor">
        {items.map((item, idx) => (
          <div className="gv-list-editor__row" key={idx}>
            {multiline ? (
              <textarea
                className="gv-textarea"
                rows={2}
                value={item}
                placeholder={placeholder}
                onChange={(e) => updateItem(idx, e.target.value)}
              />
            ) : (
              <input
                type="text"
                className="gv-input"
                value={item}
                placeholder={placeholder}
                onChange={(e) => updateItem(idx, e.target.value)}
              />
            )}
            <button
              type="button"
              className="gv-icon-btn gv-icon-btn--danger"
              onClick={() => removeItem(idx)}
              aria-label="Remove item"
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
        <div>
          <button type="button" className="gv-btn gv-btn--secondary gv-btn--sm" onClick={addItem}>
            <Plus size={14} /> {addLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
