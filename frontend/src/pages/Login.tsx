import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Eye, EyeOff, AlertCircle, UserPlus, LogIn, Check } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { BrandLogo } from '../components/BrandLogo';

type Tab = 'login' | 'signup';

function getStrength(pwd: string) {
  if (!pwd) return null;
  if (pwd.length < 6) return { label: 'Too short', pct: 15, color: '#D98B8B' };
  if (pwd.length < 8) return { label: 'Weak', pct: 40, color: '#D9C39B' };
  const strong = /[A-Z]/.test(pwd) && /[0-9]/.test(pwd) && /[^A-Za-z0-9]/.test(pwd);
  const medium = /[A-Z]/.test(pwd) || /[0-9]/.test(pwd);
  if (strong) return { label: 'Strong', pct: 100, color: '#8DBB9B' };
  if (medium) return { label: 'Fair', pct: 65, color: '#A8D5B4' };
  return { label: 'Weak', pct: 40, color: '#D9C39B' };
}

function PasswordInput({
  id,
  value,
  onChange,
  placeholder,
  autoComplete,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoComplete?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="pwd-wrap">
      <input
        id={id}
        className="input-field"
        type={show ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder ?? '••••••••'}
        required
        autoComplete={autoComplete}
      />
      <button
        type="button"
        className="pwd-toggle"
        onClick={() => setShow((v) => !v)}
        aria-label={show ? 'Hide password' : 'Show password'}
      >
        {show ? <EyeOff size={15} /> : <Eye size={15} />}
      </button>
    </div>
  );
}

