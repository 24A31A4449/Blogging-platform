// src/components/UI.jsx
export function Alert({ type = 'error', message, onClose }) {
  if (!message) return null;
  const styles = {
    error:   { bg: '#FCEBEB', color: '#A32D2D', border: '#F7C1C1' },
    success: { bg: '#EAF3DE', color: '#3B6D11', border: '#C0DD97' },
  };
  const s = styles[type];
  return (
    <div style={{
      padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 12,
      background: s.bg, color: s.color, border: `0.5px solid ${s.border}`,
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    }}>
      <span>{message}</span>
      {onClose && <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: s.color, fontSize: 16, lineHeight: 1 }}>×</button>}
    </div>
  );
}

export function Spinner() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
      <div style={{
        width: 28, height: 28, borderRadius: '50%',
        border: '2.5px solid #EEEDFE',
        borderTopColor: '#534AB7',
        animation: 'spin 0.7s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export function Avatar({ name = '?', uid = 1, size = 32 }) {
  const palettes = [
    ['#CECBF6','#3C3489'], ['#9FE1CB','#085041'],
    ['#F5C4B3','#712B13'], ['#B5D4F4','#0C447C'],
    ['#FAC775','#633806'], ['#C0DD97','#3B6D11'],
  ];
  const [bg, fg] = palettes[(uid - 1) % palettes.length];
  const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', background: bg, color: fg,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: Math.max(10, size * 0.35), fontWeight: 500, flexShrink: 0,
    }}>
      {initials}
    </div>
  );
}

export function Tag({ label }) {
  return (
    <span style={{
      display: 'inline-block', padding: '3px 10px', borderRadius: 20,
      fontSize: 11, fontWeight: 500, background: '#EEEDFE', color: '#3C3489',
    }}>
      {label}
    </span>
  );
}

export function Button({ children, variant = 'default', size = 'md', style: extraStyle, ...props }) {
  const base = {
    padding: size === 'sm' ? '5px 12px' : '8px 18px',
    fontSize: size === 'sm' ? 12 : 13,
    borderRadius: 8, border: '0.5px solid',
    cursor: 'pointer', fontFamily: 'inherit',
    display: 'inline-flex', alignItems: 'center', gap: 6,
    transition: 'background 0.15s, border-color 0.15s',
    ...extraStyle,
  };
  const variants = {
    default: { background: 'transparent', borderColor: 'var(--color-border-secondary, #ccc)', color: 'var(--color-text-primary, #111)' },
    primary: { background: '#534AB7', borderColor: '#534AB7', color: '#fff' },
    danger:  { background: 'transparent', borderColor: '#A32D2D', color: '#A32D2D' },
    ghost:   { background: 'transparent', border: 'none', color: 'var(--color-text-secondary, #666)', padding: '4px 8px' },
  };
  return <button style={{ ...base, ...variants[variant] }} {...props}>{children}</button>;
}

export function FormGroup({ label, error, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 5, color: '#555' }}>{label}</label>}
      {children}
      {error && <p style={{ fontSize: 12, color: '#A32D2D', marginTop: 4 }}>{error}</p>}
    </div>
  );
}

export function Input({ style: extra, ...props }) {
  return (
    <input
      style={{
        width: '100%', padding: '8px 12px', borderRadius: 8,
        border: '0.5px solid #ccc', fontSize: 14, fontFamily: 'inherit',
        background: 'var(--color-background-secondary, #f7f7f7)',
        color: 'var(--color-text-primary, #111)',
        outline: 'none', boxSizing: 'border-box',
        ...extra,
      }}
      {...props}
    />
  );
}

export function Textarea({ style: extra, ...props }) {
  return (
    <textarea
      style={{
        width: '100%', padding: '8px 12px', borderRadius: 8,
        border: '0.5px solid #ccc', fontSize: 14, fontFamily: 'inherit',
        background: 'var(--color-background-secondary, #f7f7f7)',
        color: 'var(--color-text-primary, #111)',
        resize: 'vertical', minHeight: 120, lineHeight: 1.7,
        outline: 'none', boxSizing: 'border-box',
        ...extra,
      }}
      {...props}
    />
  );
}
