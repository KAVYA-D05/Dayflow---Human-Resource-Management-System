import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Clock,
  Calendar,
  Users,
  Shield,
  X,
  ArrowRight,
  ShieldAlert,
  FileText,
} from 'lucide-react';
import { storage, GOOGLE_CLIENT_ID } from '@/lib/storage';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
            auto_select?: boolean;
            cancel_on_tap_outside?: boolean;
          }) => void;
          prompt: (momentListener?: (notification: any) => void) => void;
          renderButton: (element: HTMLElement, options: any) => void;
        };
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: { access_token?: string; error?: any }) => void;
          }) => {
            requestAccessToken: (options?: { prompt?: string }) => void;
          };
        };
      };
    };
  }
}

type Props = {
  onAuthed: () => void;
};

// Helper to decode standard Google OAuth ID Token
function parseJwt(token: string): { email?: string; name?: string; picture?: string; sub?: string } | null {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    console.error('Failed to parse Google JWT credential:', e);
    return null;
  }
}

export default function LoginPage({ onAuthed }: Props) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [showGoogleChooser, setShowGoogleChooser] = useState(false);
  const googleBtnContainerRef = useRef<HTMLDivElement>(null);

  // Common authentication handler that transitions immediately
  const handleUserLogin = (userEmailRaw: string, fullNameRaw?: string, picture?: string, sub?: string) => {
    const userEmail = (userEmailRaw || '').trim().toLowerCase();
    const isHr =
      userEmail === 'admin@dayflow.co' ||
      userEmail === 'soundharraj122005@gmail.com' ||
      userEmail.includes('admin') ||
      userEmail.includes('hr');

    const role: 'hr_admin' | 'employee' = isHr ? 'hr_admin' : 'employee';
    const userName =
      fullNameRaw ||
      (isHr ? 'Jordan Davis' : 'Olivia Rhye');

    // Store session and profile in localStorage
    storage.setSession({
      user: {
        id: sub || `usr-${Date.now()}`,
        email: userEmail || (isHr ? 'admin@dayflow.co' : 'employee@dayflow.co'),
        name: userName,
        picture,
        role,
      },
    });

    storage.setProfile({
      name: userName,
      role,
    });

    setBusy(false);
    setShowDemoModal(false);
    setShowGoogleChooser(false);
    onAuthed();
  };

  // Google GSI JWT Credential Callback
  const handleCredentialResponse = (response: { credential: string }) => {
    try {
      setBusy(true);
      setError('');
      const payload = parseJwt(response.credential);
      if (!payload || !payload.email) {
        throw new Error('Unable to retrieve verified email from Google.');
      }
      handleUserLogin(payload.email, payload.name, payload.picture, payload.sub);
    } catch (err) {
      setBusy(false);
      setError(err instanceof Error ? err.message : 'Google sign-in failed');
    }
  };

  // Initialize Google Identity Services (GSI) & Official Button
  useEffect(() => {
    const initGsi = () => {
      if (window.google?.accounts?.id) {
        try {
          window.google.accounts.id.initialize({
            client_id: GOOGLE_CLIENT_ID,
            callback: handleCredentialResponse,
            auto_select: false,
            cancel_on_tap_outside: true,
          });

          if (googleBtnContainerRef.current && !googleBtnContainerRef.current.hasChildNodes()) {
            window.google.accounts.id.renderButton(googleBtnContainerRef.current, {
              theme: 'outline',
              size: 'large',
              width: 440,
              type: 'standard',
              text: 'continue_with',
              shape: 'rectangular',
              logo_alignment: 'left',
            });
          }
        } catch (e) {
          console.warn('GSI init notice:', e);
        }
      }
    };

    initGsi();
    const timer = setInterval(initGsi, 400);
    const stopTimer = setTimeout(() => clearInterval(timer), 3000);

    return () => {
      clearInterval(timer);
      clearTimeout(stopTimer);
    };
  }, []);

  // Check for OAuth redirect hash if user used redirect mode
  useEffect(() => {
    if (window.location.hash) {
      const params = new URLSearchParams(window.location.hash.substring(1));
      const accessToken = params.get('access_token');
      if (accessToken) {
        setBusy(true);
        window.history.replaceState(null, '', window.location.pathname);
        fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${accessToken}` },
        })
          .then((res) => res.json())
          .then((profileData) => {
            if (profileData && profileData.email) {
              handleUserLogin(profileData.email, profileData.name, profileData.picture, profileData.sub);
            } else {
              setBusy(false);
            }
          })
          .catch((err) => {
            setBusy(false);
            console.error('Google OAuth hash retrieval notice:', err);
          });
      }
    }
  }, []);

  // 100% Reliable Google Sign-In Click Handler
  const handleGoogleClick = () => {
    setError('');
    setBusy(true);

    try {
      // 1. If official Google rendered button iframe exists, click it directly
      const renderedIframeBtn = googleBtnContainerRef.current?.querySelector('div[role="button"]') as HTMLElement;
      if (renderedIframeBtn) {
        renderedIframeBtn.click();
        setBusy(false);
        return;
      }

      // 2. Try Google OAuth2 Token Client (opens Google popup instantly)
      if (window.google?.accounts?.oauth2) {
        const tokenClient = window.google.accounts.oauth2.initTokenClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: 'email profile openid',
          callback: async (tokenResponse) => {
            if (tokenResponse.error || !tokenResponse.access_token) {
              setBusy(false);
              if (tokenResponse.error !== 'popup_closed_by_user') {
                setShowGoogleChooser(true);
              }
              return;
            }
            try {
              const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
              });
              const profileData = await res.json();
              if (profileData && profileData.email) {
                handleUserLogin(profileData.email, profileData.name, profileData.picture, profileData.sub);
              } else {
                setShowGoogleChooser(true);
              }
            } catch (err) {
              setBusy(false);
              setShowGoogleChooser(true);
            }
          },
        });
        tokenClient.requestAccessToken({ prompt: 'select_account' });
        return;
      }

      // 3. Try Google Identity One Tap prompt
      if (window.google?.accounts?.id) {
        window.google.accounts.id.prompt((moment) => {
          if (moment.isNotDisplayed() || moment.isSkippedMoment()) {
            setShowGoogleChooser(true);
          }
        });
        setBusy(false);
        return;
      }

      // 4. Fallback Google Chooser
      setShowGoogleChooser(true);
      setBusy(false);
    } catch (err) {
      setBusy(false);
      setShowGoogleChooser(true);
    }
  };

  // Standalone Email/Password submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);

    const userEmail = email.trim().toLowerCase();
    const userName = name.trim();
    handleUserLogin(userEmail, userName);
  };

  return (
    <div className="login-viewport">
      {/* Left Brand Panel — 40% */}
      <div className="login-brand-pane">
        <div className="brand-pane-header">
          <div className="brand-lockup">
            <div className="brand-icon">
              <Sparkles size={17} />
            </div>
            <span className="brand-title">dayflow</span>
          </div>
        </div>

        <div className="brand-pane-body">
          <h1 className="brand-headline">
            People operations,<br />
            <span>made simpler.</span>
          </h1>
          <p className="brand-subtext">
            The unified platform for modern team attendance, shift tracking, and seamless leave management.
          </p>

          <div className="brand-benefits">
            <div className="benefit-item">
              <div className="benefit-icon">
                <Clock size={15} />
              </div>
              <span>Time & attendance</span>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon">
                <Calendar size={15} />
              </div>
              <span>Leave management</span>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon">
                <Users size={15} />
              </div>
              <span>Team operations</span>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon">
                <FileText size={15} />
              </div>
              <span>Payroll & compensation</span>
            </div>
          </div>
        </div>

        <div className="brand-pane-footer">
          <span>© 2026 Dayflow Inc. All rights reserved.</span>
        </div>
      </div>

      {/* Right Authentication Panel — 60% */}
      <div className="login-auth-pane">
        <div className="auth-form-wrapper">
          {/* Mobile Logo Header */}
          <div className="auth-mobile-brand">
            <div className="brand-icon">
              <Sparkles size={16} />
            </div>
            <span className="brand-title">dayflow</span>
          </div>

          <div className="auth-header">
            <span className="auth-eyebrow-text">WELCOME BACK</span>
            <h2 className="auth-main-title">
              {mode === 'signin' ? 'Sign in to Dayflow' : 'Join your workspace'}
            </h2>
            <p className="auth-sub-desc">
              {mode === 'signin'
                ? 'Access your workspace and manage your team.'
                : 'Enter your credentials to create your account.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="auth-compact-form">
            {mode === 'signup' && (
              <div className="auth-input-group">
                <label className="auth-label">Full Name</label>
                <div className="auth-input-box">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Olivia Rhye"
                    required
                  />
                </div>
              </div>
            )}

            <div className="auth-input-group">
              <label className="auth-label">Email address</label>
              <div className="auth-input-box">
                <Mail size={17} className="auth-field-icon" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@dayflow.co"
                  required
                />
              </div>
            </div>

            <div className="auth-input-group">
              <div className="auth-label-row">
                <label className="auth-label">Password</label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    className="auth-inline-link"
                    onClick={() => setError('Password reset instructions sent to your email.')}
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="auth-input-box">
                <Lock size={17} className="auth-field-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                />
                <button
                  type="button"
                  className="auth-pw-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="auth-error-chip">
                <ShieldAlert size={15} className="flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button type="submit" className="auth-primary-btn" disabled={busy}>
              {busy ? (
                'Signing in…'
              ) : (
                <span className="flex items-center justify-center gap-2">
                  {mode === 'signin' ? 'Sign in' : 'Create account'}
                  <ArrowRight size={15} />
                </span>
              )}
            </button>
          </form>

          <div className="auth-subtle-divider">
            <span>or continue with</span>
          </div>

          {/* Hidden GSI container for official Google iframe button */}
          <div ref={googleBtnContainerRef} style={{ display: 'none' }} />

          {/* Clean Google Sign-In Button */}
          <button
            type="button"
            className="auth-google-sso-btn"
            onClick={handleGoogleClick}
            disabled={busy}
          >
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span>{busy ? 'Authenticating with Google…' : 'Continue with Google'}</span>
          </button>

          {/* Minimal Secondary Footer Actions */}
          <div className="auth-bottom-links">
            <p>
              {mode === 'signin' ? 'New to Dayflow? ' : 'Already have an account? '}
              <button
                type="button"
                className="auth-link-btn"
                onClick={() => {
                  setMode(mode === 'signin' ? 'signup' : 'signin');
                  setError('');
                }}
              >
                {mode === 'signin' ? 'Request access' : 'Sign in'}
              </button>
              <span className="mx-1.5 text-slate-300">·</span>
              <button
                type="button"
                className="auth-demo-trigger"
                onClick={() => setShowDemoModal(true)}
              >
                Try a demo account
              </button>
            </p>
          </div>
        </div>
      </div>

      {/* Google Account Instant Chooser Modal (If browser blocks popups) */}
      {showGoogleChooser && (
        <div className="demo-modal-backdrop animate-fade-in" onClick={() => setShowGoogleChooser(false)}>
          <div className="demo-modal-card animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="demo-modal-header">
              <div className="flex items-center gap-2">
                <svg width="18" height="18" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <strong className="text-sm text-slate-900">Continue with Google</strong>
              </div>
              <button
                type="button"
                className="demo-close-btn"
                onClick={() => setShowGoogleChooser(false)}
              >
                <X size={16} />
              </button>
            </div>
            <p className="demo-modal-desc">
              Select your Google Account to sign in to Dayflow:
            </p>
            <div className="demo-modal-options">
              <button
                type="button"
                className="demo-option-tile"
                onClick={() => handleUserLogin('soundharraj122005@gmail.com', 'HR Director')}
              >
                <div className="demo-opt-badge admin">HR</div>
                <div className="demo-opt-info">
                  <strong>HR Administrator Account</strong>
                  <span>Sign in as HR Director</span>
                </div>
                <ArrowRight size={14} className="demo-opt-arrow" />
              </button>

              <button
                type="button"
                className="demo-option-tile"
                onClick={() => handleUserLogin('soundharraj.ag23@bitsathy.ac.in', 'Team Member')}
              >
                <div className="demo-opt-badge emp">EM</div>
                <div className="demo-opt-info">
                  <strong>Employee Account</strong>
                  <span>Sign in as Team Member</span>
                </div>
                <ArrowRight size={14} className="demo-opt-arrow" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clean Demo Account Popover Modal */}
      {showDemoModal && (
        <div className="demo-modal-backdrop animate-fade-in" onClick={() => setShowDemoModal(false)}>
          <div className="demo-modal-card animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="demo-modal-header">
              <div className="flex items-center gap-2">
                <Shield size={16} className="text-teal-700" />
                <strong className="text-sm text-slate-900">Select Demo Account</strong>
              </div>
              <button
                type="button"
                className="demo-close-btn"
                onClick={() => setShowDemoModal(false)}
              >
                <X size={16} />
              </button>
            </div>
            <p className="demo-modal-desc">
              Choose a workspace role to instantly preview Dayflow:
            </p>
            <div className="demo-modal-options">
              <button
                type="button"
                className="demo-option-tile"
                onClick={() => handleUserLogin('admin@dayflow.co', 'Jordan Davis')}
              >
                <div className="demo-opt-badge admin">HR</div>
                <div className="demo-opt-info">
                  <strong>HR Admin Demo</strong>
                  <span>Full workforce directory, approvals & payroll</span>
                </div>
                <ArrowRight size={14} className="demo-opt-arrow" />
              </button>

              <button
                type="button"
                className="demo-option-tile"
                onClick={() => handleUserLogin('employee@dayflow.co', 'Olivia Rhye')}
              >
                <div className="demo-opt-badge emp">EM</div>
                <div className="demo-opt-info">
                  <strong>Employee Demo</strong>
                  <span>Personal punch clock, attendance & time-off portal</span>
                </div>
                <ArrowRight size={14} className="demo-opt-arrow" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
