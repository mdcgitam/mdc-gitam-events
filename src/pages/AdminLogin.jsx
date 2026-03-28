import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const navigate = useNavigate();

  const login = () => {
    setError("");
    if (!password) {
      setError("Please enter the admin password.");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      if (password === "admin123") {
        localStorage.setItem("isAdmin", "true");
        navigate("/dashboard");
      } else {
        setError("Incorrect password. Please try again.");
        setLoading(false);
      }
    }, 800);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") login();
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');

        .al-root {
          min-height: 100vh;
          display: flex;
          font-family: 'DM Sans', sans-serif;
          background: #050F2E;
          position: relative;
          overflow: hidden;
        }

        .al-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          pointer-events: none;
        }
        .al-orb-1 {
          width: 600px; height: 600px;
          background: radial-gradient(circle, rgba(51,78,172,0.35) 0%, transparent 70%);
          top: -200px; left: -150px;
          animation: orbFloat 8s ease-in-out infinite;
        }
        .al-orb-2 {
          width: 400px; height: 400px;
          background: radial-gradient(circle, rgba(112,150,209,0.2) 0%, transparent 70%);
          bottom: -100px; right: -100px;
          animation: orbFloat 10s ease-in-out infinite reverse;
        }
        .al-orb-3 {
          width: 300px; height: 300px;
          background: radial-gradient(circle, rgba(79,111,232,0.15) 0%, transparent 70%);
          top: 50%; left: 35%;
          animation: orbFloat 6s ease-in-out infinite;
        }

        @keyframes orbFloat {
          0%, 100% { transform: translateY(0px) scale(1); }
          50%       { transform: translateY(-30px) scale(1.05); }
        }

        .al-left {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 80px;
          position: relative;
          z-index: 1;
        }

        .al-tag {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(51,78,172,0.2);
          border: 1px solid rgba(112,150,209,0.3);
          border-radius: 999px;
          padding: 6px 16px;
          margin-bottom: 32px;
          width: fit-content;
        }

        .al-tag-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: #7096D1;
          animation: dotPulse 2s ease-in-out infinite;
        }

        @keyframes dotPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.5; transform: scale(0.8); }
        }

        .al-tag-text {
          font-size: 12px;
          font-weight: 500;
          color: #7096D1;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .al-brand {
          font-family: 'Outfit', sans-serif;
          font-size: 36px;
          font-weight: 700;
          line-height: 1.1;
          margin-bottom: 20px;
          background: linear-gradient(135deg, #ffffff 0%, #A8C4FF 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .al-brand span {
          background: linear-gradient(135deg, #4F6FE8 0%, #7096D1 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .al-desc {
          font-size: 16px;
          color: rgba(160, 180, 216, 0.8);
          line-height: 1.7;
          max-width: 380px;
          font-weight: 300;
        }

        .al-stats {
          display: flex;
          gap: 40px;
          margin-top: 56px;
        }

        .al-stat-num {
          font-family: 'Outfit', sans-serif;
          font-size: 28px;
          font-weight: 700;
          color: #fff;
        }

        .al-stat-label {
          font-size: 13px;
          color: rgba(112,150,209,0.8);
          margin-top: 2px;
        }

        .al-vdivider {
          width: 1px;
          background: rgba(112,150,209,0.15);
          align-self: stretch;
        }

        .al-right {
          width: 480px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px;
          position: relative;
          z-index: 1;
        }

        .al-card {
          width: 100%;
          background: rgba(255,255,255,0.04);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 24px;
          padding: 48px 40px;
          animation: cardIn 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) both;
        }

        @keyframes cardIn {
          from { opacity: 0; transform: translateY(30px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }

        .al-card-icon {
          width: 52px; height: 52px;
          background: linear-gradient(135deg, #334EAC, #4F6FE8);
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 28px;
          box-shadow: 0 8px 24px rgba(51,78,172,0.4);
        }

        .al-card-title {
          font-family: 'Outfit', sans-serif;
          font-size: 28px;
          font-weight: 800;
          color: #fff;
          margin-bottom: 8px;
        }

        .al-card-sub {
          font-size: 14px;
          color: rgba(112,150,209,0.8);
          margin-bottom: 36px;
          font-weight: 400;
        }

        .al-field-label {
          display: block;
          font-size: 11px;
          font-weight: 600;
          color: #7096D1;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          margin-bottom: 8px;
        }

        .al-input-wrap {
          position: relative;
          margin-bottom: 8px;
        }

        .al-input-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: rgba(112,150,209,0.6);
          pointer-events: none;
          display: flex;
        }

        .al-input-toggle {
          position: absolute;
          right: 14px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: rgba(112,150,209,0.6);
          cursor: pointer;
          padding: 4px;
          display: flex;
          align-items: center;
          transition: color 0.2s;
        }
        .al-input-toggle:hover { color: #7096D1; }

        .al-input {
          width: 100%;
          background: rgba(255,255,255,0.05);
          border: 1.5px solid rgba(255,255,255,0.08);
          border-radius: 12px;
          padding: 14px 48px;
          font-size: 15px;
          font-family: 'DM Sans', sans-serif;
          color: #fff;
          outline: none;
          transition: all 0.25s ease;
        }

        .al-input::placeholder { color: rgba(112,150,209,0.4); }

        .al-input:focus {
          border-color: rgba(51,78,172,0.8);
          background: rgba(255,255,255,0.07);
          box-shadow: 0 0 0 4px rgba(51,78,172,0.15), 0 0 20px rgba(51,78,172,0.1);
        }

        .al-error {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: #F87171;
          margin: 8px 0 16px;
          padding: 10px 14px;
          background: rgba(248,113,113,0.1);
          border: 1px solid rgba(248,113,113,0.2);
          border-radius: 10px;
          animation: shake 0.3s ease;
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25%       { transform: translateX(-6px); }
          75%       { transform: translateX(6px); }
        }

        .al-btn {
          width: 100%;
          padding: 15px;
          background: linear-gradient(135deg, #334EAC 0%, #4F6FE8 100%);
          color: white;
          border: none;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 600;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          margin-top: 24px;
          position: relative;
          overflow: hidden;
          transition: all 0.3s ease;
          box-shadow: 0 4px 20px rgba(51,78,172,0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .al-btn::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, #4F6FE8, #334EAC);
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .al-btn:hover:not(:disabled)::before { opacity: 1; }
        .al-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 36px rgba(51,78,172,0.55);
        }
        .al-btn:active:not(:disabled) { transform: translateY(0); }
        .al-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .al-btn > * { position: relative; z-index: 1; }

        .al-spinner {
          width: 18px; height: 18px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        .al-footer {
          margin-top: 28px;
          padding-top: 24px;
          border-top: 1px solid rgba(255,255,255,0.06);
          text-align: center;
          font-size: 12px;
          color: rgba(112,150,209,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .al-footer-dot {
          width: 4px; height: 4px;
          border-radius: 50%;
          background: rgba(112,150,209,0.3);
        }

        .al-mobile-back {
          display: none;
          align-items: center;
          gap: 6px;
          background: none;
          border: none;
          color: rgba(255,255,255,0.6);
          font-family: 'Outfit', sans-serif;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          margin-bottom: 20px;
          padding: 0;
        }

        @media (max-width: 768px) {
          .al-left { display: none; }
          .al-right { width: 100%; padding: 32px 20px; justify-content: center; flex-direction: column; align-items: center; }
          .al-card { padding: 32px 24px; width: 100%; max-width: 420px; }
          .al-card-title { font-size: 22px; }
          .al-mobile-back { display: flex; }
        }

        @media (max-width: 480px) {
          .al-right { padding: 24px 16px; }
          .al-card { padding: 28px 20px; border-radius: 20px; }
          .al-stats { gap: 12px; }
          .al-stat-num { font-size: 20px; }
        }
      `}</style>

      <div className="al-root">
        <div className="al-orb al-orb-1" />
        <div className="al-orb al-orb-2" />
        <div className="al-orb al-orb-3" />

        {/* Left branding panel */}
        <div className="al-left">
          <h1 className="al-brand">MDC <span>Event System</span></h1>

          <p className="al-desc">
            Manage Meta Developers Communities events, registrations,
            QR attendance and announcements, all in one place.
          </p>
        </div>

        {/* Right login card */}
        <div className="al-right">
          <button
            onClick={() => navigate("/")}
            className="al-mobile-back"
          >
            ← Back to Home
          </button>
          <div className="al-card">
            <h2 className="al-card-title">Admin Portal</h2>
            <p className="al-card-sub">Sign in to access the admin dashboard</p>

            <label className="al-field-label">Password</label>
            <div className="al-input-wrap">
              <span className="al-input-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
              </span>
              <input
                className="al-input"
                type={showPass ? "text" : "password"}
                placeholder="Enter admin password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(""); }}
                onKeyDown={handleKeyDown}
                autoFocus
              />
              <button className="al-input-toggle" onClick={() => setShowPass(!showPass)} tabIndex={-1}>
                {showPass ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                    <line x1="1" y1="1" x2="23" y2="23"/>
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                    <circle cx="12" cy="12" r="3"/>
                  </svg>
                )}
              </button>
            </div>

            {error && (
              <div className="al-error">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                {error}
              </div>
            )}

            <button className="al-btn" onClick={login} disabled={loading}>
              {loading
                ? <><div className="al-spinner" /><span>Verifying...</span></>
                : <span>Sign In to Dashboard →</span>
              }
            </button>

            <div className="al-footer">
              <div className="al-footer-dot" />
              <span>Restricted to authorized administrators only</span>
              <div className="al-footer-dot" />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}