const LoginPage = () => {
  const { user, login, signup } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('login');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) navigate('/', { replace: true });
  }, [user, navigate]);

  const [error, setError] = useState<string | null>(null);
  const [lEmail, setLEmail] = useState('');
  const [lPwd, setLPwd] = useState('');

  const [sName, setSName] = useState('');
  const [sEmail, setSEmail] = useState('');
  const [sPwd, setSPwd] = useState('');
  const [sConfirm, setSConfirm] = useState('');

  const strength = getStrength(sPwd);
  const pwdMatch = sConfirm.length > 0 && sPwd === sConfirm;
  const pwdMismatch = sConfirm.length > 0 && sPwd !== sConfirm;

  const switchTab = (t: Tab) => {
    setTab(t);
    setError(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);
    setIsSubmitting(true);
    try {
      await login(lEmail, lPwd);
      navigate('/', { replace: true });
    } catch (err: unknown) {
      let msg = 'Login failed';
      if (axios.isAxiosError(err)) {
        msg = err.response?.data?.detail || err.message;
      } else if (err instanceof Error) {
        msg = err.message;
      }
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);
    if (sPwd !== sConfirm) {
      setError('Passwords do not match');
      return;
    }
    if (sPwd.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setIsSubmitting(true);
    try {
      await signup({ name: sName, email: sEmail, password: sPwd, confirm_password: sConfirm });
      navigate('/', { replace: true });
    } catch (err: unknown) {
      let msg = 'Sign up failed';
      if (axios.isAxiosError(err)) {
        msg = err.response?.data?.detail || err.message;
      } else if (err instanceof Error) {
        msg = err.message;
      }
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-root">
      <div className="auth-brand">
        <div className="planetary-horizon-upper" />
        <div className="auth-brand-content">
          <div className="auth-logo-wrap">
            <BrandLogo size="large" markVariant="app-icon" />
          </div>
          <h1>
            AI Incident <span className="hero-headline-accent">Investigator</span>
          </h1>
          <p>
            Connect your codebase, logs, and databases. Automatically correlate evidence
            and identify root causes for production incidents with verifiable citations.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span className="tag-chip selected-green">Evidence-First RAG</span>
            <span className="tag-chip selected-purple">LangGraph Reasoning</span>
            <span className="tag-chip">Multi-Tenant Isolation</span>
          </div>
        </div>
      </div>

      <div className="auth-form-side">
        <div className="auth-card">
          <div className="auth-header">
            <h3>{tab === 'login' ? 'Welcome back' : 'Create an account'}</h3>
            <p>{tab === 'login' ? 'Sign in to your Causely workspace' : 'Start investigating incidents'}</p>
          </div>

          {tab === 'login' && (
            <form onSubmit={handleLogin}>
              <div className="input-group">
                <label className="input-label" htmlFor="l-email">Email address</label>
                <input
                  id="l-email"
                  className="input-field"
                  type="email"
                  value={lEmail}
                  onChange={(e) => setLEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                />
              </div>

              <div className="input-group" style={{ marginBottom: 0 }}>
                <label className="input-label" htmlFor="l-pwd">Password</label>
                <PasswordInput
                  id="l-pwd"
                  value={lPwd}
                  onChange={setLPwd}
                  autoComplete="current-password"
                />
              </div>

              {error && (
                <div className="auth-error">
                  <AlertCircle size={14} />
                  {error}
                </div>
              )}

              <button type="submit" className="auth-submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <span className="auth-spinner" />
                ) : (
                  <>
                    <LogIn size={15} /> Sign In
                  </>
                )}
              </button>

              <p className="auth-switch">
                Don&apos;t have an account?{' '}
                <button type="button" className="auth-link" onClick={() => switchTab('signup')}>
                  Sign up
                </button>
              </p>
            </form>
          )}

          {tab === 'signup' && (
            <form onSubmit={handleSignup}>
              <div className="input-group">
                <label className="input-label" htmlFor="s-name">Full name</label>
                <input
                  id="s-name"
                  className="input-field"
                  type="text"
                  value={sName}
                  onChange={(e) => setSName(e.target.value)}
                  placeholder="Jane Doe"
                  required
                  autoComplete="name"
                />
              </div>

              <div className="input-group">
                <label className="input-label" htmlFor="s-email">Email address</label>
                <input
                  id="s-email"
                  className="input-field"
                  type="email"
                  value={sEmail}
                  onChange={(e) => setSEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                />
              </div>

              <div className="input-group">
                <label className="input-label" htmlFor="s-pwd">Password</label>
                <PasswordInput
                  id="s-pwd"
                  value={sPwd}
                  onChange={setSPwd}
                  placeholder="Min. 6 characters"
                  autoComplete="new-password"
                />
                {strength && (
                  <div className="auth-strength">
                    <div className="auth-strength-track">
                      <div
                        className="auth-strength-fill"
                        style={{ width: `${strength.pct}%`, background: strength.color }}
                      />
                    </div>
                    <span className="auth-strength-label" style={{ color: strength.color }}>
                      {strength.label}
                    </span>
                  </div>
                )}
              </div>

              <div className="input-group" style={{ marginBottom: 0 }}>
                <label className="input-label" htmlFor="s-confirm">Confirm password</label>
                <div className="pwd-wrap">
                  <PasswordInput
                    id="s-confirm"
                    value={sConfirm}
                    onChange={setSConfirm}
                    autoComplete="new-password"
                  />
                  {pwdMatch && (
                    <div className="auth-match-check">
                      <Check size={13} color="var(--accent)" />
                    </div>
                  )}
                </div>
                {pwdMismatch && <p className="auth-field-error">Passwords don&apos;t match</p>}
              </div>

              {error && (
                <div className="auth-error">
                  <AlertCircle size={14} />
                  {error}
                </div>
              )}

              <button type="submit" className="auth-submit" disabled={isSubmitting || pwdMismatch}>
                {isSubmitting ? (
                  <span className="auth-spinner" />
                ) : (
                  <>
                    <UserPlus size={15} /> Create Account
                  </>
                )}
              </button>

              <p className="auth-switch">
                Already have an account?{' '}
                <button type="button" className="auth-link" onClick={() => switchTab('login')}>
                  Sign in
                </button>
              </p>
            </form>
          )}
        </div>

        <p className="auth-footer">Causely — Evidence-first incident investigation</p>
      </div>
    </div>
  );
};

export default LoginPage;
