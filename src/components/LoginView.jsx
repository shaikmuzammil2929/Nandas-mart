import { useEffect, useRef, useState } from 'react';
import { Lock, Mail, Eye, EyeOff, ArrowRight, Sprout, ArrowLeft } from 'lucide-react';

const GOOGLE_CLIENT_ID =
  '144311201722-qoeq8b21imkgt5m5i817g2dnd18sigql.apps.googleusercontent.com';

function decodeJwtPayload(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => `%${(`00${c.charCodeAt(0).toString(16)}`).slice(-2)}`)
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

export default function LoginView({ onLogin, onBack, onShowToast }) {
  const [isPasswordLogin, setIsPasswordLogin] = useState(true);
  const [email, setEmail] = useState('farmer@nandasmart.in');
  const [password, setPassword] = useState('Nandas@123');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [obscurePassword, setObscurePassword] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const googleBtnRef = useRef(null);

  useEffect(() => {
    let attempts = 0;
    const initGoogle = () => {
      if (window.google?.accounts?.id && googleBtnRef.current) {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (response) => {
            const payload = decodeJwtPayload(response?.credential || '');
            if (payload?.email) {
              onLogin({
                name: payload.name || payload.email.split('@')[0],
                email: payload.email,
                avatar: payload.picture || '',
                provider: 'google',
              });
            }
          },
        });
        return true;
      }
      return false;
    };

    if (initGoogle()) return undefined;
    const timer = setInterval(() => {
      attempts += 1;
      if (initGoogle() || attempts > 15) {
        clearInterval(timer);
      }
    }, 300);
    return () => clearInterval(timer);
  }, [onLogin]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    if (isPasswordLogin) {
      onLogin({
        identifier: email.trim(),
        password: password.trim(),
        mode: 'password',
      });
    } else {
      if (!otpSent) {
        setOtpSent(true);
        setOtp('4829');
        onShowToast?.('OTP 4829 sent to your Email / Mobile!');
        return;
      }
      onLogin({
        identifier: email.trim(),
        otp: otp.trim(),
        mode: 'otp',
      });
    }
  };

  const handleGoogleClick = () => {
    if (window.google?.accounts?.id) {
      window.google.accounts.id.prompt();
    } else {
      onLogin({
        name: 'Ramesh Nanda',
        email: 'farmer@nandasmart.in',
        provider: 'google',
      });
    }
  };

  const handleCreateAccount = (e) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim()) return;
    setShowCreateModal(false);
    onLogin({
      name: regName.trim(),
      email: regEmail.trim(),
      phone: regPhone.trim() || '+91 98765 43210',
      provider: 'register',
    });
  };

  return (
    <div className="nm-login-screen">
      {/* Top Header Section (~32% height) */}
      <div className="nm-login-header">
        {onBack && (
          <button
            type="button"
            className="nm-login-back-btn"
            onClick={onBack}
            aria-label="Back to Home"
          >
            <ArrowLeft size={18} />
          </button>
        )}
        <img
          src="/images/login-header.png"
          alt="Nandas Mart — Agri Products | Soil & Plant Health | Farm Solutions"
          className="nm-login-header-img"
        />
        <div className="nm-login-wave" aria-hidden="true">
          <svg viewBox="0 0 400 32" preserveAspectRatio="none">
            <path
              d="M0,16 Q100,0 200,14 T400,10 L400,32 L0,32 Z"
              fill="#1B8A2F"
              opacity="0.9"
            />
            <path
              d="M0,22 Q110,6 210,18 T400,16 L400,32 L0,32 Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>
      </div>

      {/* Main Login Card Area (~68% height, ZERO scrolling) */}
      <div className="nm-login-body">
        <div className="nm-login-card">
          <div className="nm-login-leaf-top" aria-hidden="true">
            <Sprout size={22} color="#1B8A2F" strokeWidth={2.4} />
          </div>
          <h1 className="nm-login-title">Welcome Back</h1>
          <p className="nm-login-sub">Login to your Nandas Mart account</p>

          {/* Segmented Pill Toggle */}
          <div className="nm-login-toggle" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={isPasswordLogin}
              className={`nm-toggle-pill ${isPasswordLogin ? 'active' : ''}`}
              onClick={() => setIsPasswordLogin(true)}
            >
              <Lock size={14} />
              <span>Password Login</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isPasswordLogin}
              className={`nm-toggle-pill ${!isPasswordLogin ? 'active' : ''}`}
              onClick={() => setIsPasswordLogin(false)}
            >
              <Mail size={14} />
              <span>Login with OTP</span>
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="nm-login-form">
            <div className="nm-input-wrap">
              <Mail size={16} className="nm-input-icon" />
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="nm-input"
              />
            </div>

            {isPasswordLogin ? (
              <div className="nm-input-wrap">
                <Lock size={16} className="nm-input-icon" />
                <input
                  type={obscurePassword ? 'password' : 'text'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="nm-input nm-input-pw"
                />
                <button
                  type="button"
                  className="nm-eye-btn"
                  onClick={() => setObscurePassword((prev) => !prev)}
                  aria-label={obscurePassword ? 'Show password' : 'Hide password'}
                >
                  {obscurePassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            ) : (
              <div className="nm-input-wrap">
                <Lock size={16} className="nm-input-icon" />
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder={otpSent ? 'Enter 4-digit OTP (4829)' : 'Click Login to Send OTP'}
                  className="nm-input"
                />
              </div>
            )}

            <div className="nm-forgot-row">
              <button
                type="button"
                className="nm-forgot-link"
                onClick={() =>
                  onShowToast?.('Password reset link sent to your registered email!')
                }
              >
                Forgot Password?
              </button>
            </div>

            <button type="submit" className="nm-login-submit">
              <span>{isPasswordLogin ? 'Login' : otpSent ? 'Verify & Login' : 'Send OTP'}</span>
              <ArrowRight size={17} />
            </button>
          </form>

          {/* Divider */}
          <div className="nm-divider">
            <span />
            <em>Or continue with</em>
            <span />
          </div>

          {/* Google Button */}
          <div ref={googleBtnRef} style={{ display: 'none' }} />
          <button type="button" className="nm-google-btn" onClick={handleGoogleClick}>
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
              />
              <path
                fill="#4285F4"
                d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
              />
              <path
                fill="#FBBC05"
                d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
              />
              <path
                fill="#34A853"
                d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>
        </div>

        {/* Footer with soil mounds & saplings matching image copy 4.png */}
        <div className="nm-login-footer">
          <div className="nm-footer-center">
            <div className="nm-new-text">New to Nandas Mart?</div>
            <button
              type="button"
              className="nm-create-btn"
              onClick={() => setShowCreateModal(true)}
            >
              Create Account
            </button>
          </div>
        </div>
      </div>

      {/* Create Account Modal */}
      {showCreateModal && (
        <div className="modal-backdrop" onClick={() => setShowCreateModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 8px', color: '#0A4D1A', fontSize: 17, fontWeight: 800 }}>
              Create Nandas Mart Account
            </h3>
            <form onSubmit={handleCreateAccount} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input
                required
                className="addr-input"
                placeholder="Full Name"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
              />
              <input
                required
                type="email"
                className="addr-input"
                placeholder="Email Address"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
              />
              <input
                className="addr-input"
                placeholder="Mobile Number (+91 ...)"
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
              />
              <input
                required
                type="password"
                className="addr-input"
                placeholder="Create Password"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
              />
              <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setShowCreateModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="add-cart-btn" style={{ flex: 1, padding: '10px' }}>
                  Register &amp; Login
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
