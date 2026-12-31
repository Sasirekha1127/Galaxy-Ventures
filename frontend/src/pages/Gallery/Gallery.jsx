import { useCallback, useEffect, useState } from 'react';
import { PageErrorState, PageSkeleton } from '../../components/common/PageState/PageState';
import ConsultationCta from '../../components/sections/ConsultationCta/ConsultationCta';
import { notifyContentReady } from '../../hooks/usePageAnimations';
import { publicApi } from '../../services/api';
import GalleryGridSection from './sections/GalleryGridSection/GalleryGridSection';
import GalleryHeroSection from './sections/GalleryHeroSection/GalleryHeroSection';
import GalleryLightbox from './sections/GalleryLightbox/GalleryLightbox';

export default function Gallery() {
  const [galleryData, setGalleryData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lightboxItems, setLightboxItems] = useState([]);
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  const loadGallery = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const res = await publicApi.getGallery();
      const payload = res.data || { heroItems: [], items: [], categories: [] };
      setGalleryData((prev) => {
        if (silent && prev && JSON.stringify(prev) === JSON.stringify(payload)) {
          return prev;
        }
        return payload;
      });
    } catch (err) {
      if (!silent) setError(err.message || 'Unable to load gallery');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  useEffect(() => {
    const refreshSilently = () => {
      if (document.visibilityState === 'visible') {
        loadGallery({ silent: true });
      }
    };
    window.addEventListener('focus', refreshSilently);
    document.addEventListener('visibilitychange', refreshSilently);
    return () => {
      window.removeEventListener('focus', refreshSilently);
      document.removeEventListener('visibilitychange', refreshSilently);
    };
  }, [loadGallery]);

  useEffect(() => {
    if (galleryData) {
      notifyContentReady();
    }
  }, [galleryData]);

  const openLightbox = useCallback((list, index) => {
    if (!Array.isArray(list) || list.length === 0) return;
    setLightboxItems(list);
    setLightboxIndex(Math.max(0, Math.min(index, list.length - 1)));
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxIndex(-1);
  }, []);

  if (loading) return <PageSkeleton />;
  if (error || !galleryData) return <PageErrorState message={error} onRetry={loadGallery} />;

  const heroItems = galleryData.heroItems || [];
  const items = galleryData.items || [];

  return (
    <>
      <GalleryHeroSection
        heroItems={heroItems}
        onSelectItem={(item) => {
          const idx = items.findIndex((entry) => entry.id === item.id);
          if (idx >= 0) {
            openLightbox(items, idx);
          } else {
            const hIdx = heroItems.findIndex((entry) => entry.id === item.id);
            openLightbox(heroItems, Math.max(0, hIdx));
          }
        }}
      />

      <GalleryGridSection
        items={items}
        onOpenItem={(visibleList, index) => openLightbox(visibleList, index)}
      />

      <ConsultationCta />

      <GalleryLightbox
        items={lightboxItems}
        activeIndex={lightboxIndex}
        onChangeIndex={setLightboxIndex}
        onClose={closeLightbox}
      />
    </>
  );
}
