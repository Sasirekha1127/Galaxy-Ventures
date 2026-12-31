const FALLBACK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#142d4e"/><stop offset="100%" stop-color="#168c8c"/></linearGradient></defs><rect width="800" height="520" fill="url(#g)"/><circle cx="400" cy="235" r="56" fill="rgba(255,255,255,0.12)"/><path d="M362 252l26-30 22 24 14-16 24 22z" fill="rgba(255,255,255,0.55)"/><text x="400" y="330" text-anchor="middle" fill="#ffffff" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="22" font-weight="600" letter-spacing="1.5">GALAXY VENTURES</text></svg>`;

export const FALLBACK_IMAGE_SRC = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(FALLBACK_SVG)}`;

export function handleImageError(event) {
  const img = event?.currentTarget;
  if (!img || img.dataset.fallbackApplied === '1') return;
  img.dataset.fallbackApplied = '1';
  img.src = FALLBACK_IMAGE_SRC;
}
