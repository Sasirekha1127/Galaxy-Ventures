import SectionTitle from '../../../../components/common/SectionTitle/SectionTitle';
import { resolveMediaUrl } from '../../../../services/api';
import { FALLBACK_IMAGE_SRC, handleImageError } from '../../../../utils/imageFallback';
import './GalleryGridSection.css';

export default function GalleryGridSection({ items = [], onOpenItem }) {
  return (
    <section className="gv-gal-grid-sec">
      <div className="container">
        <div className="gv-gal-grid-sec__head">
          <SectionTitle
            label="Property & Visual Archive"
            title="Explore Our Gallery"
            className="text-center mb-0"
            before
            animated={false}
          />
          <p className="gv-gal-grid-sec__lead">
            Discover our properties, projects and experiences through our gallery.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="gv-gal-empty">
            <i className="far fa-images" aria-hidden="true" />
            <p>No gallery images published yet.</p>
          </div>
        ) : (
          <div className="gv-gal-masonry">
            {items.map((item, idx) => {
              const src = resolveMediaUrl(item.imagePath) || FALLBACK_IMAGE_SRC;

              return (
                <article key={item.id ?? `${src}-${idx}`} className="gv-gal-item">
                  <button
                    type="button"
                    className="gv-gal-card"
                    onClick={() => onOpenItem?.(items, idx)}
                    aria-label={`Open image: ${item.title}`}
                  >
                    <img
                      src={src}
                      alt={item.title || 'Galaxy Ventures Gallery'}
                      loading="lazy"
                      onError={handleImageError}
                    />
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
