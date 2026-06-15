// src/components/Navbar.jsx
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Avatar, Button } from './UI';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <nav style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0.75rem 1.5rem',
      background: 'var(--color-background-primary, #fff)',
      borderBottom: '0.5px solid var(--color-border-tertiary, #e5e5e5)',
      position: 'sticky', top: 0, zIndex: 100,
    }}>
      <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
        <span style={{ fontSize: 18, fontWeight: 500 }}>
          <span style={{ color: '#534AB7' }}>✦</span> Inkwell
        </span>
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {user ? (
          <>
            <Button variant="primary" size="sm" onClick={() => navigate('/write')}>
              ✏ Write
            </Button>
            <Link to={`/profile/${user.username}`} style={{ display: 'flex', alignItems: 'center', gap: 6, textDecoration: 'none', color: 'inherit', fontSize: 13 }}>
              <Avatar name={user.name} uid={user.id} size={28} />
              <span>{user.name.split(' ')[0]}</span>
            </Link>
            <Button variant="danger" size="sm" onClick={handleLogout}>Sign out</Button>
          </>
        ) : (
          <>
            <Button size="sm" onClick={() => navigate('/login')}>Sign in</Button>
            <Button variant="primary" size="sm" onClick={() => navigate('/register')}>Join</Button>
          </>
        )}
      </div>
    </nav>
  );
}
