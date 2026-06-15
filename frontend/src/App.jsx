// src/App.jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import PostDetail from './pages/PostDetail';
import WritePost from './pages/WritePost';
import { LoginPage, RegisterPage } from './pages/Auth';
import Profile from './pages/Profile';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div style={{ minHeight: '100vh', background: 'var(--color-background-tertiary, #f5f5f3)' }}>
          <Navbar />
          <Routes>
            <Route path="/"               element={<Home />} />
            <Route path="/posts/:slug"    element={<PostDetail />} />
            <Route path="/write"          element={<WritePost />} />
            <Route path="/login"          element={<LoginPage />} />
            <Route path="/register"       element={<RegisterPage />} />
            <Route path="/profile/:username" element={<Profile />} />
            <Route path="*" element={
              <div style={{ textAlign: 'center', padding: '4rem', color: '#888' }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>404</div>
                <p>Page not found.</p>
              </div>
            } />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
