import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { collection, getDocs, query, where, updateDoc, doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";

export default function GuestListPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const [guests, setGuests] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loaded, setLoaded] = useState(false);
  const [sortCol, setSortCol] = useState(null);
  const [sortDir, setSortDir] = useState("asc");
  const [editGuest, setEditGuest] = useState(null);
  const [editData, setEditData] = useState({});
  const [editSaving, setEditSaving] = useState(false);
  const [formFields, setFormFields] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      // Fetch guests
      const q = query(collection(db, "registrations"), where("eventId", "==", eventId));
      const snap = await getDocs(q);
      setGuests(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoaded(true);

      // Fetch form fields for dropdown options
      const formSnap = await getDoc(doc(db, "forms", eventId));
      if (formSnap.exists()) setFormFields(formSnap.data().fields || []);
    };
    fetchData();
  }, [eventId]);

  const openEdit = (guest) => {
    setEditGuest(guest);
    setEditData({ ...guest });
  };

  const closeEdit = () => {
    setEditGuest(null);
    setEditData({});
  };

  const saveEdit = async () => {
    setEditSaving(true);
    try {
      const { id, ...dataToSave } = editData;
      await updateDoc(doc(db, "registrations", editGuest.id), dataToSave);
      setGuests(prev => prev.map(g => g.id === editGuest.id ? { ...editData } : g));
      closeEdit();
    } catch (err) {
      console.error(err);
    }
    setEditSaving(false);
  };


  const highlightText = (text) => {
    if (!search) return text;
    const regex = new RegExp(`(${search})`, "gi");
    const parts = String(text).split(regex);
    return parts.map((part, i) =>
      part.toLowerCase() === search.toLowerCase()
        ? <mark key={i} style={{background:"#D0E3FF",color:"#081F5C",borderRadius:3,padding:"0 2px"}}>{part}</mark>
        : part
    );
  };

  const exportCSV = () => {
    if (guests.length === 0) return;
    const headers = Object.keys(guests[0]);
    const rows = guests.map(g => headers.map(h => `"${g[h] ?? ""}"`).join(","));
    const csvContent = headers.join(",") + "\n" + rows.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url; link.download = "guest_list.csv"; link.click();
  };

  const handleSort = (col) => {
    if (sortCol === col) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortCol(col); setSortDir("asc"); }
  };

  const filteredGuests = guests
    .filter(g => {
      const matchesSearch =
        g.name?.toLowerCase().includes(search.toLowerCase()) ||
        g.email?.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === "all" || g.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      if (!sortCol) return 0;
      const av = String(a[sortCol] || "").toLowerCase();
      const bv = String(b[sortCol] || "").toLowerCase();
      return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
    });

  // Build columns from form field order if available
  const preferredOrder = formFields.length > 0
    ? [...formFields.map(f => f.id), "status"]
    : ["name", "email", "regNumber", "year", "department", "gender", "status"];

  const columns = guests.length > 0
    ? [
        ...preferredOrder.filter(c => Object.keys(guests[0]).includes(c)),
        ...Object.keys(guests[0]).filter(c =>
          !preferredOrder.includes(c) &&
          c !== "id" && c !== "eventId" && c !== "ticketId" && c !== "createdAt" && c !== "qrUrl"
        )
      ]
    : [];

  const statusCounts = {
    all: guests.length,
    registered: guests.filter(g => g.status === "registered").length,
    attended: guests.filter(g => g.status === "attended").length,
    notgoing: guests.filter(g => g.status === "notgoing").length,
  };

  const statusConfig = {
    registered: { label: "Registered", color: "#334EAC", bg: "#E7F1FF", border: "#D0E3FF", dot: "#334EAC" },
    attended:   { label: "Attended",   color: "#059669", bg: "#ECFDF5", border: "#A7F3D0", dot: "#059669" },
    notgoing:   { label: "Not Going",  color: "#DC2626", bg: "#FEF2F2", border: "#FECACA", dot: "#DC2626" },
  };

  const getStatusBadge = (status) => {
    const cfg = statusConfig[status] || statusConfig.registered;
    return (
      <span style={{
        display: "inline-flex", alignItems: "center", gap: 5,
        padding: "4px 10px", borderRadius: 999,
        fontSize: 12, fontWeight: 600,
        color: cfg.color, background: cfg.bg,
        border: `1px solid ${cfg.border}`,
        fontFamily: "'Outfit', sans-serif",
        whiteSpace: "nowrap",
      }}>
        <span style={{width:6,height:6,borderRadius:"50%",background:cfg.dot,display:"inline-block"}} />
        {cfg.label}
      </span>
    );
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }

        .gl-root {
          min-height: 100vh;
          background: #E7F1FF;
          font-family: 'DM Sans', sans-serif;
          color: #081F5C;
        }

        /* TOPBAR */
        .gl-topbar {
          position: sticky; top: 0; z-index: 100;
          height: 64px;
          display: flex; align-items: center; justify-content: space-between;
          padding: 0 40px;
          background: rgba(8,31,92,0.96);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255,255,255,0.07);
        }

        .gl-topbar-left { display: flex; align-items: center; gap: 14px; }

        .gl-back-btn {
          display: flex; align-items: center; gap: 6px;
          font-size: 13px; font-weight: 500;
          color: rgba(255,255,255,0.5);
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 8px; padding: 7px 14px;
          cursor: pointer; font-family: 'DM Sans', sans-serif;
          transition: all 0.2s;
        }
        .gl-back-btn:hover { background: rgba(255,255,255,0.1); color: #fff; }

        .gl-topbar-divider { width:1px; height:18px; background: rgba(255,255,255,0.1); }

        .gl-topbar-title {
          font-family: 'Outfit', sans-serif;
          font-size: 15px; font-weight: 700; color: #fff;
        }

        .gl-topbar-right { display: flex; align-items: center; gap: 10px; }

        .gl-scanner-btn {
          display: flex; align-items: center; gap: 7px;
          padding: 8px 16px;
          background: linear-gradient(135deg, #334EAC, #4F6FE8);
          color: #fff; border: none; border-radius: 9px;
          font-size: 13px; font-weight: 600;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer; transition: all 0.25s;
          box-shadow: 0 4px 12px rgba(51,78,172,0.35);
        }
        .gl-scanner-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 18px rgba(51,78,172,0.5); }

        .gl-export-btn {
          display: flex; align-items: center; gap: 7px;
          padding: 8px 16px;
          background: rgba(255,255,255,0.07);
          color: rgba(255,255,255,0.7);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 9px; font-size: 13px; font-weight: 500;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer; transition: all 0.2s;
        }
        .gl-export-btn:hover { background: rgba(255,255,255,0.12); color: #fff; }

        /* CONTENT */
        .gl-content { padding: 32px 40px 60px; max-width: 1400px; margin: 0 auto; }

        .gl-mobile-back {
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
          margin-bottom: 16px;
          padding: 0;
        }

        /* STAT CARDS */
        .gl-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          margin-bottom: 28px;
        }

        .gl-stat {
          background: #F8FCFF;
          border: 1px solid #D0E3FF;
          border-radius: 14px;
          padding: 18px 20px;
          display: flex; align-items: center; gap: 14px;
          cursor: pointer;
          transition: all 0.25s ease;
          position: relative;
          overflow: hidden;
        }

        .gl-stat::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 3px;
          opacity: 0;
          transition: opacity 0.25s;
        }

        .gl-stat:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(8,31,92,0.08); }
        .gl-stat.active { border-color: #334EAC; box-shadow: 0 0 0 3px rgba(51,78,172,0.1); }
        .gl-stat.active::before { opacity: 1; }

        .gl-stat-icon {
          width: 38px; height: 38px;
          border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          font-size: 17px; flex-shrink: 0;
        }

        .gl-stat-num {
          font-family: 'Outfit', sans-serif;
          font-size: 24px; font-weight: 800; color: #081F5C; line-height: 1;
          margin-bottom: 2px;
        }

        .gl-stat-label { font-size: 12px; color: #7096D1; font-weight: 500; }

        /* FILTERS */
        .gl-filters {
          display: flex; align-items: center; gap: 12px;
          margin-bottom: 20px; flex-wrap: wrap;
        }

        .gl-search-wrap { position: relative; flex: 1; max-width: 360px; }

        .gl-search-icon {
          position: absolute; left: 13px; top: 50%;
          transform: translateY(-50%); color: #7096D1; display: flex;
        }

        .gl-search {
          width: 100%;
          padding: 11px 14px 11px 38px;
          background: #F8FCFF;
          border: 1.5px solid #D0E3FF;
          border-radius: 11px;
          font-size: 14px; font-family: 'DM Sans', sans-serif;
          color: #081F5C; outline: none; transition: all 0.2s;
        }
        .gl-search:focus { border-color: #334EAC; box-shadow: 0 0 0 3px rgba(51,78,172,0.08); }
        .gl-search::placeholder { color: #A8C4FF; }

        .gl-result-count {
          font-size: 13px; color: #7096D1; font-weight: 500;
          padding: 8px 14px; background: #F8FCFF;
          border: 1px solid #D0E3FF; border-radius: 9px;
          margin-left: auto;
        }

        /* TABLE */
        .gl-table-wrap {
          background: #F8FCFF;
          border: 1px solid #D0E3FF;
          border-radius: 18px;
          overflow: hidden;
          box-shadow: 0 4px 20px rgba(8,31,92,0.05);
        }

        .gl-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }

        .gl-table thead { background: #E7F1FF; }

        .gl-th {
          text-align: left;
          padding: 14px 18px;
          font-family: 'Outfit', sans-serif;
          font-size: 11px; font-weight: 700;
          letter-spacing: 0.08em; text-transform: uppercase;
          color: #334EAC;
          border-bottom: 1.5px solid #D0E3FF;
          cursor: pointer;
          user-select: none;
          white-space: nowrap;
          transition: background 0.2s;
        }

        .gl-th:hover { background: #D0E3FF; }

        .gl-th-inner {
          display: flex; align-items: center; gap: 6px;
        }

        .gl-sort-icon { color: #7096D1; display: flex; flex-shrink: 0; }
        .gl-sort-icon.active { color: #334EAC; }

        .gl-td {
          padding: 14px 18px;
          border-bottom: 1px solid #EEF4FF;
          color: #081F5C; vertical-align: middle;
          max-width: 200px;
          overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }

        .gl-tr { transition: background 0.15s; cursor: pointer; }
        .gl-tr:hover td { background: #F0F6FF; }
        .gl-tr:last-child td { border-bottom: none; }

        /* Edit button in row */
        .gl-edit-btn {
          padding: 5px 12px;
          background: #E7F1FF;
          border: 1px solid #D0E3FF;
          border-radius: 7px;
          font-size: 12px;
          font-weight: 600;
          color: #334EAC;
          cursor: pointer;
          font-family: 'Outfit', sans-serif;
          transition: all 0.2s;
          white-space: nowrap;
        }
        .gl-edit-btn:hover { background: #334EAC; color: #fff; border-color: #334EAC; }

        /* EDIT MODAL */
        .gl-modal-overlay {
          position: fixed; inset: 0; z-index: 999;
          background: rgba(8,31,92,0.6);
          backdrop-filter: blur(8px);
          display: flex; align-items: center; justify-content: center;
          padding: 20px;
          animation: glFadeIn 0.2s ease;
        }
        @keyframes glFadeIn { from{opacity:0} to{opacity:1} }

        .gl-modal {
          background: #F8FCFF;
          border-radius: 22px;
          width: 100%; max-width: 520px;
          max-height: 90vh;
          overflow-y: auto;
          animation: glPopIn 0.3s cubic-bezier(0.175,0.885,0.32,1.275) both;
          box-shadow: 0 24px 60px rgba(8,31,92,0.25);
        }
        @keyframes glPopIn {
          from { opacity:0; transform:scale(0.9); }
          to   { opacity:1; transform:scale(1); }
        }

        .gl-modal-header {
          padding: 24px 28px 20px;
          border-bottom: 1px solid #E7F1FF;
          display: flex; align-items: center; justify-content: space-between;
        }

        .gl-modal-title {
          font-family: 'Outfit', sans-serif;
          font-size: 18px; font-weight: 700; color: #081F5C;
        }

        .gl-modal-sub { font-size: 13px; color: #7096D1; margin-top: 2px; }

        .gl-modal-close {
          width: 34px; height: 34px;
          background: #E7F1FF; border: none; border-radius: 9px;
          cursor: pointer; display: flex; align-items: center; justify-content: center;
          color: #7096D1; transition: all 0.2s; font-size: 16px;
        }
        .gl-modal-close:hover { background: #D0E3FF; color: #334EAC; }

        .gl-modal-body {
          padding: 24px 28px;
          display: grid; grid-template-columns: 1fr 1fr; gap: 16px;
        }

        .gl-modal-field {
          display: flex; flex-direction: column; gap: 6px;
        }

        .gl-modal-field.full { grid-column: 1 / -1; }

        .gl-modal-label {
          font-size: 11px; font-weight: 700;
          letter-spacing: 0.1em; text-transform: uppercase;
          color: #334EAC; font-family: 'Outfit', sans-serif;
        }

        .gl-modal-input, .gl-modal-select {
          width: 100%; padding: 10px 14px;
          background: #fff; border: 1.5px solid #D0E3FF;
          border-radius: 10px; font-size: 14px;
          font-family: 'Outfit', sans-serif;
          color: #081F5C; outline: none;
          transition: all 0.2s;
        }
        .gl-modal-input:focus, .gl-modal-select:focus {
          border-color: #334EAC;
          box-shadow: 0 0 0 3px rgba(51,78,172,0.08);
        }

        .gl-modal-footer {
          padding: 16px 28px 24px;
          display: flex; gap: 10px; justify-content: flex-end;
          border-top: 1px solid #E7F1FF;
        }

        .gl-modal-cancel {
          padding: 10px 22px;
          background: transparent; border: 1.5px solid #D0E3FF;
          border-radius: 10px; font-size: 14px; font-weight: 600;
          color: #7096D1; cursor: pointer;
          font-family: 'Outfit', sans-serif;
          transition: all 0.2s;
        }
        .gl-modal-cancel:hover { border-color: #7096D1; color: #334EAC; }

        .gl-modal-save {
          padding: 10px 24px;
          background: linear-gradient(135deg, #334EAC, #4F6FE8);
          border: none; border-radius: 10px;
          font-size: 14px; font-weight: 600; color: #fff;
          cursor: pointer; font-family: 'Outfit', sans-serif;
          transition: all 0.2s;
          display: flex; align-items: center; gap: 8px;
          box-shadow: 0 4px 14px rgba(51,78,172,0.3);
        }
        .gl-modal-save:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(51,78,172,0.45); }
        .gl-modal-save:disabled { opacity: 0.6; cursor: not-allowed; }
        .gl-modal-spinner { width:14px; height:14px; border:2px solid rgba(255,255,255,0.3); border-top-color:#fff; border-radius:50%; animation:spin 0.7s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* Empty */
        .gl-empty {
          text-align: center; padding: 80px 20px;
        }

        .gl-empty-icon {
          width: 72px; height: 72px;
          background: #D0E3FF; border-radius: 18px;
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 20px; font-size: 30px;
        }

        .gl-empty-title {
          font-family: 'Outfit', sans-serif;
          font-size: 20px; font-weight: 700; color: #081F5C; margin-bottom: 8px;
        }

        .gl-empty-sub { font-size: 14px; color: #7096D1; }

        /* Shimmer */
        .gl-shimmer-row {
          display: flex; gap: 16px; padding: 16px 18px;
          border-bottom: 1px solid #EEF4FF;
        }

        .gl-shimmer-cell {
          height: 14px; border-radius: 4px;
          background: linear-gradient(90deg, #D0E3FF 25%, #E7F1FF 50%, #D0E3FF 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
          flex-shrink: 0;
        }

        @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }

        @media (max-width: 900px) {
          .gl-topbar { padding: 0 20px; }
          .gl-content { padding: 24px 16px 60px; }
          .gl-stats { grid-template-columns: repeat(2,1fr); }
          .gl-table-wrap { overflow-x: auto; }
        }

        @media (max-width: 768px) {
          .gl-topbar { height: auto; padding: 12px 16px; flex-wrap: wrap; gap: 10px; }
          .gl-topbar-title { font-size: 16px; }
          .gl-export-btn span, .gl-scanner-btn span { display: none; }
          .gl-export-btn, .gl-scanner-btn { padding: 9px 12px; }
          .gl-stats { grid-template-columns: repeat(2,1fr); gap: 10px; margin-bottom: 16px; }
          .gl-stat-card { padding: 14px; }
          .gl-stat-num { font-size: 22px; }
          .gl-search-bar { padding: 10px 14px; font-size: 13px; }
          .gl-table-wrap { border-radius: 12px; }
          .gl-modal-body { grid-template-columns: 1fr; }
          .gl-modal { max-height: 85vh; }
          .gl-mobile-back { display: flex !important; }
        }

        @media (max-width: 480px) {
          .gl-stats { grid-template-columns: 1fr 1fr; gap: 8px; }
          .gl-back-btn span { display: none; }
          .gl-content { padding: 16px 12px 48px; }
        }
      `}</style>

      {/* EDIT GUEST MODAL */}
      {editGuest && (
        <div className="gl-modal-overlay" onClick={closeEdit}>
          <div className="gl-modal" onClick={e => e.stopPropagation()}>
            <div className="gl-modal-header">
              <div>
                <div className="gl-modal-title">Edit Participant</div>
                <div className="gl-modal-sub">Update details for {editGuest.name}</div>
              </div>
              <button className="gl-modal-close" onClick={closeEdit}>✕</button>
            </div>
            <div className="gl-modal-body">
              {Object.entries(editData)
                .filter(([key]) => !["id","eventId","ticketId","createdAt","qrUrl"].includes(key))
                .map(([key, val]) => {
                  // Find matching form field for this key
                  const formField = formFields.find(f =>
                    f.label?.toLowerCase().replace(/\s+/g,"") === key.toLowerCase().replace(/\s+/g,"") ||
                    f.id === key
                  );
                  const hasOptions = formField && formField.options && formField.options.length > 0;

                  return (
                    <div key={key} className={`gl-modal-field ${key === "name" || key === "email" ? "full" : ""}`}>
                      <label className="gl-modal-label">{key.charAt(0).toUpperCase() + key.slice(1)}</label>
                      {key === "status" ? (
                        <select className="gl-modal-select" value={val || ""} onChange={e => setEditData(prev => ({ ...prev, [key]: e.target.value }))}>
                          <option value="registered">Registered</option>
                          <option value="attended">Attended</option>
                          <option value="notgoing">Not Going</option>
                        </select>
                      ) : hasOptions ? (
                        <select className="gl-modal-select" value={val || ""} onChange={e => setEditData(prev => ({ ...prev, [key]: e.target.value }))}>
                          <option value="">Select {key}</option>
                          {formField.options.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      ) : key === "gender" ? (
                        <select className="gl-modal-select" value={val || ""} onChange={e => setEditData(prev => ({ ...prev, [key]: e.target.value }))}>
                          <option value="">Select</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                          <option value="Prefer not to say">Prefer not to say</option>
                        </select>
                      ) : (
                        <input className="gl-modal-input" value={val || ""} onChange={e => setEditData(prev => ({ ...prev, [key]: e.target.value }))} />
                      )}
                    </div>
                  );
                })
              }
            </div>
            <div className="gl-modal-footer">
              <button className="gl-modal-cancel" onClick={closeEdit}>Cancel</button>
              <button className="gl-modal-save" onClick={saveEdit} disabled={editSaving}>
                {editSaving ? <><div className="gl-modal-spinner" /> Saving...</> : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="gl-root">

        {/* TOPBAR */}
        <div className="gl-topbar">
          <div className="gl-topbar-left">
            <button className="gl-back-btn" onClick={() => navigate(`/admin/event/${eventId}`)}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
              </svg>
              Workspace
            </button>
            <div className="gl-topbar-divider" />
            <span className="gl-topbar-title">Guest List</span>
          </div>

          <div className="gl-topbar-right">
            <button className="gl-export-btn" onClick={exportCSV}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
              Export CSV
            </button>
            <button className="gl-scanner-btn" onClick={() => navigate(`/scanner/${eventId}`)}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="23 7 23 1 17 1"/><line x1="23" y1="1" x2="16" y2="8"/>
                <polyline points="1 17 1 23 7 23"/><line x1="1" y1="23" x2="8" y2="16"/>
                <polyline points="23 17 23 23 17 23"/><line x1="23" y1="23" x2="16" y2="16"/>
                <polyline points="1 7 1 1 7 1"/><line x1="1" y1="1" x2="8" y2="8"/>
              </svg>
              QR Scanner
            </button>
          </div>
        </div>

        <div className="gl-content">
          <button onClick={() => navigate(`/admin/event/${eventId}`)} className="gl-mobile-back">
            ← Back to Workspace
          </button>

          {/* STATS */}
          <div className="gl-stats">
            {[
              { key: "all", label: "Total", icon: "👥", color: "#334EAC", bg: "#E7F1FF", bar: "linear-gradient(90deg,#334EAC,#4F6FE8)" },
              { key: "registered", label: "Registered", icon: "📝", color: "#334EAC", bg: "#E7F1FF", bar: "linear-gradient(90deg,#334EAC,#4F6FE8)" },
              { key: "attended", label: "Attended", icon: "✅", color: "#059669", bg: "#ECFDF5", bar: "linear-gradient(90deg,#059669,#10B981)" },
              { key: "notgoing", label: "Not Going", icon: "❌", color: "#DC2626", bg: "#FEF2F2", bar: "linear-gradient(90deg,#DC2626,#EF4444)" },
            ].map(s => (
              <div
                key={s.key}
                className={`gl-stat ${statusFilter === s.key ? "active" : ""}`}
                style={{"--bar": s.bar}}
                onClick={() => setStatusFilter(s.key)}
              >
                <style>{`.gl-stat.active::before { background: var(--bar); }`}</style>
                <div className="gl-stat-icon" style={{background: s.bg, fontSize: 18}}>
                  {s.icon}
                </div>
                <div>
                  <div className="gl-stat-num">{statusCounts[s.key]}</div>
                  <div className="gl-stat-label">{s.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* FILTERS */}
          <div className="gl-filters">
            <div className="gl-search-wrap">
              <span className="gl-search-icon">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
              </span>
              <input
                className="gl-search"
                placeholder="Search by name or email..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <span className="gl-result-count">
              {filteredGuests.length} of {guests.length} participant{guests.length !== 1 ? "s" : ""}
            </span>
          </div>

          {/* TABLE */}
          <div className="gl-table-wrap">
            {!loaded ? (
              <table className="gl-table">
                <tbody>
                  {[1,2,3,4,5].map(i => (
                    <tr key={i}>
                      <td style={{padding:0}}>
                        <div className="gl-shimmer-row">
                          {[120,180,140,100,80].map((w,j) => (
                            <div key={j} className="gl-shimmer-cell" style={{width:w}} />
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : filteredGuests.length === 0 ? (
              <div className="gl-empty">
                <h3 className="gl-empty-title">
                  {search ? "No results found" : "No participants yet"}
                </h3>
                <p className="gl-empty-sub">
                  {search ? `No participants match "${search}"` : "Participants will appear here once they register"}
                </p>
              </div>
            ) : (
              <table className="gl-table">
                <thead>
                  <tr>
                    <th className="gl-th" style={{width:48}}>
                      <div className="gl-th-inner">#</div>
                    </th>
                    {columns.map(col => (
                      <th key={col} className="gl-th" onClick={() => handleSort(col)}>
                        <div className="gl-th-inner">
                          {col}
                          <span className={`gl-sort-icon ${sortCol === col ? "active" : ""}`}>
                            {sortCol === col
                              ? sortDir === "asc"
                                ? <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="18 15 12 9 6 15"/></svg>
                                : <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
                              : <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="12 5 12 19"/><polyline points="8 9 12 5 16 9"/><polyline points="8 15 12 19 16 15"/></svg>
                            }
                          </span>
                        </div>
                      </th>
                    ))}
                    <th className="gl-th" style={{width:90}}>
                      <div className="gl-th-inner">Actions</div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredGuests.map((g, i) => (
                    <tr key={g.id} className="gl-tr">
                      <td className="gl-td" style={{color:"#A8C4FF",fontFamily:"'JetBrains Mono',monospace",fontSize:12}}>
                        {String(i + 1).padStart(2, "0")}
                      </td>
                      {columns.map(col => (
                        <td key={col} className="gl-td">
                          {col === "status"
                            ? getStatusBadge(g[col])
                            : col === "email"
                              ? <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:12,color:"#334EAC"}}>{highlightText(g[col] || "-")}</span>
                              : highlightText(g[col] || "-")
                          }
                        </td>
                      ))}
                      <td className="gl-td">
                        <button className="gl-edit-btn" onClick={() => openEdit(g)}>✏️ Edit</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </>
  );
}