// src/components/PostCard.jsx
import { Link } from 'react-router-dom';
import { Avatar, Tag } from './UI';

function fmtDate(str) {
  return new Date(str).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function PostCard({ post }) {
  const excerpt = post.body.slice(0, 150).replace(/\n/g, ' ') + (post.body.length > 150 ? '…' : '');

  return (
    <Link to={`/posts/${post.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
      <article style={{
        background: 'var(--color-background-primary, #fff)',
        border: '0.5px solid var(--color-border-tertiary, #e5e5e5)',
        borderRadius: 12, padding: '1.25rem',
        transition: 'border-color 0.15s',
        cursor: 'pointer',
      }}
        onMouseEnter={e => e.currentTarget.style.borderColor = '#534AB7'}
        onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--color-border-tertiary, #e5e5e5)'}
      >
        <Tag label={post.tag} />
        <h2 style={{ fontSize: 16, fontWeight: 500, margin: '0.4rem 0', lineHeight: 1.4 }}>{post.title}</h2>
        <p style={{ fontSize: 13, color: '#666', lineHeight: 1.6, margin: '0 0 0.75rem' }}>{excerpt}</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#999' }}>
          <Avatar name={post.author_name} uid={post.author_id} size={20} />
          <span>{post.author_name}</span>
          <span>·</span>
          <span>{fmtDate(post.created_at)}</span>
          <span>·</span>
          <span>💬 {post.comment_count}</span>
        </div>
      </article>
    </Link>
  );
}
