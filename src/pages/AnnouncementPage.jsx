import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { collection, getDocs, query, where, addDoc } from "firebase/firestore";
import { db } from "../firebase";
import emailjs from "@emailjs/browser";

export default function AnnouncementPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [target, setTarget] = useState("all");
  const [recipients, setRecipients] = useState([]);
  const [allRegistrations, setAllRegistrations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  // Pre-fetch all registrations on load
  useEffect(() => {
    const fetchRegs = async () => {
      const q = query(collection(db, "registrations"), where("eventId", "==", eventId));
      const snap = await getDocs(q);
      const data = snap.docs.map(d => d.data());
      setAllRegistrations(data);
      setRecipients(data); // default is "all"
    };
    fetchRegs();
  }, [eventId]);

  // Update recipients count whenever target changes
  useEffect(() => {
    if (allRegistrations.length === 0) return;
    const filtered = target === "all"
      ? allRegistrations
      : allRegistrations.filter(r => r.status === target);
    setRecipients(filtered);
  }, [target, allRegistrations]);

  const targetOptions = [
    { value: "all",        label: "All Participants", icon: "👥", desc: "Everyone who registered" },
    { value: "registered", label: "Registered Only",  icon: "📝", desc: "Still planning to attend" },
    { value: "attended",   label: "Attended Only",    icon: "✅", desc: "Already checked in" },
    { value: "notgoing",   label: "Not Going",        icon: "❌", desc: "Cancelled registration" },
  ];

  const [sentCount, setSentCount] = useState(0);

  const sendAnnouncement = async () => {
    if (!subject || !message || recipients.length === 0) return;
    setLoading(true);
    setSentCount(0);

    let count = 0;
    for (const r of recipients) {
      if (r.email) {
        await emailjs.send(
          "service_i3rmsyn",
          "template_wi9hdoa",
          {
            to_email: r.email,
            name: r.name || "Participant",
            event_name: subject,
            message: message,
          },
          "GTKU7NyXN-3-2DuUK"
        ).then(() => { count++; setSentCount(count); })
         .catch(err => console.error("Email failed for", r.email, err));
      }
    }
    await addDoc(collection(db, "announcements"), {
      eventId, subject, message, target,
      recipientsCount: recipients.length,
      createdAt: new Date().toISOString()
    });
    setLoading(false);
    setSent(true);
    setTimeout(() => setSent(false), 4000);
  };

  const statusConfig = {
    registered: { color: "#334EAC", bg: "#E7F1FF", label: "Registered" },
    attended:   { color: "#059669", bg: "#ECFDF5", label: "Attended" },
    notgoing:   { color: "#DC2626", bg: "#FEF2F2", label: "Not Going" },
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }

        .ap-root {
          min-height: 100vh;
          background: #E7F1FF;
          font-family: 'DM Sans', sans-serif;
          color: #081F5C;
        }

        /* TOPBAR */
        .ap-topbar {
          position: sticky; top: 0; z-index: 100;
          height: 64px;
          display: flex; align-items: center; justify-content: space-between;
          padding: 0 40px;
          background: rgba(8,31,92,0.96);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255,255,255,0.07);
        }

        .ap-topbar-left { display: flex; align-items: center; gap: 14px; }

        .ap-back-btn {
          display: flex; align-items: center; gap: 6px;
          font-size: 13px; font-weight: 500;
          color: rgba(255,255,255,0.5);
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 8px; padding: 7px 14px;
          cursor: pointer; font-family: 'DM Sans', sans-serif;
          transition: all 0.2s;
        }
        .ap-back-btn:hover { background: rgba(255,255,255,0.1); color: #fff; }

        .ap-topbar-divider { width:1px; height:18px; background: rgba(255,255,255,0.1); }

        .ap-topbar-title {
          font-family: 'Outfit', sans-serif;
          font-size: 15px; font-weight: 700; color: #fff;
        }

        /* SUCCESS TOAST */
        .ap-toast {
          position: fixed;
          bottom: 28px; right: 28px;
          z-index: 999;
          display: flex; align-items: center; gap: 12px;
          background: #081F5C;
          border: 1px solid rgba(51,78,172,0.4);
          border-radius: 14px;
          padding: 14px 20px;
          box-shadow: 0 16px 40px rgba(8,31,92,0.3);
          animation: toastIn 0.4s cubic-bezier(0.175,0.885,0.32,1.275) both;
        }

        @keyframes toastIn {
          from { opacity:0; transform: translateY(20px) scale(0.95); }
          to   { opacity:1; transform: translateY(0) scale(1); }
        }

        .ap-toast-icon {
          width: 36px; height: 36px;
          background: linear-gradient(135deg, #334EAC, #4F6FE8);
          border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }

        .ap-toast-title {
          font-family: 'Outfit', sans-serif;
          font-size: 14px; font-weight: 700; color: #fff;
          margin-bottom: 2px;
        }

        .ap-toast-sub { font-size: 12px; color: rgba(112,150,209,0.8); }

        /* CONTENT */
        .ap-content {
          max-width: 1200px;
          margin: 0 auto;
          padding: 40px 40px 80px;
          display: grid;
          grid-template-columns: 1fr 380px;
          gap: 28px;
          align-items: start;
        }

        /* LEFT - COMPOSER */
        .ap-composer {}

        .ap-section-label {
          font-size: 10px; font-weight: 700;
          letter-spacing: 0.15em; text-transform: uppercase;
          color: #7096D1; margin-bottom: 8px;
          font-family: 'Outfit', sans-serif;
        }

        .ap-section-title {
          font-family: 'Outfit', sans-serif;
          font-size: 22px; font-weight: 700;
          color: #081F5C; margin-bottom: 24px;
        }

        /* Target selector */
        .ap-target-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
          margin-bottom: 24px;
        }

        .ap-target-btn {
          display: flex; align-items: center; gap: 12px;
          padding: 14px 16px;
          background: #F8FCFF;
          border: 1.5px solid #D0E3FF;
          border-radius: 13px;
          cursor: pointer;
          transition: all 0.25s ease;
          text-align: left;
        }

        .ap-target-btn:hover { border-color: #7096D1; background: #F0F6FF; }

        .ap-target-btn.active {
          border-color: #334EAC;
          background: #EEF4FF;
          box-shadow: 0 0 0 3px rgba(51,78,172,0.1);
        }

        .ap-target-icon {
          width: 38px; height: 38px;
          border-radius: 10px;
          background: #E7F1FF;
          display: flex; align-items: center; justify-content: center;
          font-size: 17px; flex-shrink: 0;
          transition: all 0.25s;
        }

        .ap-target-btn.active .ap-target-icon {
          background: linear-gradient(135deg, #334EAC, #4F6FE8);
        }

        .ap-target-label {
          font-size: 13px; font-weight: 600; color: #081F5C; margin-bottom: 2px;
          font-family: 'Outfit', sans-serif;
        }

        .ap-target-desc { font-size: 12px; color: #7096D1; }

        /* Form card */
        .ap-form-card {
          background: #F8FCFF;
          border: 1px solid #D0E3FF;
          border-radius: 18px;
          padding: 28px;
        }

        .ap-field { margin-bottom: 20px; }

        .ap-label {
          display: block;
          font-size: 11px; font-weight: 700;
          letter-spacing: 0.1em; text-transform: uppercase;
          color: #334EAC; margin-bottom: 8px;
          font-family: 'Outfit', sans-serif;
        }

        .ap-input, .ap-textarea {
          width: 100%;
          padding: 13px 16px;
          background: #fff;
          border: 1.5px solid #D0E3FF;
          border-radius: 12px;
          font-size: 14px; font-family: 'DM Sans', sans-serif;
          color: #081F5C; outline: none;
          transition: all 0.22s ease;
        }

        .ap-input:focus, .ap-textarea:focus {
          border-color: #334EAC;
          box-shadow: 0 0 0 4px rgba(51,78,172,0.08);
        }

        .ap-input::placeholder, .ap-textarea::placeholder { color: #A8C4FF; }

        .ap-textarea { resize: vertical; min-height: 140px; line-height: 1.7; }

        /* Char count */
        .ap-char-count {
          font-size: 12px; color: #A8C4FF;
          text-align: right; margin-top: 5px;
        }

        /* Preview box */
        .ap-preview {
          background: #E7F1FF;
          border: 1px solid #D0E3FF;
          border-radius: 12px;
          padding: 16px;
          margin-bottom: 20px;
        }

        .ap-preview-label {
          font-size: 10px; font-weight: 700;
          letter-spacing: 0.1em; text-transform: uppercase;
          color: #7096D1; margin-bottom: 8px;
          font-family: 'Outfit', sans-serif;
        }

        .ap-preview-subject {
          font-family: 'Outfit', sans-serif;
          font-size: 15px; font-weight: 700; color: #081F5C; margin-bottom: 6px;
        }

        .ap-preview-message {
          font-size: 13px; color: #334EAC; line-height: 1.6;
          white-space: pre-wrap;
        }

        /* Send button */
        .ap-send-btn {
          width: 100%;
          padding: 14px;
          background: linear-gradient(135deg, #334EAC, #4F6FE8);
          color: #fff; border: none; border-radius: 13px;
          font-size: 15px; font-weight: 600;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer; transition: all 0.3s ease;
          box-shadow: 0 6px 20px rgba(51,78,172,0.3);
          display: flex; align-items: center; justify-content: center;
          gap: 10px; position: relative; overflow: hidden;
        }

        .ap-send-btn::before {
          content: ''; position: absolute; inset: 0;
          background: linear-gradient(135deg, #081F5C, #334EAC);
          opacity: 0; transition: opacity 0.3s;
        }

        .ap-send-btn:hover:not(:disabled)::before { opacity: 1; }
        .ap-send-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 28px rgba(51,78,172,0.45);
        }
        .ap-send-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .ap-send-btn > * { position: relative; z-index: 1; }

        .ap-spinner {
          width: 18px; height: 18px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff; border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* RIGHT - RECIPIENTS */
        .ap-right {
          position: sticky;
          top: 88px;
        }

        .ap-recipients-card {
          background: #F8FCFF;
          border: 1px solid #D0E3FF;
          border-radius: 18px;
          overflow: hidden;
        }

        .ap-recipients-top {
          background: linear-gradient(135deg, #081F5C, #334EAC);
          padding: 20px 22px;
          display: flex; align-items: center; justify-content: space-between;
        }

        .ap-recipients-top-title {
          font-family: 'Outfit', sans-serif;
          font-size: 15px; font-weight: 700; color: #fff;
        }

        .ap-recipients-top-count {
          font-family: 'Outfit', sans-serif;
          font-size: 22px; font-weight: 800; color: #fff;
        }

        .ap-recipients-top-sub {
          font-size: 12px; color: rgba(255,255,255,0.5);
          margin-top: 1px;
        }

        .ap-recipients-body {
          padding: 16px;
          max-height: 440px;
          overflow-y: auto;
        }

        /* Scrollbar */
        .ap-recipients-body::-webkit-scrollbar { width: 4px; }
        .ap-recipients-body::-webkit-scrollbar-track { background: #E7F1FF; }
        .ap-recipients-body::-webkit-scrollbar-thumb { background: #7096D1; border-radius: 999px; }

        .ap-empty-recipients {
          text-align: center; padding: 36px 16px;
        }

        .ap-empty-recipients-icon {
          font-size: 32px; margin-bottom: 10px;
        }

        .ap-empty-recipients-text {
          font-size: 13px; color: #7096D1;
        }

        .ap-recipient-item {
          display: flex; align-items: center; gap: 12px;
          padding: 12px;
          border-radius: 11px;
          margin-bottom: 8px;
          background: #fff;
          border: 1px solid #E7F1FF;
          transition: all 0.2s;
          animation: fadeUp 0.3s ease both;
        }

        .ap-recipient-item:hover { border-color: #D0E3FF; box-shadow: 0 2px 8px rgba(8,31,92,0.05); }

        .ap-recipient-avatar {
          width: 36px; height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #334EAC, #7096D1);
          display: flex; align-items: center; justify-content: center;
          font-family: 'Outfit', sans-serif;
          font-size: 14px; font-weight: 700; color: #fff;
          flex-shrink: 0;
        }

        .ap-recipient-info { flex: 1; min-width: 0; }

        .ap-recipient-name {
          font-size: 13px; font-weight: 600; color: #081F5C;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
          margin-bottom: 2px;
        }

        .ap-recipient-email {
          font-size: 12px; color: #7096D1;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }

        .ap-recipient-status {
          display: inline-flex; align-items: center; gap: 4px;
          padding: 3px 8px; border-radius: 999px;
          font-size: 11px; font-weight: 600;
          flex-shrink: 0;
          font-family: 'Outfit', sans-serif;
        }

        @keyframes fadeUp {
          from { opacity:0; transform:translateY(8px); }
          to   { opacity:1; transform:translateY(0); }
        }

        @media (max-width: 1024px) {
          .ap-content { grid-template-columns: 1fr; }
          .ap-right { position: static; }
          .ap-topbar { padding: 0 20px; }
          .ap-content { padding: 28px 20px 60px; }
        }

        .ap-mobile-back {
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

        @media (max-width: 768px) {
          .ap-topbar { height: auto; padding: 12px 16px; flex-wrap: wrap; gap: 8px; }
          .ap-topbar-title { font-size: 15px; }
          .ap-content { padding: 20px 16px 48px; gap: 16px; }
          .ap-composer { padding: 20px; border-radius: 16px; }
          .ap-section-title { font-size: 20px; }
          .ap-target-grid { grid-template-columns: 1fr 1fr; gap: 10px; }
          .ap-target-card { padding: 14px; }
          .ap-send-btn { padding: 13px; font-size: 14px; }
          .ap-recipients-card { padding: 20px; border-radius: 16px; }
          .ap-mobile-back { display: flex !important; }
        }

        @media (max-width: 480px) {
          .ap-target-grid { grid-template-columns: 1fr 1fr; }
          .ap-back-btn span { display: none; }
          .ap-textarea { min-height: 100px; }
        }
      `}</style>

      {/* SUCCESS TOAST */}
      {sent && (
        <div className="ap-toast">
          <div className="ap-toast-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>
          <div>
            <div className="ap-toast-title">Announcement Sent!</div>
            <div className="ap-toast-sub">{recipients.length} recipient{recipients.length !== 1 ? "s" : ""} notified</div>
          </div>
        </div>
      )}

      <div className="ap-root">

        {/* TOPBAR */}
        <div className="ap-topbar">
          <div className="ap-topbar-left">
            <button className="ap-back-btn" onClick={() => navigate(`/admin/event/${eventId}`)}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
              </svg>
              Workspace
            </button>
            <div className="ap-topbar-divider" />
            <span className="ap-topbar-title">Announcements</span>
          </div>
        </div>

        {/* CONTENT */}
        <div className="ap-content">

          {/* LEFT - COMPOSER */}
          <div className="ap-composer">
            <button onClick={() => navigate(`/admin/event/${eventId}`)} className="ap-mobile-back">
              ← Back to Workspace
            </button>
            
            <h2 className="ap-section-title">Send Announcement</h2>

            {/* Target selector */}
            <div style={{marginBottom:24}}>
              <p className="ap-label" style={{marginBottom:12}}>Send To</p>
              <div className="ap-target-grid">
                {targetOptions.map(opt => (
                  <button
                    key={opt.value}
                    className={`ap-target-btn ${target === opt.value ? "active" : ""}`}
                    onClick={() => setTarget(opt.value)}
                  >
                    <div className="ap-target-icon">{opt.icon}</div>
                    <div>
                      <div className="ap-target-label">{opt.label}</div>
                      <div className="ap-target-desc">{opt.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Form */}
            <div className="ap-form-card">
              <div className="ap-field">
                <label className="ap-label">Subject Line</label>
                <input
                  className="ap-input"
                  placeholder="Event Reminder for Tomorrow"
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                />
              </div>

              <div className="ap-field">
                <label className="ap-label">Message</label>
                <textarea
                  className="ap-textarea"
                  placeholder="Write your announcement message here..."
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  rows={6}
                />
                <div className="ap-char-count">{message.length} characters</div>
              </div>

              {/* Preview */}
              {(subject || message) && (
                <div className="ap-preview">
                  <div className="ap-preview-label">Preview</div>
                  {subject && <div className="ap-preview-subject">{subject}</div>}
                  {message && <div className="ap-preview-message">{message}</div>}
                </div>
              )}

              <button
                className="ap-send-btn"
                onClick={sendAnnouncement}
                disabled={loading || !subject || !message}
              >
                {loading ? (
                  <><div className="ap-spinner" /><span>Sending... {sentCount}/{recipients.length}</span></>
                ) : sent ? (
                  <><span>✅ Sent to {sentCount} recipient{sentCount !== 1 ? "s" : ""}!</span></>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="22" y1="2" x2="11" y2="13"/>
                      <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                    </svg>
                    <span>Send Announcement</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* RIGHT - RECIPIENTS */}
          <div className="ap-right">
            <div className="ap-recipients-card">
              <div className="ap-recipients-top">
                <div>
                  <div className="ap-recipients-top-title">Recipients</div>
                  <div className="ap-recipients-top-sub">
                    {target === "all" ? "All participants" : targetOptions.find(o => o.value === target)?.label}
                  </div>
                </div>
                <div>
                  <div className="ap-recipients-top-count">{recipients.length}</div>
                  <div className="ap-recipients-top-sub">people</div>
                </div>
              </div>

              <div className="ap-recipients-body">
                {recipients.length === 0 ? (
                  <div className="ap-empty-recipients">
                    <p className="ap-empty-recipients-text">
                      Recipients will appear here after you send the announcement
                    </p>
                  </div>
                ) : (
                  recipients.map((r, i) => {
                    const cfg = statusConfig[r.status] || statusConfig.registered;
                    const initials = (r.name || "?").split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
                    return (
                      <div key={i} className="ap-recipient-item" style={{ animationDelay: `${i * 0.04}s` }}>
                        <div className="ap-recipient-avatar">{initials}</div>
                        <div className="ap-recipient-info">
                          <div className="ap-recipient-name">{r.name || "—"}</div>
                          <div className="ap-recipient-email">{r.email}</div>
                        </div>
                        <span
                          className="ap-recipient-status"
                          style={{ color: cfg.color, background: cfg.bg }}
                        >
                          {cfg.label}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}