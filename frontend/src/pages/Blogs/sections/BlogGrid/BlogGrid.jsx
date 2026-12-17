import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { blogPosts } from '../../../../data/blogs';
import { PATHS } from '../../../../routes/paths';
import './BlogGrid.css';

function BlogCard({ post, onReadMore }) {
  return (
    <div className="col-lg-6">
      <article className="renvia-blog-card mb-50" data-aos="fade-up" data-aos-duration="1000">
        <div className="blog-thumbnail">
          <img src={post.image} alt={post.title} />
          <span className="blog-category">{post.category}</span>
          <button
            type="button"
            className="hover-action"
            onClick={() => onReadMore(post)}
            aria-label={`Read article: ${post.title}`}
          >
            <span className="icon-btn">
              <i className="far fa-arrow-right" />
            </span>
          </button>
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
            <button type="button" className="title-btn" onClick={() => onReadMore(post)}>
              {post.title}
            </button>
          </h3>
          <p className="excerpt">{post.excerpt}</p>

          <button type="button" className="read-more style-one" onClick={() => onReadMore(post)}>
            Read Article <i className="fas fa-arrow-right" />
          </button>
        </div>
      </article>
    </div>
  );
}

function BlogReaderModal({ post, onClose }) {
  useEffect(() => {
    if (!post) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [post, onClose]);

  if (!post) return null;

  return (
    <div className="blog-modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="blog-modal-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="blog-modal-close" onClick={onClose} aria-label="Close article">
          <i className="far fa-times" />
        </button>

        <div className="blog-modal-cover">
          <img src={post.image} alt={post.title} />
          <span className="blog-category">{post.category}</span>
        </div>

        <div className="blog-modal-body">
          <div className="blog-meta mb-15">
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
          <h2>{post.title}</h2>
          <div className="blog-modal-copy">
            {post.content.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
          <div className="blog-modal-footer">
            <Link to={PATHS.contact} className="theme-btn style-one" onClick={onClose}>
              Speak With An Advisor <i className="fas fa-arrow-right" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BlogGrid({ items = blogPosts, selectedPost, onSelectPost }) {
  if (items.length === 0) {
    return (
      <div className="blog-empty text-center pt-70 pb-80">
        <h3>No matching articles found</h3>
        <p className="mt-10">Try selecting another category or clearing your search query.</p>
      </div>
    );
  }

  return (
    <>
      <div className="blogs-wrapper">
        <div className="row">
          {items.map((post) => (
            <BlogCard key={post.id} post={post} onReadMore={onSelectPost} />
          ))}
        </div>
      </div>
      <BlogReaderModal post={selectedPost} onClose={() => onSelectPost(null)} />
    </>
  );
}
