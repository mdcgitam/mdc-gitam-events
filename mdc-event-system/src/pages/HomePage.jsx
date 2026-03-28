import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../firebase";

export default function HomePage() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [regCounts, setRegCounts] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [navVisible, setNavVisible] = useState(true);
  const [lastScroll, setLastScroll] = useState(0);

  useEffect(() => {
    const fetchEvents = async () => {
      const snap = await getDocs(collection(db, "events"));
      const list = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setEvents(list);
      setLoaded(true);

      // Fetch registration counts for closed events
      const counts = {};
      for (const e of list.filter(e => e.status === "closed")) {
        const regSnap = await getDocs(query(collection(db, "registrations"), where("eventId", "==", e.id)));
        const attendedSnap = regSnap.docs.filter(d => d.data().status === "attended");
        counts[e.id] = { total: regSnap.size, attended: attendedSnap.length };
      }
      setRegCounts(counts);
    };
    fetchEvents();
  }, []);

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

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .hp-root {
          min-height: 100vh;
          background: #E7F1FF;
          font-family: 'Outfit', sans-serif;
          color: #081F5C;
        }

        /* ── NAVBAR ── */
        .hp-nav {
          position: fixed;
          top: 0; left: 0; right: 0;
          z-index: 100;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 48px;
          height: 68px;
          background: rgba(231, 241, 255, 0.85);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(112, 150, 209, 0.2);
          transition: transform 0.35s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.35s ease;
        }

        .hp-nav.hidden {
          transform: translateY(-100%);
          box-shadow: none;
        }

        .hp-nav.scrolled {
          box-shadow: 0 4px 24px rgba(8, 31, 92, 0.08);
        }

        .hp-nav-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
        }

        .hp-nav-logo-mark {
          width: 36px; height: 36px;
          background: linear-gradient(135deg, #081F5C, #334EAC);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .hp-nav-logo-text {
          font-family: 'Outfit', sans-serif;
          font-size: 18px;
          font-weight: 700;
          color: #081F5C;
        }

        .hp-nav-logo-text span {
          color: #334EAC;
        }

        .hp-nav-right {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .hp-nav-count {
          font-size: 13px;
          color: #7096D1;
          font-weight: 500;
        }

        .hp-admin-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 18px;
          background: transparent;
          border: 1.5px solid #D0E3FF;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 600;
          color: #334EAC;
          cursor: pointer;
          font-family: 'Outfit', sans-serif;
          transition: all 0.2s ease;
        }

        .hp-admin-btn:hover {
          background: #334EAC;
          border-color: #334EAC;
          color: #fff;
          box-shadow: 0 4px 16px rgba(51,78,172,0.3);
          transform: translateY(-1px);
        }

        /* ── HERO ── */
        .hp-hero {
          position: relative;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 120px 48px 80px;
          overflow: hidden;
        }

        .hp-hero-bg {
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, #081F5C 0%, #334EAC 60%, #7096D1 100%);
          z-index: 0;
        }

        .hp-hero-orb-1 {
          position: absolute;
          width: 700px; height: 700px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(255,255,255,0.06) 0%, transparent 70%);
          top: -200px; right: -200px;
          animation: heroOrb 10s ease-in-out infinite;
          z-index: 1;
        }

        .hp-hero-orb-2 {
          position: absolute;
          width: 500px; height: 500px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(112,150,209,0.15) 0%, transparent 70%);
          bottom: -100px; left: -100px;
          animation: heroOrb 8s ease-in-out infinite reverse;
          z-index: 1;
        }

        /* Dot grid pattern */
        .hp-hero-dots {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px);
          background-size: 32px 32px;
          z-index: 1;
        }

        @keyframes heroOrb {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50%       { transform: translate(30px, -30px) scale(1.08); }
        }

        .hp-hero-content {
          position: relative;
          z-index: 2;
          max-width: 780px;
        }

        .hp-hero-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(255,255,255,0.1);
          border: 1px solid rgba(255,255,255,0.2);
          border-radius: 999px;
          padding: 8px 20px;
          margin-bottom: 32px;
          animation: fadeUp 0.5s ease both;
        }

        .hp-hero-pill-dot {
          width: 7px; height: 7px;
          border-radius: 50%;
          background: #A8C4FF;
          animation: dotPulse 2s ease-in-out infinite;
        }

        @keyframes dotPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.5; transform: scale(0.75); }
        }

        .hp-hero-pill-text {
          font-size: 13px;
          font-weight: 500;
          color: rgba(255,255,255,0.85);
          letter-spacing: 0.05em;
        }

        .hp-hero-title {
          font-family: 'Outfit', sans-serif;
          font-size: clamp(32px, 4vw, 52px);
          font-weight: 700;
          line-height: 1.05;
          color: #fff;
          margin-bottom: 20px;
          animation: fadeUp 0.5s 0.1s ease both;
        }

        .hp-hero-title span {
          background: linear-gradient(135deg, #A8C4FF 0%, #D0E3FF 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .hp-hero-sub {
          font-size: 18px;
          font-weight: 300;
          color: rgba(255,255,255,0.7);
          line-height: 1.7;
          max-width: 560px;
          margin: 0 auto 40px;
          animation: fadeUp 0.5s 0.2s ease both;
        }

        .hp-hero-cta {
          display: flex;
          gap: 16px;
          justify-content: center;
          flex-wrap: wrap;
          animation: fadeUp 0.5s 0.3s ease both;
        }

        .hp-cta-primary {
          padding: 14px 32px;
          background: #fff;
          color: #081F5C;
          border: none;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 600;
          font-family: 'Outfit', sans-serif;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 20px rgba(0,0,0,0.2);
        }

        .hp-cta-primary:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 32px rgba(0,0,0,0.25);
        }

        .hp-cta-secondary {
          padding: 14px 32px;
          background: transparent;
          color: #fff;
          border: 1.5px solid rgba(255,255,255,0.3);
          border-radius: 12px;
          font-size: 15px;
          font-weight: 500;
          font-family: 'Outfit', sans-serif;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .hp-cta-secondary:hover {
          background: rgba(255,255,255,0.1);
          border-color: rgba(255,255,255,0.5);
          transform: translateY(-2px);
        }

        /* ── SCROLL INDICATOR ── */
        .hp-scroll {
          position: absolute;
          bottom: 36px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          animation: fadeIn 1s 0.8s ease both;
        }

        .hp-scroll-text {
          font-size: 11px;
          color: rgba(255,255,255,0.4);
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }

        .hp-scroll-bar {
          width: 1.5px;
          height: 40px;
          background: rgba(255,255,255,0.15);
          border-radius: 999px;
          position: relative;
          overflow: hidden;
        }

        .hp-scroll-bar::after {
          content: '';
          position: absolute;
          top: -100%;
          width: 100%;
          height: 50%;
          background: rgba(255,255,255,0.6);
          border-radius: 999px;
          animation: scrollLine 1.5s ease-in-out infinite;
        }

        @keyframes scrollLine {
          0%   { top: -50%; }
          100% { top: 150%; }
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }

        /* ── EVENTS SECTION ── */
        .hp-events {
          padding: 100px 48px;
          max-width: 1280px;
          margin: 0 auto;
        }

        .hp-events-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          margin-bottom: 56px;
          flex-wrap: wrap;
          gap: 16px;
        }

        .hp-section-label {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: #7096D1;
          margin-bottom: 10px;
          font-family: 'Outfit', sans-serif;
        }

        .hp-section-title {
          font-family: 'Outfit', sans-serif;
          font-size: 36px;
          font-weight: 800;
          color: #081F5C;
          line-height: 1.1;
        }

        .hp-events-count {
          font-size: 14px;
          color: #7096D1;
          font-weight: 500;
          padding: 6px 16px;
          background: #D0E3FF;
          border-radius: 999px;
          margin-bottom: 6px;
        }

        /* ── EVENT GRID ── */
        .hp-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
          gap: 28px;
        }

        .hp-card {
          background: #F8FCFF;
          border: 1px solid #D0E3FF;
          border-radius: 20px;
          overflow: hidden;
          cursor: pointer;
          transition: all 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          animation: fadeUp 0.5s ease both;
          position: relative;
        }

        .hp-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 24px 60px rgba(8, 31, 92, 0.14);
          border-color: #7096D1;
        }

        .hp-card-img-wrap {
          overflow: hidden;
          height: 200px;
          position: relative;
        }

        .hp-card-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          object-position: center;
          background: #081F5C;
          transition: transform 0.5s ease;
        }

        .hp-card:hover .hp-card-img {
          transform: scale(1.03);
        }

        .hp-card-img-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(8,31,92,0.4) 0%, transparent 60%);
        }

        .hp-card-body {
          padding: 24px;
        }

        .hp-card-title {
          font-family: 'Outfit', sans-serif;
          font-size: 19px;
          font-weight: 700;
          color: #081F5C;
          margin-bottom: 16px;
          line-height: 1.3;
        }

        .hp-card-meta {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 20px;
        }

        .hp-card-meta-item {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 13px;
          color: #334EAC;
          font-weight: 500;
        }

        .hp-card-meta-icon {
          width: 28px; height: 28px;
          background: #E7F1FF;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          font-size: 13px;
        }

        .hp-card-deadline {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: #7096D1;
          padding: 8px 12px;
          background: #E7F1FF;
          border-radius: 8px;
          margin-bottom: 20px;
        }

        .hp-card-deadline.closed {
          background: #FEF2F2;
          color: #DC2626;
        }

        .hp-card-btn-closed {
          width: 100%;
          padding: 13px;
          background: #F1F5F9;
          color: #94A3B8;
          border: none;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 600;
          font-family: 'Outfit', sans-serif;
          cursor: not-allowed;
        }

        .hp-card-btn {
          width: 100%;
          padding: 13px;
          background: linear-gradient(135deg, #334EAC 0%, #4F6FE8 100%);
          color: #fff;
          border: none;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 600;
          font-family: 'Outfit', sans-serif;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 16px rgba(51,78,172,0.3);
          position: relative;
          overflow: hidden;
        }

        .hp-card-btn::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, #081F5C, #334EAC);
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .hp-card:hover .hp-card-btn::before { opacity: 1; }

        .hp-card-btn span {
          position: relative;
          z-index: 1;
        }

        /* ── EMPTY STATE ── */
        .hp-empty {
          grid-column: 1 / -1;
          text-align: center;
          padding: 80px 20px;
        }

        .hp-empty-icon {
          width: 80px; height: 80px;
          background: #D0E3FF;
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 24px;
          font-size: 32px;
        }

        .hp-empty-title {
          font-family: 'Outfit', sans-serif;
          font-size: 22px;
          font-weight: 700;
          color: #081F5C;
          margin-bottom: 8px;
        }

        .hp-empty-sub {
          font-size: 15px;
          color: #7096D1;
        }

        /* ── COMPLETED EVENTS ── */
        .hp-completed {
          padding: 0 48px 100px;
          max-width: 1280px;
          margin: 0 auto;
        }

        .hp-card-completed {
          opacity: 0.9;
        }

        .hp-card-completed:hover {
          opacity: 1;
        }

        .hp-completed-badge {
          position: absolute;
          top: 12px; right: 12px;
          background: rgba(5,150,105,0.85);
          color: #fff;
          font-size: 11px;
          font-weight: 700;
          padding: 4px 12px;
          border-radius: 999px;
          font-family: 'Outfit', sans-serif;
          letter-spacing: 0.04em;
          backdrop-filter: blur(8px);
        }

        .hp-completed-stats {
          display: flex;
          align-items: center;
          gap: 0;
          background: #E7F1FF;
          border-radius: 12px;
          padding: 12px 16px;
          margin-top: 4px;
        }

        .hp-completed-stat {
          flex: 1;
          text-align: center;
        }

        .hp-completed-stat-num {
          display: block;
          font-family: 'Outfit', sans-serif;
          font-size: 22px;
          font-weight: 700;
          color: #081F5C;
        }

        .hp-completed-stat-label {
          font-size: 12px;
          color: #7096D1;
          font-weight: 500;
        }

        .hp-completed-stat-divider {
          width: 1px;
          height: 36px;
          background: #D0E3FF;
          margin: 0 8px;
        }

        @media (max-width: 768px) {
          .hp-completed { padding: 0 20px 60px; }
        }

        /* ── FOOTER ── */
        .hp-footer {
          background: #fff;
          border-top: 1px solid #D0E3FF;
          padding: 56px 48px 24px;
        }

        .hp-footer-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 48px;
          margin-bottom: 40px;
          max-width: 1280px;
          margin-left: auto;
          margin-right: auto;
        }

        .hp-footer-logo {
          font-family: 'Outfit', sans-serif;
          font-size: 28px;
          font-weight: 800;
          color: #334EAC;
          margin-bottom: 12px;
        }

        .hp-footer-desc {
          font-size: 13px;
          color: #7096D1;
          line-height: 1.7;
          max-width: 280px;
        }

        .hp-footer-col-title {
          font-family: 'Outfit', sans-serif;
          font-size: 14px;
          font-weight: 700;
          color: #334EAC;
          margin-bottom: 16px;
        }

        .hp-footer-link {
          display: block;
          font-size: 13px;
          color: #7096D1;
          text-decoration: none;
          margin-bottom: 10px;
          transition: color 0.2s;
        }

        .hp-footer-link:hover { color: #334EAC; }

        .hp-footer-socials {
          display: flex;
          gap: 10px;
          margin-bottom: 20px;
        }

        .hp-footer-social-btn {
          width: 38px; height: 38px;
          border-radius: 10px;
          background: #E7F1FF;
          display: flex; align-items: center; justify-content: center;
          color: #334EAC;
          text-decoration: none;
          transition: all 0.2s;
        }

        .hp-footer-social-btn:hover { background: #334EAC; color: #fff; }

        .hp-footer-interested {
          font-size: 13px;
          font-weight: 700;
          color: #334EAC;
          margin-bottom: 10px;
        }

        .hp-footer-contact-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          background: #334EAC;
          color: #fff;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 600;
          text-decoration: none;
          transition: all 0.2s;
          font-family: 'Outfit', sans-serif;
        }

        .hp-footer-contact-btn:hover { background: #081F5C; transform: translateY(-1px); }

        .hp-footer-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: 20px;
          border-top: 1px solid #E7F1FF;
          max-width: 1280px;
          margin: 0 auto;
          font-size: 12px;
          color: #A8C4FF;
          flex-wrap: wrap;
          gap: 10px;
        }

        .hp-footer-right {
          font-size: 12px;
          color: #A8C4FF;
        }

        .hp-footer-admin {
          font-size: 11px;
          color: rgba(112,150,209,0.4);
          background: none;
          border: none;
          cursor: pointer;
          font-family: 'Outfit', sans-serif;
          transition: color 0.2s;
          padding: 0;
          letter-spacing: 0.03em;
        }

        .hp-footer-admin:hover {
          color: #7096D1;
        }

        @media (max-width: 768px) {
          .hp-nav { padding: 0 20px; height: 60px; }
          .hp-nav-logo-text { font-size: 16px; }
          .hp-hero { padding: 90px 20px 60px; min-height: auto; }
          .hp-hero-title { font-size: clamp(28px, 8vw, 40px); }
          .hp-hero-sub { font-size: 15px; }
          .hp-hero-cta { flex-direction: column; align-items: center; }
          .hp-cta-primary { width: 100%; max-width: 300px; }
          .hp-events { padding: 48px 20px; }
          .hp-events-header { flex-direction: column; align-items: flex-start; gap: 12px; margin-bottom: 32px; }
          .hp-section-title { font-size: 26px; }
          .hp-grid { grid-template-columns: 1fr; gap: 20px; }
          .hp-card-body { padding: 18px; }
          .hp-card-title { font-size: 17px; }
          .hp-footer { padding: 40px 20px 20px; }
          .hp-footer-grid { grid-template-columns: 1fr; gap: 32px; margin-bottom: 28px; }
          .hp-footer-bottom { flex-direction: column; align-items: flex-start; }
          .hp-scroll { display: none; }
        }

        @media (max-width: 480px) {
          .hp-nav-logo-text { font-size: 15px; }
          .hp-hero-title { font-size: 26px; }
          .hp-hero-sub { font-size: 14px; }
          .hp-card-img-wrap { height: 160px; }
        }
      `}</style>

      <div className="hp-root">

        {/* NAVBAR */}
        <nav className={`hp-nav ${!navVisible ? "hidden" : ""} ${lastScroll > 80 ? "scrolled" : ""}`}>
          <div className="hp-nav-logo">
            <span className="hp-nav-logo-text">MDC <span>Events</span></span>
          </div>
          <div className="hp-nav-right" />
        </nav>

        {/* HERO */}
        <section className="hp-hero">
          <div className="hp-hero-bg" />
          <div className="hp-hero-dots" />
          <div className="hp-hero-orb-1" />
          <div className="hp-hero-orb-2" />

          <div className="hp-hero-content" style={{paddingTop: 0}}>
            <h1 className="hp-hero-title">
              Where Developers<br />
              <span>Connect & Grow</span>
            </h1>

            <p className="hp-hero-sub">
              Join MDC events at GITAM and be part of workshops, tech talks and hackathons built for the developer community.
            </p>

            <div className="hp-hero-cta">
              <button
                className="hp-cta-primary"
                onClick={() => document.getElementById('events-section').scrollIntoView({ behavior: 'smooth' })}
              >
                Browse Events ↓
              </button>
            </div>
          </div>

          <div className="hp-scroll">
            <span className="hp-scroll-text">Scroll</span>
            <div className="hp-scroll-bar" />
          </div>
        </section>

        {/* LIVE EVENTS SECTION */}
        <section className="hp-events" id="events-section">
          <div className="hp-events-header">
            <div>
              <h2 className="hp-section-title">Available Events</h2>
            </div>
            {loaded && (
              <span className="hp-events-count">
                {events.filter(e => e.status === "live").length} Event{events.filter(e => e.status === "live").length !== 1 ? "s" : ""}
              </span>
            )}
          </div>

          <div className="hp-grid">
            {!loaded ? (
              [1,2,3].map(i => (
                <div key={i} style={{
                  height: 340, borderRadius: 20,
                  background: 'linear-gradient(90deg, #D0E3FF 25%, #E7F1FF 50%, #D0E3FF 75%)',
                  backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite'
                }} />
              ))
            ) : events.filter(e => e.status === "live").length === 0 ? (
              <div className="hp-empty">
                <h3 className="hp-empty-title">No Events Currently</h3>
                <p className="hp-empty-sub">Check back soon for upcoming MDC events.</p>
              </div>
            ) : (
              events.filter(e => e.status === "live").map((e, i) => (
                <div
                  key={e.id}
                  className="hp-card"
                  style={{ animationDelay: `${i * 0.08}s` }}
                  onClick={() => navigate(`/event/${e.id}`)}
                >
                  <div className="hp-card-img-wrap">
                    <img
                      className="hp-card-img"
                      src={e.image && e.image.trim() !== "" ? e.image : "https://images.unsplash.com/photo-1511578314322-379afb476865?w=600"}
                      alt={e.name}
                    />
                    <div className="hp-card-img-overlay" />
                  </div>
                  <div className="hp-card-body">
                    <h3 className="hp-card-title">{e.name}</h3>
                    <div className="hp-card-meta">
                      <div className="hp-card-meta-item"><span className="hp-card-meta-icon">📅</span>{formatDate(e.date)}</div>
                      <div className="hp-card-meta-item"><span className="hp-card-meta-icon">⏰</span>{formatTime(e.startTime)} to {formatTime(e.endTime)}</div>
                      <div className="hp-card-meta-item"><span className="hp-card-meta-icon">📍</span>{e.venue}</div>
                    </div>
                    {e.deadlineDate && (() => {
                      const isExpired = new Date() > new Date(`${e.deadlineDate}T${e.deadlineTime || "23:59"}`);
                      return (
                        <div className={`hp-card-deadline ${isExpired ? "closed" : ""}`}>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                          </svg>
                          {isExpired ? "Registration Closed" : `Deadline: ${formatDate(e.deadlineDate)} ${formatTime(e.deadlineTime)}`}
                        </div>
                      );
                    })()}
                    {(() => {
                      const isExpired = e.deadlineDate ? new Date() > new Date(`${e.deadlineDate}T${e.deadlineTime || "23:59"}`) : false;
                      if (isExpired) return <button className="hp-card-btn-closed" disabled>⏰ Registration Closed</button>;
                      return (
                        <button className="hp-card-btn" onClick={(ev) => { ev.stopPropagation(); sessionStorage.setItem(`reg_allowed_${e.id}`, "1"); navigate(`/register/${e.id}`); }}>
                          <span>Register Now →</span>
                        </button>
                      );
                    })()}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* COMPLETED EVENTS SECTION */}
        {loaded && events.filter(e => e.status === "closed").length > 0 && (
          <section className="hp-completed" id="completed-section">
            <div className="hp-events-header">
              <div>
                <h2 className="hp-section-title" style={{color:"#334EAC"}}>Completed Events</h2>
              </div>
              <span className="hp-events-count">
                {events.filter(e => e.status === "closed").length} Completed
              </span>
            </div>
            <div className="hp-grid">
              {events.filter(e => e.status === "closed").map((e, i) => (
                <div key={e.id} className="hp-card hp-card-completed" style={{ animationDelay: `${i * 0.08}s` }}>
                  <div className="hp-card-img-wrap">
                    <img
                      className="hp-card-img"
                      src={e.image && e.image.trim() !== "" ? e.image : "https://images.unsplash.com/photo-1511578314322-379afb476865?w=600"}
                      alt={e.name}
                      style={{ filter: "grayscale(40%)" }}
                    />
                    <div className="hp-card-img-overlay" />
                  </div>
                  <div className="hp-card-body">
                    <h3 className="hp-card-title">{e.name}</h3>
                    <div className="hp-card-meta">
                      <div className="hp-card-meta-item"><span className="hp-card-meta-icon">📅</span>{formatDate(e.date)}</div>
                      <div className="hp-card-meta-item"><span className="hp-card-meta-icon">📍</span>{e.venue}</div>
                    </div>
                    <div className="hp-completed-stats">
                      <div className="hp-completed-stat">
                        <span className="hp-completed-stat-num">{regCounts[e.id]?.total ?? "—"}</span>
                        <span className="hp-completed-stat-label">Participants</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* FOOTER */}
        <footer className="hp-footer">
          <div className="hp-footer-grid">
            <div className="hp-footer-brand">
              <div className="hp-footer-logo">MDC</div>
              <p className="hp-footer-desc">Meta Developer Communities at GITAM. We bring developers together to learn, build and grow as a community.</p>
            </div>

            <div className="hp-footer-col">
              <h4 className="hp-footer-col-title">Connect</h4>
              <div className="hp-footer-socials">
                <a className="hp-footer-social-btn" href="https://www.instagram.com/mdc_gitam?igsh=MWtzeGo2eWdycDJiNw==" target="_blank" rel="noreferrer" title="Instagram">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
                  </svg>
                </a>
                <a className="hp-footer-social-btn" href="https://www.linkedin.com/company/meta-developer-communities/" target="_blank" rel="noreferrer" title="LinkedIn">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>
                  </svg>
                </a>
              </div>
            </div>
          </div>

          <div className="hp-footer-bottom">
            <span>© 2026 Meta Developer Communities, GITAM</span>
            <button className="hp-footer-admin" onClick={() => navigate("/admin")}>Admin Portal</button>
          </div>
        </footer>

      </div>

      <style>{`
        @keyframes shimmer {
          0%   { background-position: -200% 0; }
          100% { background-position:  200% 0; }
        }
      `}</style>
    </>
  );
}