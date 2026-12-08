import { useState } from 'react';
import { supabase } from '../supabaseClient';
import { MedLensMark } from '../../components/MedLensLogo';

export default function AuthPage({ onAuthSuccess, notice, returnTo = 'cabinet' }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setGoogleLoading(true);
    try {
      sessionStorage.setItem('sagerx_post_auth_page', returnTo);

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
          queryParams: {
            prompt: 'select_account',
          },
        },
      });

      if (error) throw error;
    } catch (err) {
      setErrorMsg(err.message || 'Could not open Google account chooser.');
      setGoogleLoading(false);
    }
  };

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
        <div style={{ textAlign: 'center', marginBottom: '1.6rem' }}>
          <div
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '18px',
              backgroundColor: '#F2F8F4',
              border: '1px solid #CFE3D5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 0.95rem auto',
              boxShadow: '0 8px 20px -10px rgba(29, 49, 37, 0.2)',
            }}
          >
            <MedLensMark size={40} />
          </div>
          <h1 style={{ margin: '0 0 0.35rem 0', fontSize: '1.5rem', fontWeight: '800', color: '#1F2D24' }}>
            {mode === 'login' ? 'Welcome back to MedLens' : 'Create your MedLens account'}
          </h1>
          <p style={{ margin: 0, fontSize: '0.9rem', color: '#56655B' }}>
            Choose an account from your device or sign in with email.
          </p>
        </div>

        {/* Contextual Notice */}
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

        {/* PRIMARY ONE-CLICK GOOGLE ACCOUNT PICKER */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={googleLoading || loading}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.75rem',
            padding: '0.85rem 1.1rem',
            borderRadius: '9999px',
            border: '1.5px solid #C8D0BE',
            backgroundColor: '#FFFFFF',
            color: '#1F2D24',
            fontWeight: '600',
            fontSize: '0.94rem',
            cursor: googleLoading || loading ? 'not-allowed' : 'pointer',
            boxShadow: '0 4px 12px -4px rgba(31, 45, 36, 0.08)',
            transition: 'background 0.15s ease',
          }}
        >
          <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
          </svg>
          <span>{googleLoading ? 'Opening Google Accounts...' : 'Continue with Google'}</span>
        </button>

        {/* Divider */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            margin: '1.35rem 0',
            color: '#8B988F',
            fontSize: '0.78rem',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
          }}
        >
          <span style={{ flex: 1, height: '1px', backgroundColor: '#DCE1D5' }} />
          <span>or with email</span>
          <span style={{ flex: 1, height: '1px', backgroundColor: '#DCE1D5' }} />
        </div>

        {/* Mode Switcher */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0.4rem',
            padding: '0.3rem',
            borderRadius: '9999px',
            backgroundColor: '#EEF0E8',
            marginBottom: '1.25rem',
          }}
        >
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg('');
            }}
            style={{
              padding: '0.5rem',
              borderRadius: '9999px',
              border: 'none',
              backgroundColor: mode === 'login' ? '#2D4337' : 'transparent',
              color: mode === 'login' ? '#FCFDF9' : '#56655B',
              fontWeight: '600',
              fontSize: '0.86rem',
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
              padding: '0.5rem',
              borderRadius: '9999px',
              border: 'none',
              backgroundColor: mode === 'signup' ? '#2D4337' : 'transparent',
              color: mode === 'signup' ? '#FCFDF9' : '#56655B',
              fontWeight: '600',
              fontSize: '0.86rem',
              cursor: 'pointer',
            }}
          >
            Create Account
          </button>
        </div>

        {/* Manual Email Fallback Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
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
                  padding: '0.75rem 1rem',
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
                padding: '0.75rem 1rem',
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
                padding: '0.75rem 1rem',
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
            disabled={loading || googleLoading}
            style={{
              marginTop: '0.25rem',
              padding: '0.88rem',
              borderRadius: '9999px',
              border: 'none',
              background: loading ? '#D8DDD1' : 'linear-gradient(135deg, #2D4337 0%, #3A5445 100%)',
              color: loading ? '#7B877E' : '#FCFDF9',
              fontWeight: '700',
              fontSize: '0.94rem',
              cursor: loading ? 'not-allowed' : 'pointer',
              boxShadow: loading ? 'none' : '0 8px 20px -6px rgba(45, 67, 55, 0.4)',
            }}
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Free Account'}
          </button>
        </form>
      </div>
    </div>
  );
}