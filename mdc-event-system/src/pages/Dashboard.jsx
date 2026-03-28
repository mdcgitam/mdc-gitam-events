import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, getDocs, deleteDoc, doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";

export default function Dashboard() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [statusDropdown, setStatusDropdown] = useState(null);

  const handleDelete = async (eventId) => {
    await deleteDoc(doc(db, "events", eventId));
    setEvents(prev => prev.filter(e => e.id !== eventId));
    setDeleteConfirm(null);
  };

  const handleStatusChange = async (ev, eventId, newStatus) => {
    ev.stopPropagation();
    await updateDoc(doc(db, "events", eventId), { status: newStatus });
    setEvents(prev => prev.map(e => e.id === eventId ? { ...e, status: newStatus } : e));
    setStatusDropdown(null);
  };
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchEvents = async () => {
      const querySnapshot = await getDocs(collection(db, "events"));
      const data = querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setEvents(data);
      setLoaded(true);
    };
    fetchEvents();
  }, []);

  // Close status dropdown when clicking outside
  useEffect(() => {
    if (!statusDropdown) return;
    const handler = () => setStatusDropdown(null);
    window.addEventListener("click", handler);
    return () => window.removeEventListener("click", handler);
  }, [statusDropdown]);

  const logout = () => {
    localStorage.removeItem("isAdmin");
    window.location.href = "/";
  };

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

  const filtered = events.filter(e =>
    e.name?.toLowerCase().includes(search.toLowerCase()) ||
    e.venue?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .db-root {
          min-height: 100vh;
          background: #E7F1FF;
          font-family: 'DM Sans', sans-serif;
          color: #081F5C;
        }

        /* ── SIDEBAR ── */
        .db-sidebar {
          position: fixed;
          top: 0; left: 0;
          width: 240px;
          height: 100vh;
          background: #081F5C;
          display: flex;
          flex-direction: column;
          z-index: 100;
          border-right: 1px solid rgba(255,255,255,0.06);
        }

        .db-sidebar-logo {
          padding: 28px 24px 24px;
          border-bottom: 1px solid rgba(255,255,255,0.06);
        }

        .db-logo-mark {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 4px;
        }

        .db-logo-icon {
          width: 36px; height: 36px;
          background: linear-gradient(135deg, #334EAC, #4F6FE8);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 12px rgba(51,78,172,0.4);
        }

        .db-logo-text {
          font-family: 'Outfit', sans-serif;
          font-size: 17px;
          font-weight: 700;
          color: #fff;
        }

        .db-logo-sub {
          font-size: 11px;
          color: rgba(112,150,209,0.6);
          letter-spacing: 0.05em;
        }

        .db-sidebar-nav {
          flex: 1;
          padding: 20px 12px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .db-nav-label {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: rgba(112,150,209,0.4);
          padding: 8px 12px 4px;
          font-family: 'Outfit', sans-serif;
        }

        .db-nav-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 12px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 500;
          color: rgba(255,255,255,0.5);
          cursor: pointer;
          transition: all 0.2s ease;
          border: none;
          background: none;
          width: 100%;
          text-align: left;
          font-family: 'DM Sans', sans-serif;
        }

        .db-nav-item:hover {
          background: rgba(255,255,255,0.06);
          color: rgba(255,255,255,0.85);
        }

        .db-nav-item.active {
          background: rgba(51,78,172,0.3);
          color: #fff;
          border: 1px solid rgba(112,150,209,0.2);
        }

        .db-nav-item-icon {
          width: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0.7;
        }

        .db-sidebar-bottom {
          padding: 16px 12px;
          border-top: 1px solid rgba(255,255,255,0.06);
        }

        .db-user-card {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 12px;
          border-radius: 10px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.06);
          margin-bottom: 8px;
        }

        .db-user-avatar {
          width: 32px; height: 32px;
          border-radius: 8px;
          background: linear-gradient(135deg, #334EAC, #7096D1);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 700;
          color: #fff;
          font-family: 'Outfit', sans-serif;
          flex-shrink: 0;
        }

        .db-user-info { flex: 1; min-width: 0; }
        .db-user-name {
          font-size: 13px;
          font-weight: 600;
          color: #fff;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .db-user-role {
          font-size: 11px;
          color: rgba(112,150,209,0.6);
        }

        .db-logout-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          width: 100%;
          padding: 9px 12px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 500;
          color: rgba(248,113,113,0.8);
          background: rgba(248,113,113,0.06);
          border: 1px solid rgba(248,113,113,0.1);
          cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.2s ease;
        }

        .db-logout-btn:hover {
          background: rgba(248,113,113,0.12);
          color: #F87171;
          border-color: rgba(248,113,113,0.2);
        }

        /* ── MAIN ── */
        .db-main {
          margin-left: 240px;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        /* ── TOP BAR ── */
        .db-topbar {
          position: sticky;
          top: 0;
          z-index: 50;
          background: rgba(231,241,255,0.9);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-bottom: 1px solid rgba(112,150,209,0.15);
          padding: 0 40px;
          height: 64px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }

        .db-topbar-left h1 {
          font-family: 'Outfit', sans-serif;
          font-size: 20px;
          font-weight: 700;
          color: #081F5C;
        }

        .db-topbar-left p {
          font-size: 12px;
          color: #7096D1;
        }

        .db-mobile-home {
          display: none;
          align-items: center;
          gap: 5px;
          background: none;
          border: none;
          color: #334EAC;
          font-family: 'Outfit', sans-serif;
          font-weight: 600;
          font-size: 13px;
          cursor: pointer;
          padding: 0;
          margin-bottom: 2px;
        }

        .db-search-wrap {
          position: relative;
          flex: 1;
          max-width: 320px;
        }

        .db-search-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #7096D1;
          display: flex;
        }

        .db-search {
          width: 100%;
          padding: 10px 16px 10px 40px;
          background: #F8FCFF;
          border: 1.5px solid #D0E3FF;
          border-radius: 10px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          color: #081F5C;
          outline: none;
          transition: all 0.2s ease;
        }

        .db-search:focus {
          border-color: #334EAC;
          box-shadow: 0 0 0 3px rgba(51,78,172,0.1);
        }

        .db-search::placeholder { color: #A8C4FF; }

        .db-create-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          background: linear-gradient(135deg, #334EAC, #4F6FE8);
          color: #fff;
          border: none;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 600;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 16px rgba(51,78,172,0.3);
          white-space: nowrap;
        }

        .db-create-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(51,78,172,0.45);
        }

        /* ── CONTENT ── */
        .db-content {
          padding: 40px;
          flex: 1;
        }

        @media (max-width: 768px) {
          .db-sidebar { transform: translateX(-100%); width: 240px; transition: transform 0.3s ease; }
          .db-main { margin-left: 0; }
          .db-topbar { padding: 0 16px; height: auto; min-height: 56px; flex-wrap: wrap; gap: 8px; padding-top: 10px; padding-bottom: 10px; }
          .db-topbar-left h1 { font-size: 16px; }
          .db-topbar-left p { display: none; }
          .db-mobile-home { display: flex !important; }
          .db-content { padding: 20px 16px; }
          .db-stats { grid-template-columns: 1fr; gap: 12px; margin-bottom: 24px; }
          .db-stat-card { padding: 16px; }
          .db-cards-grid { grid-template-columns: 1fr !important; }
          .db-search { width: 160px; }
          .db-create-btn span { display: none; }
          .db-create-btn { padding: 10px 14px; }
          .db-section-header { flex-direction: column; align-items: flex-start; gap: 8px; }
        }

        @media (max-width: 480px) {
          .db-stats { grid-template-columns: 1fr; }
          .db-topbar { gap: 8px; }
          .db-search { width: 120px; font-size: 12px; }
        }

        /* ── STATS ROW ── */
        .db-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
          margin-bottom: 40px;
        }

        .db-stat-card {
          background: #F8FCFF;
          border: 1px solid #D0E3FF;
          border-radius: 16px;
          padding: 24px;
          display: flex;
          align-items: center;
          gap: 16px;
          transition: all 0.3s ease;
        }

        .db-stat-card:hover {
          border-color: #7096D1;
          box-shadow: 0 8px 24px rgba(8,31,92,0.08);
          transform: translateY(-2px);
        }

        .db-stat-icon {
          width: 48px; height: 48px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 22px;
          flex-shrink: 0;
        }

        .db-stat-icon-blue { background: #E7F1FF; }
        .db-stat-icon-indigo { background: #EEF2FF; }
        .db-stat-icon-cyan { background: #E0F2FE; }

        .db-stat-num {
          font-family: 'Outfit', sans-serif;
          font-size: 28px;
          font-weight: 700;
          color: #081F5C;
          line-height: 1;
          margin-bottom: 4px;
        }

        .db-stat-label {
          font-size: 13px;
          color: #7096D1;
          font-weight: 500;
        }

        /* ── SECTION HEADER ── */
        .db-section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 24px;
        }

        .db-section-title {
          font-family: 'Outfit', sans-serif;
          font-size: 20px;
          font-weight: 700;
          color: #081F5C;
        }

        .db-section-count {
          font-size: 13px;
          color: #7096D1;
          background: #D0E3FF;
          padding: 4px 12px;
          border-radius: 999px;
          font-weight: 500;
        }

        /* ── EVENT GRID ── */
        .db-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 24px;
        }

        .db-card {
          background: #F8FCFF;
          border: 1px solid #D0E3FF;
          border-radius: 18px;
          overflow: hidden;
          cursor: pointer;
          transition: all 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          animation: fadeUp 0.4s ease both;
          position: relative;
          group: true;
        }

        .db-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 20px 50px rgba(8,31,92,0.13);
          border-color: #7096D1;
        }

        .db-card-img-wrap {
          height: 180px;
          overflow: visible;
          position: relative;
        }

        .db-card-img {
          width: 100%;
          height: 180px;
          object-fit: contain;
          object-position: center;
          background: #081F5C;
          transition: transform 0.5s ease;
          border-radius: 12px 12px 0 0;
          display: block;
        }

        .db-card:hover .db-card-img { transform: scale(1.03); }

        .db-card-img-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(8,31,92,0.5) 0%, transparent 60%);
        }

        .db-card-status {
          position: absolute;
          top: 12px; right: 12px;
          padding: 5px 12px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 700;
          font-family: 'Outfit', sans-serif;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.2s ease;
          border: 2px solid rgba(255,255,255,0.9);
          user-select: none;
          color: #fff;
          text-shadow: 0 1px 3px rgba(0,0,0,0.6);
          background: rgba(0,0,0,0.5);
          backdrop-filter: blur(8px);
        }

        .db-card-status:hover { transform: scale(1.06); background: rgba(0,0,0,0.65); }

        .db-card-status.live { border-color: #34D399; background: rgba(5,150,105,0.8); }
        .db-card-status.closed { border-color: #FCA5A5; background: rgba(220,38,38,0.8); }
        .db-card-status.draft { border-color: rgba(255,255,255,0.7); }

        .db-card-status-hint {
          display: none;
        }

        /* STATUS DROPDOWN — opens downward from badge */
        .db-status-dropdown {
          position: absolute;
          top: 44px; right: 0;
          background: #fff;
          border-radius: 12px;
          box-shadow: 0 8px 32px rgba(8,31,92,0.25);
          border: 1px solid #D0E3FF;
          overflow: hidden;
          z-index: 999;
          min-width: 165px;
          animation: glPopIn 0.2s cubic-bezier(0.175,0.885,0.32,1.275) both;
        }

        @keyframes glPopIn {
          from { opacity:0; transform:scale(0.9) translateY(-8px); }
          to   { opacity:1; transform:scale(1) translateY(0); }
        }

        .db-status-option {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 14px;
          font-size: 13px;
          font-weight: 600;
          font-family: 'Outfit', sans-serif;
          cursor: pointer;
          transition: background 0.15s;
          border: none;
          background: none;
          width: 100%;
          text-align: left;
        }

        .db-status-option:hover { background: #F0F6FF; }
        .db-status-option.active { background: #E7F1FF; }

        .db-status-option-dot {
          width: 8px; height: 8px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .db-card-body {
          padding: 20px;
        }

        .db-card-name {
          font-family: 'Outfit', sans-serif;
          font-size: 17px;
          font-weight: 700;
          color: #081F5C;
          margin-bottom: 14px;
          line-height: 1.3;
        }

        .db-card-meta {
          display: flex;
          flex-direction: column;
          gap: 7px;
          margin-bottom: 16px;
        }

        .db-card-meta-row {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: #334EAC;
        }

        .db-card-meta-icon {
          width: 26px; height: 26px;
          background: #E7F1FF;
          border-radius: 7px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          flex-shrink: 0;
        }

        .db-card-deadline {
          font-size: 12px;
          color: #7096D1;
          padding: 7px 12px;
          background: #E7F1FF;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 16px;
        }

        .db-card-actions {
          display: flex;
          gap: 8px;
        }

        .db-card-btn-primary {
          flex: 1;
          padding: 10px;
          background: linear-gradient(135deg, #334EAC, #4F6FE8);
          color: #fff;
          border: none;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 600;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 3px 12px rgba(51,78,172,0.25);
        }

        .db-card-btn-primary:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(51,78,172,0.4);
        }

        .db-card-btn-secondary {
          padding: 10px 14px;
          background: #E7F1FF;
          color: #334EAC;
          border: 1px solid #D0E3FF;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 600;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .db-card-btn-secondary:hover {
          background: #D0E3FF;
          border-color: #7096D1;
        }

        .db-card-btn-danger {
          padding: 10px 14px;
          background: #FEF2F2;
          color: #DC2626;
          border: 1px solid #FECACA;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 600;
          font-family: 'Outfit', sans-serif;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .db-card-btn-danger:hover {
          background: #FEE2E2;
          border-color: #F87171;
        }

        /* DELETE CONFIRM MODAL */
        .db-modal-overlay {
          position: fixed; inset: 0; z-index: 999;
          background: rgba(8,31,92,0.6);
          backdrop-filter: blur(8px);
          display: flex; align-items: center; justify-content: center;
          animation: fadeIn 0.2s ease;
        }

        @keyframes fadeIn { from{opacity:0} to{opacity:1} }

        .db-modal {
          background: #F8FCFF;
          border-radius: 20px;
          padding: 36px;
          max-width: 380px; width: 90%;
          text-align: center;
          animation: popIn 0.3s cubic-bezier(0.175,0.885,0.32,1.275) both;
          box-shadow: 0 24px 60px rgba(8,31,92,0.2);
        }

        @keyframes popIn {
          from { opacity:0; transform:scale(0.88); }
          to   { opacity:1; transform:scale(1); }
        }

        .db-modal-icon {
          width: 60px; height: 60px;
          background: #FEF2F2; border-radius: 16px;
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 18px; font-size: 26px;
        }

        .db-modal-title {
          font-family: 'Outfit', sans-serif;
          font-size: 20px; font-weight: 700;
          color: #081F5C; margin-bottom: 8px;
        }

        .db-modal-sub {
          font-size: 14px; color: #7096D1;
          line-height: 1.6; margin-bottom: 28px;
        }

        .db-modal-actions {
          display: flex; gap: 10px;
        }

        .db-modal-cancel {
          flex: 1; padding: 12px;
          background: transparent;
          border: 1.5px solid #D0E3FF;
          border-radius: 12px;
          font-size: 14px; font-weight: 600;
          color: #7096D1; cursor: pointer;
          font-family: 'Outfit', sans-serif;
          transition: all 0.2s;
        }

        .db-modal-cancel:hover { border-color: #7096D1; color: #334EAC; background: #F0F6FF; }

        .db-modal-delete {
          flex: 1; padding: 12px;
          background: linear-gradient(135deg, #DC2626, #EF4444);
          border: none; border-radius: 12px;
          font-size: 14px; font-weight: 600;
          color: #fff; cursor: pointer;
          font-family: 'Outfit', sans-serif;
          transition: all 0.2s;
          box-shadow: 0 4px 14px rgba(220,38,38,0.3);
        }

        .db-modal-delete:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(220,38,38,0.45);
        }

        /* ── EMPTY STATE ── */
        .db-empty {
          text-align: center;
          padding: 80px 20px;
          grid-column: 1 / -1;
        }

        .db-empty-icon {
          width: 80px; height: 80px;
          background: #D0E3FF;
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 24px;
          font-size: 32px;
        }

        .db-empty-title {
          font-family: 'Outfit', sans-serif;
          font-size: 22px;
          font-weight: 700;
          color: #081F5C;
          margin-bottom: 8px;
        }

        .db-empty-sub {
          font-size: 15px;
          color: #7096D1;
          margin-bottom: 28px;
        }

        .db-empty-btn {
          padding: 13px 28px;
          background: linear-gradient(135deg, #334EAC, #4F6FE8);
          color: #fff;
          border: none;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 600;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 16px rgba(51,78,172,0.3);
        }

        .db-empty-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(51,78,172,0.45);
        }

        /* ── SHIMMER ── */
        .db-shimmer {
          height: 320px;
          border-radius: 18px;
          background: linear-gradient(90deg, #D0E3FF 25%, #E7F1FF 50%, #D0E3FF 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
        }

        @keyframes shimmer {
          0%   { background-position: -200% 0; }
          100% { background-position:  200% 0; }
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div className="db-root">

        {/* DELETE CONFIRM MODAL */}
        {deleteConfirm && (
          <div className="db-modal-overlay" onClick={() => setDeleteConfirm(null)}>
            <div className="db-modal" onClick={e => e.stopPropagation()}>
              <div className="db-modal-icon">🗑️</div>
              <h3 className="db-modal-title">Delete Event?</h3>
              <p className="db-modal-sub">
                This will permanently delete the event and cannot be undone. Registrations will not be affected.
              </p>
              <div className="db-modal-actions">
                <button className="db-modal-cancel" onClick={() => setDeleteConfirm(null)}>
                  Cancel
                </button>
                <button className="db-modal-delete" onClick={() => handleDelete(deleteConfirm)}>
                  Yes, Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SIDEBAR */}
        <aside className="db-sidebar">
          <div className="db-sidebar-logo">
            <div className="db-logo-mark">
              <span className="db-logo-text">MDC Events</span>
            </div>
            <div className="db-logo-sub">Admin Dashboard</div>
          </div>

          <nav className="db-sidebar-nav">
            <div className="db-nav-label">Main</div>
            <button className="db-nav-item active">
              <span className="db-nav-item-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
                  <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
                </svg>
              </span>
              Dashboard
            </button>
            <button className="db-nav-item" onClick={() => navigate("/create-event")}>
              <span className="db-nav-item-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
                </svg>
              </span>
              Create Event
            </button>
            <button className="db-nav-item" onClick={() => navigate("/")}>
              <span className="db-nav-item-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                  <polyline points="9 22 9 12 15 12 15 22"/>
                </svg>
              </span>
              Public Site
            </button>
          </nav>

          <div className="db-sidebar-bottom">
            <div className="db-user-card">
              <div className="db-user-avatar">A</div>
              <div className="db-user-info">
                <div className="db-user-name">Administrator</div>
                <div className="db-user-role">MDC Admin</div>
              </div>
            </div>
            <button className="db-logout-btn" onClick={logout}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              Logout
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <div className="db-main">

          {/* TOP BAR */}
          <div className="db-topbar">
            <div className="db-topbar-left">
              <button
                className="db-mobile-home"
                onClick={() => navigate("/")}
              >
                ← Home
              </button>
              <h1>Dashboard</h1>
              <p>Welcome back, MDC 👋</p>
            </div>

            <div className="db-search-wrap">
              <span className="db-search-icon">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
              </span>
              <input
                className="db-search"
                placeholder="Search events..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <button className="db-create-btn" onClick={() => navigate("/create-event")}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Create Event
            </button>
          </div>

          {/* CONTENT */}
          <div className="db-content">

            {/* STATS */}
            <div className="db-stats">
              <div className="db-stat-card">
                <div className="db-stat-icon db-stat-icon-blue">📅</div>
                <div>
                  <div className="db-stat-num">{events.length}</div>
                  <div className="db-stat-label">Total Events</div>
                </div>
              </div>
              <div className="db-stat-card">
                <div className="db-stat-icon db-stat-icon-indigo">✅</div>
                <div>
                  <div className="db-stat-num">{events.filter(e => e.status === "live").length}</div>
                  <div className="db-stat-label">Active Events</div>
                </div>
              </div>
              <div className="db-stat-card">
                <div className="db-stat-icon db-stat-icon-cyan">📝</div>
                <div>
                  <div className="db-stat-num">{events.filter(e => e.status === "draft").length}</div>
                  <div className="db-stat-label">Drafts</div>
                </div>
              </div>
            </div>

            {/* EVENTS */}
            <div className="db-section-header">
              <h2 className="db-section-title">All Events</h2>
              <span className="db-section-count">{filtered.length} event{filtered.length !== 1 ? "s" : ""}</span>
            </div>

            <div className="db-grid">
              {!loaded ? (
                [1,2,3].map(i => <div key={i} className="db-shimmer" />)
              ) : filtered.length === 0 ? (
                <div className="db-empty">
                  <div className="db-empty-icon">📭</div>
                  <h3 className="db-empty-title">
                    {search ? "No events found" : "No events yet"}
                  </h3>
                  <p className="db-empty-sub">
                    {search ? `No results for "${search}"` : "Create your first event to get started"}
                  </p>
                  {!search && (
                    <button className="db-empty-btn" onClick={() => navigate("/create-event")}>
                      + Create First Event
                    </button>
                  )}
                </div>
              ) : (
                filtered.map((e, i) => (
                  <div
                    key={e.id}
                    className="db-card"
                    style={{ animationDelay: `${i * 0.06}s`, cursor: "pointer" }}
                    onClick={() => navigate(`/admin/event/${e.id}`)}
                  >
                    <div className="db-card-img-wrap">
                      <img
                        className="db-card-img"
                        src={e.image && e.image.trim() !== ""
                          ? e.image
                          : "https://images.unsplash.com/photo-1511578314322-379afb476865?w=600"}
                        alt={e.name}
                      />
                      <div className="db-card-img-overlay" />
                      <span
                        className={`db-card-status ${e.status || "draft"}`}
                        onClick={(ev) => { ev.stopPropagation(); setStatusDropdown(statusDropdown === e.id ? null : e.id); }}
                        title="Click to change status"
                      >
                        {e.status === "live" ? "🟢 Live" : e.status === "closed" ? "🔴 Closed" : "⚪ Draft"}
                      </span>

                      {statusDropdown === e.id && (
                        <div className="db-status-dropdown" onClick={ev => ev.stopPropagation()}>
                          {[
                            { value: "draft",  label: "Draft",  dot: "#94A3B8", desc: "Hidden from public" },
                            { value: "live",   label: "Live",   dot: "#059669", desc: "Visible to public" },
                            { value: "closed", label: "Closed", dot: "#DC2626", desc: "Completed event" },
                          ].map(opt => (
                            <button
                              key={opt.value}
                              className={`db-status-option ${(e.status || "draft") === opt.value ? "active" : ""}`}
                              onClick={(ev) => handleStatusChange(ev, e.id, opt.value)}
                            >
                              <span className="db-status-option-dot" style={{ background: opt.dot }} />
                              <span>
                                <div style={{ color: "#081F5C" }}>{opt.label}</div>
                                <div style={{ fontSize: 11, color: "#7096D1", fontWeight: 400 }}>{opt.desc}</div>
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="db-card-body">
                      <h3 className="db-card-name">{e.name}</h3>

                      <div className="db-card-meta">
                        <div className="db-card-meta-row">
                          <span className="db-card-meta-icon">📅</span>
                          {formatDate(e.date)}
                        </div>
                        <div className="db-card-meta-row">
                          <span className="db-card-meta-icon">⏰</span>
                          {formatTime(e.startTime)} to {formatTime(e.endTime)}
                        </div>
                        <div className="db-card-meta-row">
                          <span className="db-card-meta-icon">📍</span>
                          {e.venue}
                        </div>
                      </div>

                      {e.deadlineDate && (
                        <div className="db-card-deadline">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                          </svg>
                          Deadline: {formatDate(e.deadlineDate)} {e.deadlineTime && formatTime(e.deadlineTime)}
                        </div>
                      )}

                      <div className="db-card-actions">
                        <button
                          className="db-card-btn-primary"
                          onClick={(ev) => { ev.stopPropagation(); navigate(`/admin/event/${e.id}`); }}
                        >
                          Open Workspace →
                        </button>
                        <button
                          className="db-card-btn-secondary"
                          onClick={(ev) => { ev.stopPropagation(); navigate(`/edit-event/${e.id}`); }}
                          title="Edit Event"
                        >
                          ✏️
                        </button>
                        <button
                          className="db-card-btn-danger"
                          onClick={(ev) => { ev.stopPropagation(); setDeleteConfirm(e.id); }}
                          title="Delete Event"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}