// src/pages/WritePost.jsx
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Alert, Button, FormGroup, Input, Textarea } from '../components/UI';

const TAGS = ['Technology', 'Design', 'Science', 'Culture', 'Travel', 'Health', 'General'];

export default function WritePost() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const editSlug = searchParams.get('edit');

  const [title, setTitle]   = useState('');
  const [body, setBody]     = useState('');
  const [tag, setTag]       = useState('Technology');
  const [error, setError]   = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    if (editSlug) {
      api.posts.get(editSlug).then(({ post }) => {
        setTitle(post.title);
        setBody(post.body);
        setTag(post.tag);
      }).catch(() => setError('Could not load post.'));
    }
  }, [editSlug, user]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!title.trim() || !body.trim()) { setError('Title and body are required.'); return; }
    setSaving(true);
    try {
      if (editSlug) {
        const { post } = await api.posts.update(editSlug, { title, body, tag });
        navigate(`/posts/${post.slug}`);
      } else {
        const { post } = await api.posts.create({ title, body, tag });
        navigate(`/posts/${post.slug}`);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main style={{ maxWidth: 720, margin: '0 auto', padding: '1.5rem 1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1.25rem' }}>
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: '0.5px solid #ccc', borderRadius: 8, padding: '5px 10px', cursor: 'pointer', fontSize: 13 }}>← Back</button>
        <h1 style={{ fontSize: 18, fontWeight: 500 }}>{editSlug ? 'Edit post' : 'New post'}</h1>
      </div>

      <div style={{ background: 'var(--color-background-primary, #fff)', border: '0.5px solid #e5e5e5', borderRadius: 12, padding: '1.5rem' }}>
        {error && <Alert type="error" message={error} onClose={() => setError('')} />}
        <form onSubmit={handleSubmit}>
          <FormGroup label="Title">
            <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Give your post a great title" />
          </FormGroup>
          <FormGroup label="Tag">
            <select value={tag} onChange={e => setTag(e.target.value)} style={{
              width: '100%', padding: '8px 12px', borderRadius: 8, border: '0.5px solid #ccc',
              fontSize: 14, fontFamily: 'inherit',
              background: 'var(--color-background-secondary, #f7f7f7)',
              color: 'var(--color-text-primary, #111)', outline: 'none',
            }}>
              {TAGS.map(t => <option key={t}>{t}</option>)}
            </select>
          </FormGroup>
          <FormGroup label="Body">
            <Textarea value={body} onChange={e => setBody(e.target.value)} placeholder="Write your story here…" style={{ minHeight: 280 }} />
          </FormGroup>
          <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
            <Button type="submit" variant="primary" disabled={saving}>{saving ? 'Saving…' : editSlug ? 'Save changes' : 'Publish'}</Button>
            <Button type="button" onClick={() => navigate(-1)}>Cancel</Button>
          </div>
        </form>
      </div>
    </main>
  );
}
