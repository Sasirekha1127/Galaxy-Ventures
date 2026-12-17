import { Link, Navigate, useParams } from 'react-router-dom';
import PageHero from '../../components/sections/PageHero/PageHero';
import { getBlogBySlug } from '../../data/blogs';
import { PATHS } from '../../routes/paths';
import BlogArticle from './sections/BlogArticle/BlogArticle';

export default function BlogDetail() {
  const { slug } = useParams();
  const post = getBlogBySlug(slug);

  if (!post) {
    return <Navigate to={PATHS.blogs} replace />;
  }

  return (
    <>
      <PageHero
        title={post.category}
        crumbs={[
          <Link key="home" to={PATHS.home}>
            Home
          </Link>,
          <Link key="blogs" to={PATHS.blogs}>
            Blogs
          </Link>,
          post.category,
        ]}
      />
      <BlogArticle post={post} />
    </>
  );
}
