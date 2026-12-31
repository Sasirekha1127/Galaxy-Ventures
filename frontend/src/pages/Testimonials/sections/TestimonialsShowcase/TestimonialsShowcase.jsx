import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import SectionTitle from '../../../../components/common/SectionTitle/SectionTitle';
import ThemeButton from '../../../../components/common/ThemeButton/ThemeButton';
import { PATHS } from '../../../../routes/paths';
import './TestimonialsShowcase.css';

function getInitials(name = '') {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

function renderStars(count = 5) {
  const safeRating = Math.min(5, Math.max(1, Number(count) || 5));
  return Array.from({ length: 5 }).map((_, idx) => (
    <i
      key={idx}
      className={`${idx < safeRating ? 'fas' : 'far'} fa-star`}
      aria-hidden="true"
    />
  ));
}

export default function TestimonialsShowcase({ items = [] }) {
  const [ratingFilter, setRatingFilter] = useState('all');
  const [search, setSearch] = useState('');

  const avgRating = useMemo(() => {
    if (items.length === 0) return '5.0';
    const sum = items.reduce((acc, r) => acc + (Number(r.rating) || 5), 0);
    return (sum / items.length).toFixed(1);
  }, [items]);

  const fiveStarCount = useMemo(
    () => items.filter((r) => (Number(r.rating) || 5) === 5).length,
    [items],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((r) => {
      const rating = Number(r.rating) || 5;
      if (ratingFilter === '5' && rating < 5) return false;
      if (ratingFilter === '4' && rating < 4) return false;
      if (!q) return true;
      return (
        String(r.name || '').toLowerCase().includes(q) ||
        String(r.role || '').toLowerCase().includes(q) ||
        String(r.quote || '').toLowerCase().includes(q)
      );
    });
  }, [items, ratingFilter, search]);

  return (
    <section className="gv-tm-page-sec pt-110 pb-100">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-xl-8 col-lg-9 text-center">
            <SectionTitle
              label="Client Stories & Reviews"
              title="Trusted by Property Owners Across India & Abroad"
              before
              className="text-center mb-20"
            />
            <p className="gv-tm-page__lead mb-45">
              Hear directly from homeowners, plot owners, and NRI families who rely on Galaxy
              Ventures for legal clarity, regular site reporting, and complete property stewardship.
            </p>
          </div>
        </div>

        {/* Summary Metrics & Filter Bar */}
        {/* Reviews Grid */}
        {filtered.length === 0 ? (
          <div className="gv-tm-empty">
            <i className="far fa-comment-alt-dots" aria-hidden="true" />
            <h3>No reviews matched your filter</h3>
            <p>Reset your search or rating filter to see all published owner reviews.</p>
            <button
              type="button"
              className="gv-tm-reset-btn"
              onClick={() => {
                setRatingFilter('all');
                setSearch('');
              }}
            >
              Show All Testimonials
            </button>
          </div>
        ) : (
          <div className="row gy-4">
            {filtered.map((item, idx) => (
              <div className="col-xl-4 col-md-6" key={item.id || item.dbId || idx}>
                <article className="gv-tm-card">
                  <div className="gv-tm-card__top">
                    <div className="gv-tm-card__stars" aria-label={`Rated ${item.rating || 5} out of 5`}>
                      {renderStars(item.rating)}
                    </div>
                    <span className="gv-tm-card__quote-mark" aria-hidden="true">
                      <i className="fas fa-quote-right" />
                    </span>
                  </div>

                  <p className="gv-tm-card__quote">&ldquo;{item.quote}&rdquo;</p>

                  <div className="gv-tm-card__author">
                    <span className="gv-tm-card__avatar" aria-hidden="true">
                      {getInitials(item.name)}
                    </span>
                    <div>
                      <h4>{item.name}</h4>
                      <span>{item.role || 'Verified Property Owner'}</span>
                    </div>
                  </div>
                </article>
              </div>
            ))}
          </div>
        )}

        {/* Helpful Internal Links Band */}
        <div className="gv-tm-footer-cta">
          <div>
            <h3>Looking for dependable property care in India?</h3>
            <p>
              Explore our legal, tenant, maintenance, and dedicated NRI solutions or request a
              consultation with our team.
            </p>
          </div>
          <div className="gv-tm-footer-cta__actions">
            <ThemeButton to={PATHS.contact}>Share Your Requirement</ThemeButton>
            <Link to={PATHS.nriServices} className="gv-tm-link-btn">
              <span>Explore NRI services</span>
              <i className="far fa-arrow-right" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
