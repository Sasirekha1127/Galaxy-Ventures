import { blogCategories } from '../../../../data/blogs';
import './BlogFilter.css';

export default function BlogFilter({ activeCategory, searchQuery, onSelectCategory, onSearchChange }) {
  return (
    <div className="blog-filter-bar mb-50" data-aos="fade-up" data-aos-duration="1000">
      <div className="blog-category-tabs" role="tablist" aria-label="Filter articles by category">
        {blogCategories.map((category) => (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={activeCategory === category}
            className={`blog-cat-btn${activeCategory === category ? ' is-active' : ''}`}
            onClick={() => onSelectCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="blog-search-box">
        <i className="far fa-search" aria-hidden="true" />
        <input
          type="search"
          className="form_control"
          placeholder="Search legal, inspections, tenancy, upkeep..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search blog articles"
        />
      </div>
    </div>
  );
}
