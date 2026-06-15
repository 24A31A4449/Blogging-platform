// src/pages/Profile.jsx
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Avatar, Alert, Button, FormGroup, Input, Textarea, Spinner } from '../components/UI';

function fmtDate(s) {
  return new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function Profile() {
  const { username } = useParams();
  const { user: me, updateProfile } = useAuth();

  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm]     = useState({ name: '', bio: '' });
  const [alert, setAlert]   = useState(null);

  const isOwn = me && me.username === username;

  useEffect(() => {
    setLoading(true);
    api.users.profile(username)
      .then(d => { setData(d); setForm({ name: d.user.name, bio: d.user.bio || '' }); })
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [username]);

  async function handleSave(e) {
    e.preventDefault();
    try {
      await updateProfile(form);
      setData(d => ({ ...d, user: { ...d.user, ...form } }));
      setEditing(false);
      setAlert({ type: 'success', msg: 'Profile updated.' });
    } catch (err) {
      setAlert({ type: 'error', msg: err.message });
    }
  }

  if (loading) return <div style={{ maxWidth: 720, margin: '2rem auto' }}><Spinner /></div>;
  if (!data)   return <div style={{ textAlign: 'center', padding: '3rem', color: '#888' }}>User not found.</div>;

  const { user, posts, stats } = data;

  return (
    <main style={{ maxWidth: 720, margin: '0 auto', padding: '1.5rem 1rem' }}>
      {alert && <Alert type={alert.type} message={alert.msg} onClose={() => setAlert(null)} />}

      <div style={{ background: 'var(--color-background-primary, #fff)', border: '0.5px solid #e5e5e5', borderRadius: 12, padding: '1.5rem', marginBottom: '1rem' }}>
        {!editing ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: '1rem' }}>
              <Avatar name={user.name} uid={user.id} size={56} />
              <div>
                <div style={{ fontSize: 18, fontWeight: 500 }}>{user.name}</div>
                <div style={{ fontSize: 13, color: '#888' }}>@{user.username} · Joined {fmtDate(user.created_at)}</div>
                {user.bio && <div style={{ fontSize: 13, color: '#666', marginTop: 2 }}>{user.bio}</div>}
              </div>
              {isOwn && <Button size="sm" style={{ marginLeft: 'auto' }} onClick={() => setEditing(true)}>✏ Edit</Button>}
            </div>
            <div style={{ display: 'flex', gap: '2rem', borderTop: '0.5px solid #f0f0f0', paddingTop: '1rem' }}>
              <div><div style={{ fontSize: 20, fontWeight: 500 }}>{stats.posts}</div><div style={{ fontSize: 12, color: '#888' }}>Posts</div></div>
              <div><div style={{ fontSize: 20, fontWeight: 500 }}>{stats.comments}</div><div style={{ fontSize: 12, color: '#888' }}>Comments</div></div>
            </div>
          </>
        ) : (
          <form onSubmit={handleSave}>
            <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: '1rem' }}>Edit profile</h2>
            <FormGroup label="Name">
              <Input value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} />
            </FormGroup>
            <FormGroup label="Bio">
              <Textarea value={form.bio} onChange={e => setForm(f => ({...f, bio: e.target.value}))} style={{ minHeight: 80 }} placeholder="Tell people a little about yourself" />
            </FormGroup>
            <div style={{ display: 'flex', gap: 8 }}>
              <Button type="submit" variant="primary" size="sm">Save</Button>
              <Button type="button" size="sm" onClick={() => setEditing(false)}>Cancel</Button>
            </div>
          </form>
        )}
      </div>

      <h2 style={{ fontSize: 15, fontWeight: 500, marginBottom: '0.75rem' }}>Posts by {user.name.split(' ')[0]}</h2>
      {posts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#888', background: 'var(--color-background-primary,#fff)', border: '0.5px solid #e5e5e5', borderRadius: 12 }}>
          No posts yet.
          {isOwn && <> <Link to="/write" style={{ color: '#534AB7' }}>Write your first post.</Link></>}
        </div>
      ) : (
        <div style={{ background: 'var(--color-background-primary,#fff)', border: '0.5px solid #e5e5e5', borderRadius: 12, overflow: 'hidden' }}>
          {posts.map((p, i) => (
            <Link key={p.id} to={`/posts/${p.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div style={{
                padding: '0.875rem 1.25rem',
                borderBottom: i < posts.length - 1 ? '0.5px solid #f0f0f0' : 'none',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}
                onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 2 }}>{p.title}</div>
                  <div style={{ fontSize: 12, color: '#aaa' }}>{p.tag} · {fmtDate(p.created_at)} · 💬 {p.comment_count}</div>
                </div>
                <span style={{ color: '#ccc', fontSize: 18 }}>›</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
