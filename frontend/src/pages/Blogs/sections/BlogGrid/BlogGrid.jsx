import { Link } from 'react-router-dom';
import { blogPosts } from '../../../../data/blogs';
import { scrollPageToTop } from '../../../../hooks/useSmoothScroll';
import { getBlogDetailPath } from '../../../../routes/paths';
import './BlogGrid.css';

function BlogCard({ post }) {
  const detailPath = getBlogDetailPath(post.slug);

  return (
    <div className="col-lg-6">
      <article className="renvia-blog-card mb-50">
        <div className="blog-thumbnail">
          <img src={post.image} alt={post.title} />
          <span className="blog-category">{post.category}</span>
          <Link
            to={detailPath}
            className="hover-action"
            onClick={scrollPageToTop}
            aria-label={`Read article: ${post.title}`}
          >
            <span className="icon-btn">
              <i className="far fa-arrow-right" />
            </span>
          </Link>
        </div>

        <div className="blog-content">
          <div className="blog-meta">
            <span>
              <i className="far fa-calendar-alt" />
              {post.date}
            </span>
            <span>
              <i className="far fa-clock" />
              {post.readTime}
            </span>
            <span>
              <i className="far fa-user" />
              {post.author}
            </span>
          </div>

          <h3 className="title">
            <Link to={detailPath} className="title-btn" onClick={scrollPageToTop}>
              {post.title}
            </Link>
          </h3>
          <p className="excerpt">{post.excerpt}</p>

          <Link to={detailPath} className="read-more style-one" onClick={scrollPageToTop}>
            Read Article <i className="fas fa-arrow-right" />
          </Link>
        </div>
      </article>
    </div>
  );
}

export default function BlogGrid({ items = blogPosts }) {
  if (items.length === 0) {
    return (
      <div className="blog-empty text-center pt-70 pb-80">
        <h3>No matching articles found</h3>
        <p className="mt-10">Try selecting another category or clearing your search query.</p>
      </div>
    );
  }

  return (
    <div className="blogs-wrapper">
      <div className="row">
        {items.map((post) => (
          <BlogCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}
