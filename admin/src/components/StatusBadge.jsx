const STATUS_STYLES = {
  active: 'gv-badge--success',
  published: 'gv-badge--success',
  resolved: 'gv-badge--success',
  completed: 'gv-badge--success',
  partnered: 'gv-badge--success',
  closed: 'gv-badge--success',
  quoted: 'gv-badge--info',
  in_progress: 'gv-badge--info',
  in_review: 'gv-badge--warning',
  contacted: 'gv-badge--warning',
  new: 'gv-badge--danger',
  cancelled: 'gv-badge--neutral',
  inactive: 'gv-badge--neutral',
  draft: 'gv-badge--neutral',
};

export default function StatusBadge({ status, label }) {
  const key = String(status || '').toLowerCase();
  const cls = STATUS_STYLES[key] || 'gv-badge--neutral';
  const text = label || String(status || '').replace(/_/g, ' ');
  return <span className={`gv-badge ${cls}`}>{text}</span>;
}
