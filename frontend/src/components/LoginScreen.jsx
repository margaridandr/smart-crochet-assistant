import React, { useState } from 'react';

const CORRECT_PASSWORD = process.env.REACT_APP_SECRET_PASSWORD;

export default function LoginScreen({ onSuccess }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    if (password === CORRECT_PASSWORD) {
      sessionStorage.setItem('sc_auth', '1');
      onSuccess();
    } else {
      setError(true);
      setShake(true);
      setTimeout(() => setShake(false), 500);
      setPassword('');
    }
  }

  return (
    <div style={styles.overlay}>
      <div style={{ ...styles.card, animation: shake ? 'loginShake 0.45s ease' : 'loginFadeIn 0.3s ease-out' }}>
        <div style={styles.iconWrap}>
          <span style={{ fontSize: '2rem' }}>🧶</span>
        </div>

        <h1 style={styles.title}>Smart Crochet Assistant</h1>
        <p style={styles.subtitle}>Enter the password to continue</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <input
            type="password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(false); }}
            placeholder="Password"
            autoFocus
            style={{
              ...styles.input,
              borderColor: error ? '#dc2626' : 'var(--purple-300)',
              boxShadow: error ? '0 0 0 3px rgba(220,38,38,0.15)' : undefined,
            }}
          />
          {error && (
            <p style={styles.errorMsg}>Incorrect password. Please try again.</p>
          )}
          <button
            type="submit"
            className="btn btn--primary btn--lg"
            style={{ width: '100%', justifyContent: 'center', marginTop: '4px' }}
          >
            Enter
          </button>
        </form>
      </div>

      <style>{`
        @keyframes loginFadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes loginShake {
          0%, 100% { transform: translateX(0); }
          20%       { transform: translateX(-8px); }
          40%       { transform: translateX(8px); }
          60%       { transform: translateX(-6px); }
          80%       { transform: translateX(6px); }
        }
      `}</style>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'linear-gradient(145deg, #faf5ff 0%, #fef3c7 50%, #fdf2f8 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    zIndex: 9999,
  },
  card: {
    background: 'var(--color-surface)',
    borderRadius: 'var(--r-2xl)',
    padding: '40px 36px',
    width: '100%',
    maxWidth: '380px',
    boxShadow: 'var(--shadow-lg)',
    border: '1px solid var(--purple-200)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
  },
  iconWrap: {
    width: '60px',
    height: '60px',
    background: 'linear-gradient(135deg, var(--purple-600), var(--purple-800))',
    borderRadius: 'var(--r-xl)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: 'var(--shadow-purple)',
    marginBottom: '4px',
  },
  title: {
    fontSize: '1.4rem',
    fontWeight: 800,
    color: 'var(--color-text)',
    letterSpacing: '-0.5px',
    textAlign: 'center',
    lineHeight: 1.2,
  },
  subtitle: {
    fontSize: '0.875rem',
    color: 'var(--color-text-muted)',
    textAlign: 'center',
    marginBottom: '8px',
  },
  form: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  input: {
    width: '100%',
    border: '1.5px solid var(--purple-300)',
    borderRadius: 'var(--r-lg)',
    padding: '11px 16px',
    fontSize: '0.95rem',
    color: 'var(--color-text)',
    background: 'var(--color-surface)',
    outline: 'none',
    fontFamily: 'inherit',
    transition: 'border-color 140ms ease, box-shadow 140ms ease',
    boxSizing: 'border-box',
  },
  errorMsg: {
    fontSize: '0.78rem',
    color: '#dc2626',
    textAlign: 'center',
    margin: 0,
  },
};
