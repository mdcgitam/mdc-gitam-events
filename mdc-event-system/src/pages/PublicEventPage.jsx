import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";

export default function PublicEventPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [navVisible, setNavVisible] = useState(true);
  const [lastScroll, setLastScroll] = useState(0);

  useEffect(() => {
    const fetchEvent = async () => {
      const snap = await getDoc(doc(db, "events", eventId));
      if (snap.exists()) setEvent(snap.data());
    };
    fetchEvent();
  }, [eventId]);

  useEffect(() => {
    const handleScroll = () => {
      const current = window.scrollY;
      if (current < 80) { setNavVisible(true); }
      else if (current > lastScroll) { setNavVisible(false); }
      else { setNavVisible(true); }
      setLastScroll(current);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScroll]);

  if (!event) return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
        .pep-loading {
          min-height: 100vh; background: #E7F1FF;
          display: flex; align-items: center; justify-content: center;
          font-family: 'DM Sans', sans-serif;
        }
        .pep-spinner {
          width: 44px; height: 44px;
          border: 3px solid #D0E3FF;
          border-top-color: #334EAC;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          margin: 0 auto 14px;
        }
        .pep-loading-text { font-size: 14px; color: #7096D1; text-align: center; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
      <div className="pep-loading">
        <div>
          <div className="pep-spinner" />
          <p className="pep-loading-text">Loading event...</p>
        </div>
      </div>
    </>
  );

  const formatTime = (t) => {
    if (!t) return "";
    const [h, m] = t.split(":");
    const hour = parseInt(h);
    const ampm = hour >= 12 ? "PM" : "AM";
    return `${hour % 12 || 12}:${m} ${ampm}`;
  };

  const formatDate = (d) => {
    if (!d) return "";
    const p = d.split("-");
    return p.length === 3 ? `${p[2]}-${p[1]}-${p[0]}` : d;
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .pep-root {
          min-height: 100vh;
          background: #E7F1FF;
          font-family: 'DM Sans', sans-serif;
          color: #081F5C;
        }

        /* ── NAVBAR ── */
        .pep-nav {
          position: fixed;
          top: 0; left: 0; right: 0;
          z-index: 100;
          height: 64px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 48px;
          background: rgba(8,31,92,0.85);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255,255,255,0.07);
          transition: transform 0.35s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.35s ease;
        }

        .pep-nav.hidden {
          transform: translateY(-100%);
          box-shadow: none;
        }

        .pep-nav.scrolled {
          box-shadow: 0 4px 24px rgba(8, 31, 92, 0.3);
        }

        .pep-nav-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          transition: opacity 0.2s;
        }

        .pep-nav-logo:hover { opacity: 0.75; }

        .pep-nav-logo-mark {
          width: 32px; height: 32px;
          background: linear-gradient(135deg, #334EAC, #4F6FE8);
          border-radius: 9px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .pep-nav-logo-text {
          font-family: 'Outfit', sans-serif;
          font-size: 16px;
          font-weight: 700;
          color: #fff;
        }

        .pep-nav-logo-text span { color: #7096D1; }

        .pep-nav-back {
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 13px;
          font-weight: 500;
          color: rgba(255,255,255,0.6);
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 9px;
          padding: 8px 16px;
          cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.2s ease;
        }

        .pep-nav-back:hover {
          background: rgba(255,255,255,0.1);
          color: #fff;
        }

        /* ── HERO ── */
        .pep-hero {
          position: relative;
          height: 480px;
          overflow: hidden;
          margin-top: 64px;
        }

        .pep-hero-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .pep-hero-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            to bottom,
            rgba(8,31,92,0.2) 0%,
            rgba(8,31,92,0.5) 50%,
            rgba(8,31,92,0.92) 100%
          );
        }

        .pep-hero-content {
          position: absolute;
          bottom: 0; left: 0; right: 0;
          padding: 40px 60px;
        }

        .pep-hero-pill {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          background: rgba(255,255,255,0.1);
          border: 1px solid rgba(255,255,255,0.2);
          border-radius: 999px;
          padding: 5px 14px;
          margin-bottom: 16px;
        }

        .pep-hero-pill-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: #A8C4FF;
          animation: dotPulse 2s ease-in-out infinite;
        }

        @keyframes dotPulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.4; }
        }

        .pep-hero-pill-text {
          font-size: 12px;
          font-weight: 500;
          color: rgba(255,255,255,0.8);
          letter-spacing: 0.05em;
        }

        .pep-hero-title {
          font-family: 'Outfit', sans-serif;
          font-size: clamp(28px, 4vw, 48px);
          font-weight: 800;
          color: #fff;
          line-height: 1.1;
          max-width: 700px;
          animation: fadeUp 0.5s ease both;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        /* ── BODY ── */
        .pep-body {
          max-width: 1100px;
          margin: 0 auto;
          padding: 48px 48px 80px;
          display: grid;
          grid-template-columns: 1fr 360px;
          gap: 32px;
          align-items: start;
        }

        /* ── LEFT CONTENT ── */
        .pep-left {}

        .pep-section-label {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: #7096D1;
          margin-bottom: 10px;
          font-family: 'Outfit', sans-serif;
        }

        .pep-section-title {
          font-family: 'Outfit', sans-serif;
          font-size: 20px;
          font-weight: 700;
          color: #081F5C;
          margin-bottom: 16px;
        }

        .pep-description {
          font-size: 15px;
          color: #334EAC;
          line-height: 1.8;
          font-weight: 400;
          background: #F8FCFF;
          border: 1px solid #D0E3FF;
          border-radius: 16px;
          padding: 24px;
          margin-bottom: 32px;
        }

        /* Details grid */
        .pep-details-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin-bottom: 32px;
        }

        .pep-detail-card {
          background: #F8FCFF;
          border: 1px solid #D0E3FF;
          border-radius: 16px;
          padding: 20px;
          display: flex;
          align-items: flex-start;
          gap: 14px;
          transition: all 0.25s ease;
        }

        .pep-detail-card:hover {
          border-color: #7096D1;
          box-shadow: 0 6px 20px rgba(8,31,92,0.07);
          transform: translateY(-2px);
        }

        .pep-detail-icon {
          width: 40px; height: 40px;
          border-radius: 12px;
          background: #E7F1FF;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          flex-shrink: 0;
        }

        .pep-detail-label {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #7096D1;
          margin-bottom: 4px;
          font-family: 'Outfit', sans-serif;
        }

        .pep-detail-value {
          font-size: 14px;
          font-weight: 600;
          color: #081F5C;
          line-height: 1.4;
        }

        /* ── RIGHT SIDEBAR ── */
        .pep-sidebar {
          position: sticky;
          top: 88px;
        }

        .pep-register-card {
          background: #F8FCFF;
          border: 1px solid #D0E3FF;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 8px 32px rgba(8,31,92,0.08);
        }

        .pep-register-card-top {
          background: linear-gradient(135deg, #081F5C, #334EAC);
          padding: 28px 28px 24px;
        }

        .pep-register-card-label {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.5);
          margin-bottom: 6px;
          font-family: 'Outfit', sans-serif;
        }

        .pep-register-card-title {
          font-family: 'Outfit', sans-serif;
          font-size: 20px;
          font-weight: 800;
          color: #fff;
          margin-bottom: 4px;
        }

        .pep-register-card-sub {
          font-size: 13px;
          color: rgba(255,255,255,0.5);
        }

        .pep-register-card-body {
          padding: 24px 28px 28px;
        }

        /* Mini info list inside card */
        .pep-card-info {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 24px;
        }

        .pep-card-info-row {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 13px;
          color: #334EAC;
          font-weight: 500;
        }

        .pep-card-info-icon {
          width: 30px; height: 30px;
          background: #E7F1FF;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          flex-shrink: 0;
        }

        .pep-deadline-box {
          background: #E7F1FF;
          border: 1px solid #D0E3FF;
          border-radius: 12px;
          padding: 12px 16px;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .pep-deadline-label {
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #7096D1;
          margin-bottom: 2px;
          font-family: 'Outfit', sans-serif;
        }

        .pep-deadline-val {
          font-size: 13px;
          font-weight: 600;
          color: #081F5C;
        }

        .pep-register-btn {
          width: 100%;
          padding: 15px;
          background: linear-gradient(135deg, #334EAC, #4F6FE8);
          color: #fff;
          border: none;
          border-radius: 14px;
          font-size: 15px;
          font-weight: 700;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 6px 20px rgba(51,78,172,0.35);
          position: relative;
          overflow: hidden;
          letter-spacing: 0.02em;
        }

        .pep-register-btn::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, #081F5C, #334EAC);
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .pep-register-btn:hover::before { opacity: 1; }
        .pep-register-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 32px rgba(51,78,172,0.5);
        }

        .pep-register-btn span {
          position: relative;
          z-index: 1;
        }

        .pep-register-note {
          text-align: center;
          font-size: 12px;
          color: #7096D1;
          margin-top: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
        }

        @media (max-width: 900px) {
          .pep-body { grid-template-columns: 1fr; padding: 32px 20px 60px; }
          .pep-hero-content { padding: 28px 24px; }
          .pep-nav { padding: 0 20px; }
          .pep-details-grid { grid-template-columns: 1fr; }
          .pep-sidebar { position: static; }
        }

        @media (max-width: 768px) {
          .pep-nav { height: 56px; padding: 0 16px; }
          .pep-hero { height: 320px; }
          .pep-hero-title { font-size: clamp(22px, 6vw, 36px); }
          .pep-hero-content { padding: 20px; }
          .pep-body { padding: 24px 16px 48px; gap: 20px; }
          .pep-section { padding: 20px; border-radius: 16px; }
          .pep-section-title { font-size: 16px; }
          .pep-register-card { padding: 24px 20px; border-radius: 16px; }
        }

        @media (max-width: 480px) {
          .pep-nav-logo-text { display: none; }
          .pep-hero { height: 260px; }
          .pep-hero-title { font-size: 20px; }
          .pep-back-btn span { display: none; }
        }
      `}</style>

      <div className="pep-root">

        {/* NAVBAR */}
        <nav className={`pep-nav ${!navVisible ? "hidden" : ""} ${lastScroll > 80 ? "scrolled" : ""}`}>
          <button
            onClick={() => navigate("/")}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 0,
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
            </svg>
            <span className="pep-nav-logo-text">MDC <span>Events</span></span>
          </button>
        </nav>

        {/* HERO */}
        <div className="pep-hero">
          <img
            className="pep-hero-img"
            src={event.image && event.image.trim() !== ""
              ? event.image
              : "https://images.unsplash.com/photo-1511578314322-379afb476865?w=1200"}
            alt={event.name}
          />
          <div className="pep-hero-overlay" />
          <div className="pep-hero-content">
            <h1 className="pep-hero-title">{event.name}</h1>
          </div>
        </div>

        {/* BODY */}
        <div className="pep-body">

          {/* LEFT */}
          <div className="pep-left">

            {event.description && (
              <>
                <h2 className="pep-section-title">Description</h2>
                <div className="pep-description">{event.description}</div>
              </>
            )}

            <p className="pep-section-label" style={{marginTop: 24}}>When & Where</p>
            <div className="pep-details-grid">
              <div className="pep-detail-card">
                <div className="pep-detail-icon">📅</div>
                <div>
                  <div className="pep-detail-label">Date</div>
                  <div className="pep-detail-value">{formatDate(event.date)}</div>
                </div>
              </div>
              <div className="pep-detail-card">
                <div className="pep-detail-icon">⏰</div>
                <div>
                  <div className="pep-detail-label">Time</div>
                  <div className="pep-detail-value">
                    {formatTime(event.startTime)} to {formatTime(event.endTime)}
                  </div>
                </div>
              </div>
              <div className="pep-detail-card" style={{gridColumn: "1 / -1"}}>
                <div className="pep-detail-icon">📍</div>
                <div>
                  <div className="pep-detail-label">Venue</div>
                  <div className="pep-detail-value">{event.venue}</div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT SIDEBAR */}
          <div className="pep-sidebar">
            <div className="pep-register-card">
              <div className="pep-register-card-top">
                <div className="pep-register-card-title">Register Now</div>
              </div>

              <div className="pep-register-card-body">
                <div className="pep-card-info">
                  <div className="pep-card-info-row">
                    <span className="pep-card-info-icon">📅</span>
                    {formatDate(event.date)}
                  </div>
                  <div className="pep-card-info-row">
                    <span className="pep-card-info-icon">⏰</span>
                    {formatTime(event.startTime)} to {formatTime(event.endTime)}
                  </div>
                  <div className="pep-card-info-row">
                    <span className="pep-card-info-icon">📍</span>
                    {event.venue}
                  </div>
                </div>

                {event.deadlineDate && (
                  <div className="pep-deadline-box">
                    <div>
                      <div className="pep-deadline-label">Registration Deadline</div>
                      <div className="pep-deadline-val">
                        {formatDate(event.deadlineDate)} {event.deadlineTime && `· ${formatTime(event.deadlineTime)}`}
                      </div>
                    </div>
                  </div>
                )}

                <button
                  className="pep-register-btn"
                  onClick={() => { sessionStorage.setItem(`reg_allowed_${eventId}`, "1"); navigate(`/register/${eventId}`); }}
                >
                  <span>Register for this Event →</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}