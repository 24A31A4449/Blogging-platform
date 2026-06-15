// src/pages/Home.jsx
import { useState, useEffect } from 'react';
import { api } from '../api/client';
import PostCard from '../components/PostCard';
import { Spinner } from '../components/UI';

export default function Home() {
  const [posts, setPosts]     = useState([]);
  const [tags, setTags]       = useState([]);
  const [activeTag, setActiveTag] = useState('All');
  const [search, setSearch]   = useState('');
  const [page, setPage]       = useState(1);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.posts.tags().then(({ tags }) => setTags(['All', ...tags])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = { page, limit: 9 };
    if (activeTag !== 'All') params.tag = activeTag;
    if (search)              params.search = search;
    api.posts.list(params)
      .then(({ posts, pagination }) => { setPosts(posts); setPagination(pagination); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [activeTag, search, page]);

  // Debounce search
  function handleSearch(e) {
    setSearch(e.target.value);
    setPage(1);
  }

  function handleTag(tag) {
    setActiveTag(tag);
    setPage(1);
  }

  return (
    <main style={{ maxWidth: 860, margin: '0 auto', padding: '1.5rem 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 500, marginBottom: 4 }}>Latest posts</h1>
          <p style={{ fontSize: 13, color: '#888' }}>Discover stories and ideas from the community</p>
        </div>
      </div>

      <input
        type="text" value={search} onChange={handleSearch} placeholder="Search posts…"
        style={{
          width: '100%', padding: '9px 14px', borderRadius: 8, marginBottom: 12,
          border: '0.5px solid #ccc', fontSize: 14, fontFamily: 'inherit',
          background: 'var(--color-background-secondary, #f7f7f7)',
          color: 'var(--color-text-primary, #111)', outline: 'none', boxSizing: 'border-box',
        }}
      />

      <div style={{ display: 'flex', gap: 4, marginBottom: 16, flexWrap: 'wrap' }}>
        {tags.map(tag => (
          <button key={tag} onClick={() => handleTag(tag)} style={{
            padding: '5px 14px', borderRadius: 20, fontSize: 12, cursor: 'pointer',
            border: '0.5px solid',
            background: activeTag === tag ? '#EEEDFE' : 'transparent',
            borderColor: activeTag === tag ? '#AFA9EC' : '#ccc',
            color: activeTag === tag ? '#3C3489' : '#666',
            fontFamily: 'inherit',
          }}>
            {tag}
          </button>
        ))}
      </div>

      {loading ? <Spinner /> : (
        <>
          {posts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#888' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>📝</div>
              <p>No posts found. Try a different search or tag.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 12 }}>
              {posts.map(post => <PostCard key={post.id} post={post} />)}
            </div>
          )}

          {pagination && pagination.pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: '1.5rem' }}>
              <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1}
                style={{ padding: '6px 14px', borderRadius: 8, border: '0.5px solid #ccc', cursor: page===1?'not-allowed':'pointer', fontFamily: 'inherit', fontSize: 13 }}>
                ← Prev
              </button>
              <span style={{ fontSize: 13, color: '#888', alignSelf: 'center' }}>
                Page {page} of {pagination.pages}
              </span>
              <button onClick={() => setPage(p => Math.min(pagination.pages, p+1))} disabled={page === pagination.pages}
                style={{ padding: '6px 14px', borderRadius: 8, border: '0.5px solid #ccc', cursor: page===pagination.pages?'not-allowed':'pointer', fontFamily: 'inherit', fontSize: 13 }}>
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}
