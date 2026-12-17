import { Link } from 'react-router-dom';
import { blogPosts } from '../../../../data/blogs';
import { scrollPageToTop } from '../../../../hooks/useSmoothScroll';
import { PATHS, getBlogDetailPath } from '../../../../routes/paths';
import './BlogArticle.css';

export default function BlogArticle({ post }) {
  const currentIndex = blogPosts.findIndex((item) => item.id === post.id);
  const prevPost = currentIndex > 0 ? blogPosts[currentIndex - 1] : null;
  const nextPost =
    currentIndex >= 0 && currentIndex < blogPosts.length - 1
      ? blogPosts[currentIndex + 1]
      : null;

  const initial = (post.author || 'A').trim().charAt(0).toUpperCase();

  return (
    <section className="bd3 pt-80 pb-100">
      <div className="container">
        {/* Header */}
        <div className="bd3-narrow">
          <Link to={PATHS.blogs} className="bd3-back" onClick={scrollPageToTop}>
            <i className="far fa-arrow-left" aria-hidden="true" /> Back to Blogs
          </Link>

          <span className="bd3-cat">{post.category}</span>
          <h1 className="bd3-title">{post.title}</h1>
          <p className="bd3-lead">{post.excerpt}</p>

          <div className="bd3-meta">
            <div className="bd3-author">
              <span className="bd3-avatar" aria-hidden="true">{initial}</span>
              <div>
                <strong>{post.author}</strong>
                {post.authorRole && <span>{post.authorRole}</span>}
              </div>
            </div>

            <ul className="bd3-facts">
              <li>
                <i className="far fa-calendar-alt" aria-hidden="true" />
                {post.date}
              </li>
              <li>
                <i className="far fa-clock" aria-hidden="true" />
                {post.readTime}
              </li>
            </ul>
          </div>
        </div>

        {/* Cover */}
        <div className="bd3-wide">
          <div className="bd3-cover">
            <img src={post.image} alt={post.title} />
          </div>
        </div>

        {/* Body */}
        <article className="bd3-narrow bd3-body">
          <div className="bd3-prose">
            {post.content.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          {post.quote && (
            <blockquote className="bd3-quote">
              <p>{post.quote}</p>
              <cite>
                {post.author}
                {post.authorRole ? `, ${post.authorRole}` : ''}
              </cite>
            </blockquote>
          )}

          {post.keyTakeaways?.length > 0 && (
            <div className="bd3-take">
              <h3>Key Takeaways</h3>
              <ul>
                {post.keyTakeaways.map((point) => (
                  <li key={point}>
                    <span className="bd3-take__tick" aria-hidden="true">
                      <i className="far fa-check" />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(prevPost || nextPost) && (
            <nav className="bd3-pager" aria-label="Article navigation">
              {prevPost ? (
                <Link
                  to={getBlogDetailPath(prevPost.slug)}
                  className="bd3-pager__item"
                  onClick={scrollPageToTop}
                >
                  <span className="bd3-pager__dir">
                    <i className="far fa-arrow-left" aria-hidden="true" /> Previous
                  </span>
                  <strong>{prevPost.title}</strong>
                </Link>
              ) : (
                <div />
              )}

              {nextPost && (
                <Link
                  to={getBlogDetailPath(nextPost.slug)}
                  className="bd3-pager__item bd3-pager__item--next"
                  onClick={scrollPageToTop}
                >
                  <span className="bd3-pager__dir">
                    Next <i className="far fa-arrow-right" aria-hidden="true" />
                  </span>
                  <strong>{nextPost.title}</strong>
                </Link>
              )}
            </nav>
          )}
        </article>
      </div>
    </section>
  );
}