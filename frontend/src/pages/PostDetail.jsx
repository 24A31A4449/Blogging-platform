// src/pages/PostDetail.jsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Avatar, Tag, Button, Alert, Spinner, Textarea } from '../components/UI';

function fmtDate(s) {
  return new Date(s).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}
function timeAgo(s) {
  const d = Math.floor((Date.now() - new Date(s)) / 86400000);
  if (d === 0) return 'today';
  if (d === 1) return 'yesterday';
  return `${d} days ago`;
}

export default function PostDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [post, setPost]         = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [commentBody, setCommentBody] = useState('');
  const [submitting, setSubmitting]   = useState(false);
  const [alert, setAlert]       = useState(null);

  useEffect(() => {
    setLoading(true);
    api.posts.get(slug)
      .then(({ post, comments }) => { setPost(post); setComments(comments); })
      .catch(() => setError('Post not found.'))
      .finally(() => setLoading(false));
  }, [slug]);

  async function handleDelete() {
    if (!window.confirm('Delete this post permanently?')) return;
    await api.posts.delete(slug);
    navigate('/');
  }

  async function handleComment(e) {
    e.preventDefault();
    if (!commentBody.trim()) return;
    setSubmitting(true);
    try {
      const { comment } = await api.comments.add(slug, { body: commentBody });
      setComments(prev => [...prev, comment]);
      setCommentBody('');
      setAlert({ type: 'success', msg: 'Comment posted.' });
    } catch (err) {
      setAlert({ type: 'error', msg: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteComment(id) {
    await api.comments.delete(id);
    setComments(prev => prev.filter(c => c.id !== id));
  }

  if (loading) return <div style={{ maxWidth: 720, margin: '2rem auto', padding: '0 1rem' }}><Spinner /></div>;
  if (error)   return <div style={{ maxWidth: 720, margin: '2rem auto', padding: '1rem', textAlign: 'center', color: '#888' }}>{error}</div>;

  const isOwner = user && user.id === post.user_id;

  return (
    <main style={{ maxWidth: 720, margin: '0 auto', padding: '1.5rem 1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1.25rem' }}>
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: '0.5px solid #ccc', borderRadius: 8, padding: '5px 10px', cursor: 'pointer', fontSize: 13 }}>← Back</button>
        <Tag label={post.tag} />
        {isOwner && (
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            <Button size="sm" onClick={() => navigate(`/write?edit=${slug}`)}>✏ Edit</Button>
            <Button size="sm" variant="danger" onClick={handleDelete}>🗑 Delete</Button>
          </div>
        )}
      </div>

      <article style={{ background: 'var(--color-background-primary, #fff)', border: '0.5px solid #e5e5e5', borderRadius: 12, padding: '1.5rem', marginBottom: '1rem' }}>
        <h1 style={{ fontSize: 24, fontWeight: 500, lineHeight: 1.35, marginBottom: '0.5rem' }}>{post.title}</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#888', marginBottom: '1.25rem' }}>
          <Link to={`/profile/${post.author_username}`} style={{ display: 'flex', alignItems: 'center', gap: 6, textDecoration: 'none', color: 'inherit' }}>
            <Avatar name={post.author_name} uid={post.author_id} size={24} />
            <span style={{ color: '#534AB7', fontWeight: 500 }}>{post.author_name}</span>
          </Link>
          <span>·</span>
          <span>{fmtDate(post.created_at)}</span>
        </div>
        <div style={{ borderTop: '0.5px solid #e5e5e5', paddingTop: '1.25rem' }}>
          <p style={{ fontSize: 15, lineHeight: 1.8, color: '#444', whiteSpace: 'pre-wrap' }}>{post.body}</p>
        </div>
      </article>

      {/* Comments section */}
      <section style={{ background: 'var(--color-background-primary, #fff)', border: '0.5px solid #e5e5e5', borderRadius: 12, padding: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '1rem' }}>
          <h2 style={{ fontSize: 16, fontWeight: 500 }}>Comments</h2>
          <span style={{ background: '#EEEDFE', color: '#3C3489', fontSize: 11, padding: '2px 8px', borderRadius: 10, fontWeight: 500 }}>{comments.length}</span>
        </div>

        {alert && <Alert type={alert.type} message={alert.msg} onClose={() => setAlert(null)} />}

        <div>
          {comments.length === 0 && <p style={{ fontSize: 13, color: '#888', marginBottom: '1rem' }}>No comments yet. Be the first!</p>}
          {comments.map(c => (
            <div key={c.id} style={{ padding: '0.75rem 0', borderBottom: '0.5px solid #f0f0f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <Avatar name={c.author_name} uid={c.user_id} size={22} />
                <span style={{ fontSize: 13, fontWeight: 500 }}>{c.author_name}</span>
                <span style={{ fontSize: 12, color: '#aaa' }}>{timeAgo(c.created_at)}</span>
                {user && user.id === c.user_id && (
                  <button onClick={() => handleDeleteComment(c.id)}
                    style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#A32D2D', fontSize: 12 }}>
                    Delete
                  </button>
                )}
              </div>
              <p style={{ fontSize: 14, color: '#555', lineHeight: 1.6, margin: 0, paddingLeft: 30 }}>{c.body}</p>
            </div>
          ))}
        </div>

        <div style={{ borderTop: '0.5px solid #f0f0f0', paddingTop: '1rem', marginTop: '0.5rem' }}>
          {user ? (
            <form onSubmit={handleComment}>
              <Textarea
                value={commentBody}
                onChange={e => setCommentBody(e.target.value)}
                placeholder="Share your thoughts…"
                style={{ marginBottom: 8, minHeight: 80 }}
              />
              <Button type="submit" variant="primary" size="sm" disabled={submitting}>
                {submitting ? 'Posting…' : 'Post comment'}
              </Button>
            </form>
          ) : (
            <p style={{ fontSize: 13, color: '#888' }}>
              <Link to="/login" style={{ color: '#534AB7' }}>Sign in</Link> to leave a comment.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
