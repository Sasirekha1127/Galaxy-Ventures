import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Modal({
  open,
  title,
  size = 'md',
  onClose,
  footer,
  children,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const sizeClass = size === 'lg' ? 'gv-modal--lg' : size === 'sm' ? 'gv-modal--sm' : '';

  return (
    <div className="gv-modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className={`gv-modal ${sizeClass}`.trim()} onClick={(e) => e.stopPropagation()}>
        <div className="gv-modal__head">
          <h3>{title}</h3>
          <button
            type="button"
            className="gv-icon-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={16} />
          </button>
        </div>
        <div className="gv-modal__body">{children}</div>
        {footer && <div className="gv-modal__foot">{footer}</div>}
      </div>
    </div>
  );
}
