// src/pages/Auth.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Alert, Button, FormGroup, Input } from '../components/UI';

export function LoginPage() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [email, setEmail]   = useState('');
  const [pass, setPass]     = useState('');
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, pass);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 400, margin: '4rem auto', padding: '0 1rem' }}>
      <div style={{ background: 'var(--color-background-primary, #fff)', border: '0.5px solid #e5e5e5', borderRadius: 12, padding: '1.75rem' }}>
        <h1 style={{ fontSize: 20, fontWeight: 500, marginBottom: 4 }}>Welcome back</h1>
        <p style={{ fontSize: 13, color: '#888', marginBottom: '1.25rem' }}>Sign in to continue to Inkwell.</p>
        {error && <Alert type="error" message={error} onClose={() => setError('')} />}
        <form onSubmit={handleSubmit}>
          <FormGroup label="Email">
            <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
          </FormGroup>
          <FormGroup label="Password">
            <Input type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="••••••••" />
          </FormGroup>
          <Button type="submit" variant="primary" style={{ width: '100%', justifyContent: 'center', marginTop: 4 }} disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
        <p style={{ fontSize: 13, color: '#888', textAlign: 'center', marginTop: '1rem' }}>
          Don't have an account? <Link to="/register" style={{ color: '#534AB7' }}>Create one</Link>
        </p>
        <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#EEEDFE', borderRadius: 8, fontSize: 12, color: '#534AB7' }}>
          Demo: <strong>alex@demo.com</strong> / <strong>demo123</strong>
        </div>
      </div>
    </main>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate     = useNavigate();
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '' });
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);

  function set(field) { return e => setForm(f => ({ ...f, [field]: e.target.value })); }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form.name, form.username, form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 420, margin: '3rem auto', padding: '0 1rem' }}>
      <div style={{ background: 'var(--color-background-primary, #fff)', border: '0.5px solid #e5e5e5', borderRadius: 12, padding: '1.75rem' }}>
        <h1 style={{ fontSize: 20, fontWeight: 500, marginBottom: 4 }}>Create an account</h1>
        <p style={{ fontSize: 13, color: '#888', marginBottom: '1.25rem' }}>Join Inkwell and start writing.</p>
        {error && <Alert type="error" message={error} onClose={() => setError('')} />}
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <FormGroup label="Name">
              <Input value={form.name} onChange={set('name')} placeholder="Your name" />
            </FormGroup>
            <FormGroup label="Username">
              <Input value={form.username} onChange={set('username')} placeholder="@handle" />
            </FormGroup>
          </div>
          <FormGroup label="Email">
            <Input type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" />
          </FormGroup>
          <FormGroup label="Password">
            <Input type="password" value={form.password} onChange={set('password')} placeholder="Min 6 characters" />
          </FormGroup>
          <Button type="submit" variant="primary" style={{ width: '100%', justifyContent: 'center', marginTop: 4 }} disabled={loading}>
            {loading ? 'Creating account…' : 'Create account'}
          </Button>
        </form>
        <p style={{ fontSize: 13, color: '#888', textAlign: 'center', marginTop: '1rem' }}>
          Already have an account? <Link to="/login" style={{ color: '#534AB7' }}>Sign in</Link>
        </p>
      </div>
    </main>
  );
}
