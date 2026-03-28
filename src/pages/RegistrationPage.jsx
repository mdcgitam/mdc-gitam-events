import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import QRCode from "react-qr-code";
import emailjs from "@emailjs/browser";
import {
  collection, addDoc, getDocs, query, where, updateDoc, doc, getDoc
} from "firebase/firestore";
import { db } from "../firebase";

export default function RegistrationPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [event, setEvent] = useState(null);
  const [fields, setFields] = useState([]);
  const [emailCheck, setEmailCheck] = useState("");
  const [emailVerified, setEmailVerified] = useState(false);
  const [form, setForm] = useState({});
  const [registered, setRegistered] = useState(false);
  const [justRegistered, setJustRegistered] = useState(false);
  const [ticketId, setTicketId] = useState("");
  const [docId, setDocId] = useState("");
  const [status, setStatus] = useState("registered");
  const [loading, setLoading] = useState(false);
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [error, setError] = useState("");

  // Redirect to homepage on page refresh
  useEffect(() => {
    const key = `reg_allowed_${eventId}`;
    const allowed = sessionStorage.getItem(key);
    if (!allowed) {
      navigate("/", { replace: true });
      return;
    }
    // Clear it so next refresh redirects again
    sessionStorage.removeItem(key);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      const eventSnap = await getDoc(doc(db, "events", eventId));
      if (eventSnap.exists()) setEvent(eventSnap.data());

      const formSnap = await getDoc(doc(db, "forms", eventId));
      if (formSnap.exists()) {
        const f = formSnap.data().fields || [];
        f.sort((a, b) => a.order - b.order);
        setFields(f);
      }
    };
    fetchData();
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

  const handleChange = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  const checkEmail = async () => {
    if (!emailCheck) { setError("Please enter your email."); return; }

    // GITAM email validation
    const allowed = ["@gitam.in", "@student.gitam.edu"];
    const isGitam = allowed.some(domain => emailCheck.toLowerCase().endsWith(domain));
    if (!isGitam) {
      setError("Please login with your GITAM email only");
      return;
    }

    setCheckingEmail(true);
    setError("");
    const q = query(
      collection(db, "registrations"),
      where("eventId", "==", eventId),
      where("email", "==", emailCheck)
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
      const data = snap.docs[0].data();
      setRegistered(true);
      setTicketId(data.ticketId);
      setStatus(data.status);
      setDocId(snap.docs[0].id);
    } else {
      setForm({ email: emailCheck });
      setEmailVerified(true);
    }
    setCheckingEmail(false);
  };

  const handleRegister = async () => {
    if (!form.name || !form.email || !form.gender || !form.year || !form.department) {
      setError("Please fill all required fields.");
      return;
    }
    setLoading(true);
    setError("");
    const newTicket = `${eventId}-${Date.now()}`;

    // Save to Firestore
    const docRef = await addDoc(collection(db, "registrations"), {
      eventId,
      ...form,
      ticketId: newTicket,
      status: "registered",
      createdAt: new Date().toISOString()
    });

    // Show ticket immediately — don't wait for email
    setRegistered(true);
    setJustRegistered(true);
    setTicketId(newTicket);
    setDocId(docRef.id);
    setLoading(false);

    // Send email in background (non-blocking)
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${newTicket}`;
    emailjs.send(
      "service_i3rmsyn",
      "template_gvnxm3k",
      {
        to_email: form.email,
        name: form.name,
        event_name: event.name,
        date: event.date,
        venue: event.venue,
        qr_url: qrUrl,
      },
      "GTKU7NyXN-3-2DuUK"
    ).catch(err => console.error("Email failed:", err));
  };

  const toggleStatus = async () => {
    const newStatus = status === "notgoing" ? "registered" : "notgoing";
    await updateDoc(doc(db, "registrations", docId), { status: newStatus });
    setStatus(newStatus);
  };

  // ── LOADING STATE ──
  if (!event) return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500&display=swap');
        .rp-loading { min-height:100vh; background:#E7F1FF; display:flex; align-items:center; justify-content:center; font-family:'DM Sans',sans-serif; }
        .rp-spinner { width:44px;height:44px;border:3px solid #D0E3FF;border-top-color:#334EAC;border-radius:50%;animation:spin 0.8s linear infinite;margin:0 auto 14px; }
        .rp-loading-text { font-size:14px;color:#7096D1;text-align:center; }
        @keyframes spin { to { transform:rotate(360deg); } }
      `}</style>
      <div className="rp-loading"><div><div className="rp-spinner"/><p className="rp-loading-text">Loading event...</p></div></div>
    </>
  );

  // ── DEADLINE / CLOSED CHECK ──
  const isDeadlinePassed = event.deadlineDate
    ? new Date() > new Date(`${event.deadlineDate}T${event.deadlineTime || "23:59"}`)
    : false;
  const isEventClosed = event.status === "closed";

  if (isDeadlinePassed || isEventClosed) return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        .rp-closed { min-height:100vh; background:linear-gradient(135deg,#081F5C,#334EAC); display:flex; align-items:center; justify-content:center; font-family:'Outfit',sans-serif; padding:20px; }
        .rp-closed-card { background:#F8FCFF; border-radius:24px; padding:48px 40px; max-width:420px; width:100%; text-align:center; box-shadow:0 24px 60px rgba(8,31,92,0.3); }
        .rp-closed-icon { width:72px;height:72px;border-radius:20px;display:flex;align-items:center;justify-content:center;margin:0 auto 24px;font-size:32px; }
        .rp-closed-icon.deadline { background:#FEF2F2; }
        .rp-closed-icon.closed { background:#FEF2F2; }
        .rp-closed-title { font-size:22px;font-weight:800;color:#081F5C;margin-bottom:10px; }
        .rp-closed-sub { font-size:15px;color:#7096D1;line-height:1.6;margin-bottom:28px; }
        .rp-closed-event { background:#E7F1FF;border-radius:12px;padding:14px 20px;margin-bottom:28px;font-size:14px;font-weight:600;color:#334EAC; }
        .rp-closed-back { display:inline-block;padding:13px 28px;background:linear-gradient(135deg,#334EAC,#4F6FE8);color:#fff;border:none;border-radius:12px;font-size:14px;font-weight:600;font-family:'Outfit',sans-serif;cursor:pointer;text-decoration:none;transition:all 0.2s; }
        .rp-closed-back:hover { transform:translateY(-2px);box-shadow:0 8px 24px rgba(51,78,172,0.4); }
      `}</style>
      <div className="rp-closed">
        <div className="rp-closed-card">
          <div className={`rp-closed-icon ${isDeadlinePassed ? "deadline" : "closed"}`}>
            {isDeadlinePassed ? "⏰" : "🔴"}
          </div>
          <h2 className="rp-closed-title">
            {isDeadlinePassed ? "Registration Closed" : "Event Closed"}
          </h2>
          <p className="rp-closed-sub">
            {isDeadlinePassed
              ? `The registration deadline for this event has passed. You can no longer register.`
              : `This event has been closed by the organizer. Registration is no longer available.`}
          </p>
          <div className="rp-closed-event">{event.name}</div>
          <a className="rp-closed-back" href="/">← Browse Other Events</a>
        </div>
      </div>
    </>
  );

  // ── TICKET / REGISTERED VIEW ──
  if (registered) return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }

        .rp-ticket-root {
          min-height: 100vh;
          background: linear-gradient(135deg, #081F5C 0%, #334EAC 60%, #7096D1 100%);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 40px 20px;
          font-family: 'DM Sans', sans-serif;
          position: relative;
          overflow: hidden;
        }

        .rp-ticket-orb-1 {
          position: absolute;
          width: 600px; height: 600px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(255,255,255,0.06) 0%, transparent 70%);
          top: -200px; right: -150px;
          pointer-events: none;
        }

        .rp-ticket-orb-2 {
          position: absolute;
          width: 400px; height: 400px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(112,150,209,0.1) 0%, transparent 70%);
          bottom: -100px; left: -100px;
          pointer-events: none;
        }

        .rp-success-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(255,255,255,0.1);
          border: 1px solid rgba(255,255,255,0.2);
          border-radius: 999px;
          padding: 8px 20px;
          margin-bottom: 24px;
          animation: fadeUp 0.5s ease both;
        }

        .rp-success-badge-dot {
          width: 7px; height: 7px;
          border-radius: 50%;
          background: #A8C4FF;
          animation: dotPulse 2s ease-in-out infinite;
        }

        @keyframes dotPulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.4; }
        }

        .rp-success-badge-text {
          font-size: 13px;
          font-weight: 500;
          color: rgba(255,255,255,0.85);
        }

        .rp-success-title {
          font-family: 'Outfit', sans-serif;
          font-size: 36px;
          font-weight: 800;
          color: #fff;
          text-align: center;
          margin-bottom: 8px;
          animation: fadeUp 0.5s 0.1s ease both;
        }

        .rp-success-sub {
          font-size: 15px;
          color: rgba(255,255,255,0.6);
          text-align: center;
          margin-bottom: 40px;
          animation: fadeUp 0.5s 0.15s ease both;
        }

        /* Ticket card */
        .rp-ticket {
          background: #F8FCFF;
          border-radius: 24px;
          width: 100%;
          max-width: 420px;
          overflow: hidden;
          box-shadow: 0 32px 80px rgba(0,0,0,0.3);
          animation: fadeUp 0.6s 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275) both;
          position: relative;
          z-index: 1;
        }

        .rp-ticket-top {
          background: linear-gradient(135deg, #081F5C, #334EAC);
          padding: 28px;
          text-align: center;
        }

        .rp-ticket-event {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.5);
          margin-bottom: 6px;
          font-family: 'Outfit', sans-serif;
        }

        .rp-ticket-name {
          font-family: 'Outfit', sans-serif;
          font-size: 20px;
          font-weight: 800;
          color: #fff;
          line-height: 1.2;
        }

        /* Dashed separator */
        .rp-ticket-divider {
          position: relative;
          height: 0;
          border-top: 2px dashed #D0E3FF;
          margin: 0;
        }

        .rp-ticket-divider::before,
        .rp-ticket-divider::after {
          content: '';
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 24px; height: 24px;
          border-radius: 50%;
          background: linear-gradient(135deg, #334EAC, #7096D1);
        }

        .rp-ticket-divider::before { left: -12px; }
        .rp-ticket-divider::after { right: -12px; }

        .rp-ticket-body {
          padding: 32px 28px 24px;
        }

        /* QR */
        .rp-qr-wrap {
          display: flex;
          justify-content: center;
          margin-bottom: 24px;
          padding: 20px;
          background: #fff;
          border-radius: 16px;
          border: 1.5px solid #D0E3FF;
        }

        .rp-ticket-id {
          text-align: center;
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px;
          color: #7096D1;
          background: #E7F1FF;
          border-radius: 8px;
          padding: 8px 12px;
          margin-bottom: 20px;
          word-break: break-all;
          letter-spacing: 0.05em;
        }

        /* Status badge */
        .rp-status-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 20px;
        }

        .rp-status-label {
          font-size: 12px;
          color: #7096D1;
          font-weight: 500;
        }

        .rp-status-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 14px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 600;
          font-family: 'Outfit', sans-serif;
        }

        .rp-status-registered {
          background: #E7F1FF;
          color: #334EAC;
          border: 1px solid #D0E3FF;
        }

        .rp-status-notgoing {
          background: #FEF2F2;
          color: #DC2626;
          border: 1px solid #FECACA;
        }

        .rp-email-note {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          color: #7096D1;
          background: #E7F1FF;
          border-radius: 10px;
          padding: 10px 14px;
          margin-bottom: 20px;
        }

        .rp-toggle-btn {
          width: 100%;
          padding: 13px;
          background: transparent;
          border: 1.5px solid #D0E3FF;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 600;
          color: #334EAC;
          cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.25s ease;
        }

        .rp-toggle-btn:hover {
          background: #E7F1FF;
          border-color: #7096D1;
        }

        .rp-toggle-btn.notgoing {
          border-color: #FECACA;
          color: #DC2626;
          background: #FEF2F2;
        }

        .rp-toggle-btn.notgoing:hover {
          background: #fee2e2;
        }

        @keyframes fadeUp {
          from { opacity:0; transform:translateY(20px); }
          to   { opacity:1; transform:translateY(0); }
        }
      `}</style>

      <div className="rp-ticket-root">
        <div className="rp-ticket-orb-1" />
        <div className="rp-ticket-orb-2" />

        <button
          onClick={() => navigate("/")}
          style={{
            position: "absolute", top: 20, left: 20,
            background: "rgba(255,255,255,0.1)",
            border: "1px solid rgba(255,255,255,0.2)",
            borderRadius: 10, padding: "8px 16px",
            color: "#fff", fontSize: 13, fontWeight: 600,
            cursor: "pointer", fontFamily: "'Outfit',sans-serif",
            display: "flex", alignItems: "center", gap: 6,
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
          </svg>
          All Events
        </button>

        <h1 className="rp-success-title">{justRegistered ? "You're all set! 🎉" : "Welcome back! 👋"}</h1>
        <p className="rp-success-sub">{justRegistered ? "Your QR ticket has been sent to your email" : "Here is your registration ticket"}</p>

        <div className="rp-ticket">
          <div className="rp-ticket-top">
            <div className="rp-ticket-event">MDC Event Ticket</div>
            <div className="rp-ticket-name">{event.name}</div>
          </div>

          <div className="rp-ticket-divider" />

          <div className="rp-ticket-body">
            <div className="rp-qr-wrap">
              <QRCode value={ticketId} size={160} />
            </div>

            <div className="rp-ticket-id">{ticketId}</div>

            <div className="rp-status-row">
              <span className="rp-status-label">Status</span>
              <span className={`rp-status-badge ${status === "notgoing" ? "rp-status-notgoing" : "rp-status-registered"}`}>
                {status === "notgoing" ? "❌ Not Going" : "✅ Registered"}
              </span>
            </div>

            {justRegistered && (
              <div className="rp-email-note">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
                QR ticket sent to your email
              </div>
            )}

            <button
              className={`rp-toggle-btn ${status === "notgoing" ? "notgoing" : ""}`}
              onClick={toggleStatus}
            >
              {status === "notgoing" ? "↩ Mark as Going" : "Mark as Not Going"}
            </button>
          </div>
        </div>
      </div>
    </>
  );

  // ── REGISTRATION FORM ──
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }

        .rp-root {
          min-height: 100vh;
          background: #E7F1FF;
          font-family: 'DM Sans', sans-serif;
          color: #081F5C;
          display: flex;
        }

        /* ── LEFT PANEL ── */
        .rp-left {
          width: 360px;
          min-height: 100vh;
          background: #081F5C;
          position: fixed;
          top: 0; left: 0;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .rp-left-img {
          height: 220px;
          object-fit: cover;
          width: 100%;
          opacity: 0.4;
          display: block;
        }

        .rp-left-img-overlay {
          height: 220px;
          background: linear-gradient(to bottom, transparent 0%, #081F5C 100%);
          margin-top: -220px;
          position: relative;
          z-index: 1;
        }

        .rp-left-content {
          padding: 0 28px 32px;
          flex: 1;
          display: flex;
          flex-direction: column;
          position: relative;
          z-index: 1;
          margin-top: -20px;
        }

        .rp-left-pill {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          background: rgba(255,255,255,0.08);
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 999px;
          padding: 5px 14px;
          margin-bottom: 14px;
          width: fit-content;
        }

        .rp-left-pill-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: #7096D1;
          animation: dotPulse 2s ease-in-out infinite;
        }

        @keyframes dotPulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.4; }
        }

        .rp-left-pill-text {
          font-size: 11px;
          color: rgba(255,255,255,0.6);
          letter-spacing: 0.06em;
        }

        .rp-left-title {
          font-family: 'Outfit', sans-serif;
          font-size: 22px;
          font-weight: 800;
          color: #fff;
          line-height: 1.2;
          margin-bottom: 8px;
        }

        .rp-left-title span {
          background: linear-gradient(135deg, #7096D1, #A8C4FF);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        /* Event meta */
        .rp-event-meta {
          margin-top: 24px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .rp-event-meta-row {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 13px;
          color: rgba(112,150,209,0.8);
        }

        .rp-event-meta-icon {
          width: 28px; height: 28px;
          background: rgba(255,255,255,0.06);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          flex-shrink: 0;
        }

        /* Steps */
        .rp-steps {
          margin-top: auto;
          padding-top: 28px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .rp-step {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .rp-step-circle {
          width: 28px; height: 28px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 700;
          font-family: 'Outfit', sans-serif;
          flex-shrink: 0;
          border: 1.5px solid rgba(112,150,209,0.2);
          color: rgba(112,150,209,0.4);
          transition: all 0.3s ease;
        }

        .rp-step.active .rp-step-circle {
          background: linear-gradient(135deg, #334EAC, #4F6FE8);
          border-color: transparent;
          color: #fff;
          box-shadow: 0 4px 12px rgba(51,78,172,0.4);
        }

        .rp-step-label {
          font-size: 13px;
          color: rgba(112,150,209,0.4);
          font-weight: 500;
          transition: color 0.3s;
        }

        .rp-step.active .rp-step-label { color: rgba(255,255,255,0.85); }

        /* ── RIGHT FORM ── */
        .rp-right {
          margin-left: 360px;
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px 52px;
          min-height: 100vh;
          position: relative;
        }

        .rp-form-box {
          width: 100%;
          max-width: 480px;
        }

        .rp-form-title {
          font-family: 'Outfit', sans-serif;
          font-size: 24px;
          font-weight: 800;
          color: #081F5C;
          margin-bottom: 6px;
        }

        .rp-form-sub {
          font-size: 14px;
          color: #7096D1;
          margin-bottom: 32px;
        }

        .rp-form-card {
          background: #F8FCFF;
          border: 1px solid #D0E3FF;
          border-radius: 20px;
          padding: 32px;
        }

        .rp-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 18px; }

        .rp-label {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #334EAC;
          font-family: 'Outfit', sans-serif;
        }

        .rp-input, .rp-select, .rp-textarea {
          width: 100%;
          padding: 13px 16px;
          background: #fff;
          border: 1.5px solid #D0E3FF;
          border-radius: 12px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          color: #081F5C;
          outline: none;
          transition: all 0.22s ease;
        }

        .rp-input:focus, .rp-select:focus, .rp-textarea:focus {
          border-color: #334EAC;
          box-shadow: 0 0 0 4px rgba(51,78,172,0.08);
          background: #fff;
        }

        .rp-input::placeholder, .rp-textarea::placeholder { color: #A8C4FF; }

        .rp-checkbox-row {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 12px;
          background: #fff;
          border: 1.5px solid #D0E3FF;
          border-radius: 10px;
          margin-bottom: 8px;
          cursor: pointer;
          transition: border-color 0.2s;
        }

        .rp-checkbox-row:hover { border-color: #7096D1; }

        .rp-checkbox-row input[type="checkbox"] {
          width: 16px; height: 16px;
          accent-color: #334EAC;
          cursor: pointer;
          flex-shrink: 0;
          margin-top: 1px;
        }

        .rp-checkbox-label {
          font-size: 14px;
          color: #081F5C;
          font-weight: 500;
          cursor: pointer;
        }

        .rp-radio-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 11px 14px;
          background: #fff;
          border: 1.5px solid #D0E3FF;
          border-radius: 10px;
          margin-bottom: 8px;
          cursor: pointer;
          transition: border-color 0.2s;
        }

        .rp-radio-row:hover { border-color: #7096D1; }

        .rp-radio-row input[type="radio"] {
          width: 16px; height: 16px;
          accent-color: #334EAC;
          cursor: pointer;
        }

        .rp-error {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: #DC2626;
          padding: 10px 14px;
          background: #FEF2F2;
          border: 1px solid #FECACA;
          border-radius: 10px;
          margin-bottom: 18px;
          animation: shake 0.3s ease;
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25%       { transform: translateX(-5px); }
          75%       { transform: translateX(5px); }
        }

        .rp-submit-btn {
          width: 100%;
          padding: 14px;
          background: linear-gradient(135deg, #334EAC, #4F6FE8);
          color: #fff;
          border: none;
          border-radius: 13px;
          font-size: 15px;
          font-weight: 600;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 6px 20px rgba(51,78,172,0.3);
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 8px;
        }

        .rp-submit-btn::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, #081F5C, #334EAC);
          opacity: 0;
          transition: opacity 0.3s;
        }

        .rp-submit-btn:hover:not(:disabled)::before { opacity: 1; }
        .rp-submit-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 28px rgba(51,78,172,0.45);
        }
        .rp-submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .rp-submit-btn > * { position: relative; z-index: 1; }

        .rp-spinner {
          width: 18px; height: 18px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        .rp-mobile-back {
          display: flex;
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
          transition: color 0.2s;
        }

        .rp-back-top-wrap {
          position: absolute;
          top: 20px;
          left: 24px;
        }

        .rp-back-top {
          display: flex;
          align-items: center;
          gap: 7px;
          background: none;
          border: none;
          color: #7096D1;
          font-family: 'Outfit', sans-serif;
          font-weight: 600;
          font-size: 13px;
          cursor: pointer;
          padding: 0;
          transition: color 0.2s;
        }

        .rp-back-top:hover { color: #334EAC; }

        @media (max-width: 900px) {
          .rp-left { display: none; }
          .rp-right { margin-left: 0; padding: 24px; min-height: 100vh; align-items: flex-start; padding-top: 48px; }

        }

        @media (max-width: 768px) {
          .rp-right { padding: 32px 16px; }
          .rp-form-card { padding: 24px 20px; border-radius: 16px; }
          .rp-form-title { font-size: 20px; }
          .rp-email-input { font-size: 14px; padding: 12px 14px; }
          .rp-submit-btn { padding: 13px; font-size: 14px; }
          .rp-ticket-card { padding: 24px 20px; }
          .rp-ticket-id { font-size: 13px; }
        }

        @media (max-width: 480px) {
          .rp-right { padding: 24px 12px; }
          .rp-form-card { padding: 20px 16px; }
          .rp-form-grid-2 { grid-template-columns: 1fr !important; }
        }
      `}</style>

      <div className="rp-root">

        {/* LEFT PANEL */}
        <aside className="rp-left">
          {event.image && event.image.trim() !== "" ? (
            <>
              <img className="rp-left-img" src={event.image} alt={event.name} />
              <div className="rp-left-img-overlay" />
            </>
          ) : (
            <div style={{height: 220, background: "linear-gradient(135deg, #334EAC, #7096D1)"}} />
          )}

          <div className="rp-left-content">

            <h2 className="rp-left-title">
              <span>{event.name}</span>
            </h2>

            <div className="rp-event-meta">
              <div className="rp-event-meta-row">
                <span className="rp-event-meta-icon">📅</span>
                {formatDate(event.date)}
              </div>
              <div className="rp-event-meta-row">
                <span className="rp-event-meta-icon">⏰</span>
                {formatTime(event.startTime)} to {formatTime(event.endTime)}
              </div>
              <div className="rp-event-meta-row">
                <span className="rp-event-meta-icon">📍</span>
                {event.venue}
              </div>
            </div>

            <div className="rp-steps">
              <div className={`rp-step ${!emailVerified ? "active" : ""}`}>
                <div className="rp-step-circle">1</div>
                <span className="rp-step-label">Verify Email</span>
              </div>
              <div className={`rp-step ${emailVerified ? "active" : ""}`}>
                <div className="rp-step-circle">2</div>
                <span className="rp-step-label">Fill Details</span>
              </div>
              <div className="rp-step">
                <div className="rp-step-circle">3</div>
                <span className="rp-step-label">Get QR Ticket</span>
              </div>
            </div>
          </div>
        </aside>

        {/* RIGHT FORM */}
        <div className="rp-right">
          <div className="rp-back-top-wrap">
            <button
              onClick={() => navigate(`/event/${eventId}`)}
              className="rp-back-top"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
              </svg>
              Back to Event
            </button>
          </div>
          <div className="rp-form-box">

            {!emailVerified ? (
              <>
                <h1 className="rp-form-title">Let's get started</h1>
                <p className="rp-form-sub">Enter your email to check your registration status</p>

                <div className="rp-form-card">
                  {error && (
                    <div className="rp-error">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                      </svg>
                      {error}
                    </div>
                  )}

                  <div className="rp-field">
                    <label className="rp-label">Email Address</label>
                    <input
                      type="email"
                      className="rp-input"
                      placeholder="yourname@example.com"
                      value={emailCheck}
                      onChange={e => { setEmailCheck(e.target.value); setError(""); }}
                      onKeyDown={e => e.key === "Enter" && checkEmail()}
                    />
                  </div>

                  <button
                    className="rp-submit-btn"
                    onClick={checkEmail}
                    disabled={checkingEmail}
                  >
                    {checkingEmail
                      ? <><div className="rp-spinner" /><span>Checking...</span></>
                      : <span>Continue →</span>
                    }
                  </button>
                </div>
              </>
            ) : (
              <>
                <h1 className="rp-form-title">Complete Registration</h1>
                <p className="rp-form-sub">Fill in your details to secure your spot</p>

                <div className="rp-form-card">
                  {error && (
                    <div className="rp-error">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                      </svg>
                      {error}
                    </div>
                  )}

                  {fields.map(field => (
                    <div key={field.id} className="rp-field">
                      <label className="rp-label">
                        {field.label} {field.required && <span style={{color:"#F87171"}}>*</span>}
                      </label>

                      {field.type === "text" && (
                        <input className="rp-input" placeholder={field.label}
                          onChange={e => handleChange(field.id, e.target.value)} />
                      )}
                      {field.type === "email" && (
                        <input className="rp-input" type="email"
                          value={form.email || ""}
                          readOnly
                          style={{background:"#F0F6FF", color:"#7096D1"}}
                        />
                      )}
                      {field.type === "phone" && (
                        <input className="rp-input" type="tel" placeholder="Phone number"
                          onChange={e => handleChange(field.id, e.target.value)} />
                      )}
                      {field.type === "textarea" && (
                        <textarea className="rp-textarea" rows={3} placeholder={field.label}
                          onChange={e => handleChange(field.id, e.target.value)} />
                      )}
                      {field.type === "dropdown" && (
                        <select className="rp-select"
                          onChange={e => handleChange(field.id, e.target.value)}>
                          <option value="">Select {field.label}</option>
                          {field.options?.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      )}
                      {field.type === "radio" && field.options?.map(opt => (
                        <label key={opt} className="rp-radio-row">
                          <input type="radio" name={field.id} value={opt}
                            onChange={() => handleChange(field.id, opt)} />
                          <span className="rp-checkbox-label">{opt}</span>
                        </label>
                      ))}
                      {field.type === "checkbox" && field.options?.map(opt => (
                        <label key={opt} className="rp-checkbox-row">
                          <input type="checkbox" value={opt}
                            onChange={e => {
                              const prev = form[field.id] || [];
                              const updated = e.target.checked
                                ? [...prev, opt]
                                : prev.filter(v => v !== opt);
                              handleChange(field.id, updated);
                            }} />
                          <span className="rp-checkbox-label">{opt}</span>
                        </label>
                      ))}
                    </div>
                  ))}

                  <button
                    className="rp-submit-btn"
                    onClick={handleRegister}
                    disabled={loading}
                  >
                    {loading
                      ? <><div className="rp-spinner" /><span>Registering...</span></>
                      : <span>Register & Get QR Ticket →</span>
                    }
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}