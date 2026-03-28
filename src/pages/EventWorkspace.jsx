import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";

export default function EventWorkspace() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);

  useEffect(() => {
    const fetchEvent = async () => {
      const snap = await getDoc(doc(db, "events", eventId));
      if (snap.exists()) setEvent(snap.data());
    };
    fetchEvent();
  }, [eventId]);

  const formatDate = (d) => {
    if (!d) return "";
    const p = d.split("-");
    return p.length === 3 ? `${p[2]}-${p[1]}-${p[0]}` : d;
  };

  const formatTime = (t) => {
    if (!t) return "";
    const [h, m] = t.split(":");
    const hour = parseInt(h);
    const ampm = hour >= 12 ? "PM" : "AM";
    return `${hour % 12 || 12}:${m} ${ampm}`;
  };
  const workspaceItems = [
    {
      key: "form",
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="16" y1="13" x2="8" y2="13"/>
          <line x1="16" y1="17" x2="8" y2="17"/>
          <polyline points="10 9 9 9 8 9"/>
        </svg>
      ),
      label: "Registration Form",
      description: "Set up the registration form for your event. Add fields, mark them required and reorder as needed.",
      tag: "Builder",
      tagColor: "#334EAC",
      tagBg: "#E7F1FF",
      path: `/form-builder/${eventId}`,
      accent: "linear-gradient(135deg, #081F5C 0%, #334EAC 100%)",
    },
    {
      key: "guests",
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
          <circle cx="9" cy="7" r="4"/>
          <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
          <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
        </svg>
      ),
      label: "Guest List",
      description: "See everyone who registered, check attendance status, search by name or email and export to CSV.",
      tag: "Live Data",
      tagColor: "#059669",
      tagBg: "#ECFDF5",
      path: `/guests/${eventId}`,
      accent: "linear-gradient(135deg, #334EAC 0%, #7096D1 100%)",
    },
    {
      key: "announcements",
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 17H2a3 3 0 0 0 3-3V9a7 7 0 0 1 14 0v5a3 3 0 0 0 3 3zm-8.27 4a2 2 0 0 1-3.46 0"/>
        </svg>
      ),
      label: "Announcements",
      description: "Send messages to all participants or a specific group like registered, attended or not going.",
      tag: "Email",
      tagColor: "#7C3AED",
      tagBg: "#EDE9FE",
      path: `/announcements/${eventId}`,
      accent: "linear-gradient(135deg, #7096D1 0%, #A8C4FF 100%)",
    },
    {
      key: "scanner",
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="23 7 23 1 17 1"/>
          <line x1="23" y1="1" x2="16" y2="8"/>
          <polyline points="1 17 1 23 7 23"/>
          <line x1="1" y1="23" x2="8" y2="16"/>
          <polyline points="23 17 23 23 17 23"/>
          <line x1="23" y1="23" x2="16" y2="16"/>
          <polyline points="1 7 1 1 7 1"/>
          <line x1="1" y1="1" x2="8" y2="8"/>
        </svg>
      ),
      label: "QR Scanner",
      description: "Open the camera and scan participant QR codes to mark attendance on the spot.",
      tag: "Live",
      tagColor: "#DC2626",
      tagBg: "#FEF2F2",
      path: `/scanner/${eventId}`,
      accent: "linear-gradient(135deg, #081F5C 0%, #4F6FE8 100%)",
    },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .ew-root {
          min-height: 100vh;
          background: #E7F1FF;
          font-family: 'DM Sans', sans-serif;
          color: #081F5C;
        }

        /* ── TOPBAR ── */
        .ew-topbar {
          position: sticky;
          top: 0;
          z-index: 100;
          height: 64px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 48px;
          background: rgba(8,31,92,0.95);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255,255,255,0.07);
        }

        .ew-topbar-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .ew-back-btn {
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 13px;
          font-weight: 500;
          color: rgba(255,255,255,0.5);
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 9px;
          padding: 7px 14px;
          cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.2s ease;
        }

        .ew-back-btn:hover {
          background: rgba(255,255,255,0.1);
          color: #fff;
        }

        .ew-topbar-divider {
          width: 1px;
          height: 20px;
          background: rgba(255,255,255,0.1);
        }

        .ew-topbar-title {
          font-family: 'Outfit', sans-serif;
          font-size: 15px;
          font-weight: 700;
          color: #fff;
        }

        .ew-topbar-right {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .ew-edit-btn {
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 13px;
          font-weight: 500;
          color: rgba(255,255,255,0.7);
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 9px;
          padding: 7px 16px;
          cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.2s ease;
        }

        .ew-edit-btn:hover {
          background: rgba(255,255,255,0.1);
          color: #fff;
        }

        .ew-public-btn {
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 13px;
          font-weight: 600;
          color: #fff;
          background: linear-gradient(135deg, #334EAC, #4F6FE8);
          border: none;
          border-radius: 9px;
          padding: 8px 16px;
          cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.25s ease;
          box-shadow: 0 4px 12px rgba(51,78,172,0.35);
        }

        .ew-public-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 18px rgba(51,78,172,0.5);
        }

        /* ── HERO SECTION ── */
        .ew-hero {
          background: linear-gradient(135deg, #081F5C 0%, #334EAC 70%, #7096D1 100%);
          padding: 56px 48px 64px;
          position: relative;
          overflow: hidden;
        }

        .ew-hero-dots {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px);
          background-size: 28px 28px;
          pointer-events: none;
        }

        .ew-hero-orb {
          position: absolute;
          width: 500px; height: 500px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(255,255,255,0.05) 0%, transparent 70%);
          right: -150px; top: -150px;
          pointer-events: none;
        }

        .ew-hero-content {
          position: relative;
          z-index: 1;
          max-width: 1200px;
          margin: 0 auto;
        }

        .ew-hero-pill {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          background: rgba(255,255,255,0.08);
          border: 1px solid rgba(255,255,255,0.15);
          border-radius: 999px;
          padding: 5px 14px;
          margin-bottom: 20px;
        }

        .ew-hero-pill-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: #A8C4FF;
          animation: dotPulse 2s ease-in-out infinite;
        }

        @keyframes dotPulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.4; }
        }

        .ew-hero-pill-text {
          font-size: 12px;
          color: rgba(255,255,255,0.7);
          letter-spacing: 0.05em;
        }

        .ew-hero-title {
          font-family: 'Outfit', sans-serif;
          font-size: clamp(24px, 3.5vw, 40px);
          font-weight: 800;
          color: #fff;
          line-height: 1.1;
          margin-bottom: 16px;
          max-width: 700px;
        }

        .ew-hero-meta {
          display: flex;
          align-items: center;
          gap: 24px;
          flex-wrap: wrap;
        }

        .ew-hero-meta-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          color: rgba(255,255,255,0.6);
        }

        .ew-hero-meta-icon {
          font-size: 15px;
        }

        /* ── MAIN CONTENT ── */
        .ew-content {
          max-width: 1200px;
          margin: 0 auto;
          padding: 48px 48px 80px;
        }

        .ew-mobile-back {
          display: none;
          align-items: center;
          gap: 6px;
          background: none;
          border: none;
          color: #334EAC;
          font-family: 'Outfit', sans-serif;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          margin-bottom: 20px;
          padding: 0;
        }

        .ew-section-label {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: #7096D1;
          margin-bottom: 10px;
          font-family: 'Outfit', sans-serif;
        }

        .ew-section-title {
          font-family: 'Outfit', sans-serif;
          font-size: 22px;
          font-weight: 700;
          color: #081F5C;
          margin-bottom: 28px;
        }

        /* ── WORKSPACE GRID ── */
        .ew-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 24px;
        }

        /* ── WORKSPACE CARD ── */
        .ew-card {
          background: #F8FCFF;
          border: 1px solid #D0E3FF;
          border-radius: 20px;
          overflow: hidden;
          cursor: pointer;
          transition: all 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          animation: fadeUp 0.4s ease both;
          display: flex;
          flex-direction: column;
        }

        .ew-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 20px 50px rgba(8,31,92,0.13);
          border-color: #7096D1;
        }

        /* Card top accent bar */
        .ew-card-accent {
          height: 4px;
          width: 100%;
          transition: height 0.3s ease;
        }

        .ew-card:hover .ew-card-accent {
          height: 6px;
        }

        .ew-card-body {
          padding: 28px 28px 24px;
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .ew-card-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 16px;
        }

        .ew-card-icon-wrap {
          width: 52px; height: 52px;
          border-radius: 14px;
          background: #E7F1FF;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #334EAC;
          transition: all 0.3s ease;
          flex-shrink: 0;
        }

        .ew-card:hover .ew-card-icon-wrap {
          background: linear-gradient(135deg, #334EAC, #4F6FE8);
          color: #fff;
          box-shadow: 0 8px 20px rgba(51,78,172,0.35);
          transform: scale(1.05);
        }

        .ew-card-tag {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 12px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 700;
          font-family: 'Outfit', sans-serif;
          letter-spacing: 0.05em;
        }

        .ew-card-title {
          font-family: 'Outfit', sans-serif;
          font-size: 19px;
          font-weight: 700;
          color: #081F5C;
          margin-bottom: 10px;
          line-height: 1.2;
        }

        .ew-card-desc {
          font-size: 14px;
          color: #7096D1;
          line-height: 1.7;
          font-weight: 400;
          flex: 1;
        }

        .ew-card-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 24px;
          padding-top: 20px;
          border-top: 1px solid #E7F1FF;
        }

        .ew-card-cta {
          font-size: 13px;
          font-weight: 600;
          color: #334EAC;
          display: flex;
          align-items: center;
          gap: 6px;
          transition: gap 0.2s ease;
        }

        .ew-card:hover .ew-card-cta {
          gap: 10px;
          color: #4F6FE8;
        }

        .ew-card-arrow {
          width: 28px; height: 28px;
          border-radius: 8px;
          background: #E7F1FF;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #334EAC;
          transition: all 0.3s ease;
        }

        .ew-card:hover .ew-card-arrow {
          background: linear-gradient(135deg, #334EAC, #4F6FE8);
          color: #fff;
          transform: translateX(3px);
        }

        /* ── QUICK STATS (if event loaded) ── */
        .ew-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          margin-bottom: 40px;
        }

        .ew-stat {
          background: #F8FCFF;
          border: 1px solid #D0E3FF;
          border-radius: 14px;
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 14px;
          transition: all 0.25s ease;
        }

        .ew-stat:hover {
          border-color: #7096D1;
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(8,31,92,0.06);
        }

        .ew-stat-icon {
          width: 40px; height: 40px;
          border-radius: 11px;
          background: #E7F1FF;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          flex-shrink: 0;
        }

        .ew-stat-num {
          font-family: 'Outfit', sans-serif;
          font-size: 22px;
          font-weight: 800;
          color: #081F5C;
          line-height: 1;
          margin-bottom: 3px;
        }

        .ew-stat-label {
          font-size: 12px;
          color: #7096D1;
          font-weight: 500;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        @media (max-width: 900px) {
          .ew-topbar { padding: 0 20px; }
          .ew-hero { padding: 36px 20px 44px; }
          .ew-content { padding: 32px 20px 60px; }
          .ew-grid { grid-template-columns: 1fr; }
          .ew-stats { grid-template-columns: 1fr; }
        }

        @media (max-width: 768px) {
          .ew-topbar { height: auto; padding: 12px 16px; flex-wrap: wrap; gap: 10px; }
          .ew-topbar-right { flex-wrap: wrap; gap: 8px; }
          .ew-edit-btn, .ew-public-btn { padding: 9px 14px; font-size: 13px; }
          .ew-hero { padding: 28px 16px 36px; }
          .ew-hero-title { font-size: clamp(20px, 5vw, 28px); }
          .ew-stats { grid-template-columns: 1fr; gap: 10px; }
          .ew-stat-card { padding: 14px 16px; display: flex; flex-direction: row; align-items: center; gap: 12px; }
          .ew-stat-val { font-size: 22px; }
          .ew-grid { grid-template-columns: 1fr; gap: 14px; }
          .ew-content { padding: 24px 16px 48px; }
          .ew-card { padding: 20px; }
          .ew-mobile-back { display: flex !important; }
        }

        @media (max-width: 480px) {
          .ew-back-btn span { display: none; }
          .ew-event-name { font-size: 13px; max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        }
      `}</style>

      <div className="ew-root">

        {/* TOPBAR */}
        <div className="ew-topbar">
          <div className="ew-topbar-left">
            <button className="ew-back-btn" onClick={() => navigate("/dashboard")}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
              </svg>
              Dashboard
            </button>
          </div>

          <div className="ew-topbar-right">
            <button className="ew-edit-btn" onClick={() => navigate(`/edit-event/${eventId}`)}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
              Edit Event
            </button>
            <button className="ew-public-btn" onClick={() => navigate(`/event/${eventId}`)}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
              </svg>
              Public Page
            </button>
          </div>
        </div>

        {/* HERO */}
        <div className="ew-hero">
          <div className="ew-hero-dots" />
          <div className="ew-hero-orb" />
          <div className="ew-hero-content">
            <h1 className="ew-hero-title">{event ? event.name : "Loading..."}</h1>
            {event && (
              <div className="ew-hero-meta">
                <div className="ew-hero-meta-item">
                  <span className="ew-hero-meta-icon">📅</span>
                  {formatDate(event.date)}
                </div>
                <div className="ew-hero-meta-item">
                  <span className="ew-hero-meta-icon">⏰</span>
                  {formatTime(event.startTime)} to {formatTime(event.endTime)}
                </div>
                <div className="ew-hero-meta-item">
                  <span className="ew-hero-meta-icon">📍</span>
                  {event.venue}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* CONTENT */}
        <div className="ew-content">
          <button onClick={() => navigate("/dashboard")} className="ew-mobile-back">
            ← Back to Dashboard
          </button>

          {/* WORKSPACE CARDS */}
          <h2 className="ew-section-title">Manage Event</h2>

          <div className="ew-grid">
            {workspaceItems.map((item, i) => (
              <div
                key={item.key}
                className="ew-card"
                style={{ animationDelay: `${i * 0.08}s` }}
                onClick={() => navigate(item.path)}
              >
                <div className="ew-card-accent" style={{ background: item.accent }} />
                <div className="ew-card-body">
                  <div className="ew-card-icon-wrap">{item.icon}</div>
                  <h3 className="ew-card-title">{item.label}</h3>
                  <p className="ew-card-desc">{item.description}</p>
                  <div className="ew-card-footer">
                    <span className="ew-card-cta">
                      Open {item.label}
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
                      </svg>
                    </span>
                    <div className="ew-card-arrow">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}