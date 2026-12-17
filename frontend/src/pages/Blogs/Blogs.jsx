import { useMemo, useState } from 'react';
import PageHero from '../../components/sections/PageHero/PageHero';
import { blogPosts } from '../../data/blogs';
import BlogFilter from './sections/BlogFilter/BlogFilter';
import BlogGrid from './sections/BlogGrid/BlogGrid';
import BlogPagination from './sections/BlogPagination/BlogPagination';

export default function Blogs() {
  const [activeCategory, setActiveCategory] = useState('All Articles');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPost, setSelectedPost] = useState(null);

  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return blogPosts.filter((post) => {
      if (activeCategory !== 'All Articles' && post.category !== activeCategory) {
        return false;
      }
      if (!query) return true;
      return (
        post.title.toLowerCase().includes(query) ||
        post.excerpt.toLowerCase().includes(query) ||
        post.category.toLowerCase().includes(query)
      );
    });
  }, [activeCategory, searchQuery]);

  return (
    <>
      <PageHero title="Real Estate Insights & Blogs" crumb="Blogs" />
      <section className="renvia-blogs-sec pt-120 pb-120">
        <div className="container">
          <BlogFilter
            activeCategory={activeCategory}
            searchQuery={searchQuery}
            onSelectCategory={setActiveCategory}
            onSearchChange={setSearchQuery}
          />
          <BlogGrid
            items={filteredPosts}
            selectedPost={selectedPost}
            onSelectPost={setSelectedPost}
          />
          {filteredPosts.length > 0 && <BlogPagination />}
        </div>
      </section>
    </>
  );
}
