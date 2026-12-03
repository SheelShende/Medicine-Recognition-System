import { useState } from 'react';
import { supabase } from '../supabaseClient';

export default function AuthPage({ onAuthSuccess, notice }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setLoading(true);

    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() || email.split('@')[0] },
          },
        });

        if (error) throw error;

        if (data.session) {
          onAuthSuccess();
        } else {
          setInfoMsg('Account created! Check your inbox to confirm your email, then sign in.');
          setMode('login');
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) throw error;
        onAuthSuccess();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        animation: 'pageFade 0.3s ease-out',
        maxWidth: '460px',
        margin: '1.5rem auto 0 auto',
      }}
    >
      <div
        style={{
          backgroundColor: '#FCFDF9',
          border: '1px solid #DCE1D5',
          borderRadius: '26px',
          padding: '2.25rem',
          boxShadow: '0 14px 36px -14px rgba(31, 45, 36, 0.09)',
        }}
      >
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div
            style={{
              width: '50px',
              height: '50px',
              borderRadius: '15px',
              background: 'linear-gradient(135deg, #2D4337 0%, #526E5D 100%)',
              color: '#FCFDF9',
              fontWeight: '800',
              fontSize: '1.35rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 0.9rem auto',
            }}
          >
            S
          </div>
          <h1 style={{ margin: '0 0 0.35rem 0', fontSize: '1.5rem', fontWeight: '800', color: '#1F2D24' }}>
            {mode === 'login' ? 'Welcome back to SageRx' : 'Create your SageRx account'}
          </h1>
          <p style={{ margin: 0, fontSize: '0.9rem', color: '#56655B' }}>
            {mode === 'login'
              ? 'Sign in to access your synced Medicine Cabinet and scan history.'
              : 'Save medications, track daily doses, and keep scan history across sessions.'}
          </p>
        </div>

        {/* Contextual Notice (e.g., redirected from Save to Cabinet) */}
        {notice && (
          <div
            style={{
              marginBottom: '1rem',
              padding: '0.75rem 1rem',
              borderRadius: '12px',
              backgroundColor: '#E6EFE8',
              border: '1px solid #BDD1C2',
              color: '#2D4337',
              fontSize: '0.84rem',
              fontWeight: '600',
            }}
          >
            {notice}
          </div>
        )}

        {/* Mode Switcher */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0.4rem',
            padding: '0.3rem',
            borderRadius: '9999px',
            backgroundColor: '#EEF0E8',
            marginBottom: '1.5rem',
          }}
        >
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg('');
            }}
            style={{
              padding: '0.55rem',
              borderRadius: '9999px',
              border: 'none',
              backgroundColor: mode === 'login' ? '#2D4337' : 'transparent',
              color: mode === 'login' ? '#FCFDF9' : '#56655B',
              fontWeight: '600',
              fontSize: '0.88rem',
              cursor: 'pointer',
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setErrorMsg('');
            }}
            style={{
              padding: '0.55rem',
              borderRadius: '9999px',
              border: 'none',
              backgroundColor: mode === 'signup' ? '#2D4337' : 'transparent',
              color: mode === 'signup' ? '#FCFDF9' : '#56655B',
              fontWeight: '600',
              fontSize: '0.88rem',
              cursor: 'pointer',
            }}
          >
            Create Account
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {mode === 'signup' && (
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#56655B', marginBottom: '0.35rem' }}>
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your name"
                style={{
                  width: '100%',
                  padding: '0.78rem 1rem',
                  borderRadius: '12px',
                  border: '1px solid #C8D0BE',
                  backgroundColor: '#F4F5F0',
                  color: '#1F2D24',
                  fontSize: '0.92rem',
                  outline: 'none',
                }}
              />
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#56655B', marginBottom: '0.35rem' }}>
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              style={{
                width: '100%',
                padding: '0.78rem 1rem',
                borderRadius: '12px',
                border: '1px solid #C8D0BE',
                backgroundColor: '#F4F5F0',
                color: '#1F2D24',
                fontSize: '0.92rem',
                outline: 'none',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#56655B', marginBottom: '0.35rem' }}>
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              style={{
                width: '100%',
                padding: '0.78rem 1rem',
                borderRadius: '12px',
                border: '1px solid #C8D0BE',
                backgroundColor: '#F4F5F0',
                color: '#1F2D24',
                fontSize: '0.92rem',
                outline: 'none',
              }}
            />
          </div>

          {errorMsg && (
            <div
              style={{
                padding: '0.7rem 0.95rem',
                borderRadius: '12px',
                backgroundColor: '#FDF6F5',
                border: '1px solid #EAD5D1',
                color: '#A94438',
                fontSize: '0.84rem',
              }}
            >
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div
              style={{
                padding: '0.7rem 0.95rem',
                borderRadius: '12px',
                backgroundColor: '#E6EFE8',
                border: '1px solid #BDD1C2',
                color: '#2D4337',
                fontSize: '0.84rem',
              }}
            >
              {infoMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: '0.35rem',
              padding: '0.9rem',
              borderRadius: '9999px',
              border: 'none',
              background: loading ? '#D8DDD1' : 'linear-gradient(135deg, #2D4337 0%, #3A5445 100%)',
              color: loading ? '#7B877E' : '#FCFDF9',
              fontWeight: '700',
              fontSize: '0.95rem',
              cursor: loading ? 'not-allowed' : 'pointer',
              boxShadow: loading ? 'none' : '0 8px 20px -6px rgba(45, 67, 55, 0.4)',
            }}
          >
            {loading
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign In'
              : 'Create Free Account'}
          </button>
        </form>
      </div>
    </div>
  );
}