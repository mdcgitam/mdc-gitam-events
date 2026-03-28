import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";

const CLOUDINARY_CLOUD = "dhcjmmhnh";
const CLOUDINARY_PRESET = "Event_Image";

function TimePickerAMPM({ value, onChange }) {
  const to12 = (v) => {
    if (!v) return { h: "", m: "", ampm: "AM" };
    const [hh, mm] = v.split(":");
    const h = parseInt(hh);
    return { h: h % 12 || 12, m: mm, ampm: h >= 12 ? "PM" : "AM" };
  };
  const to24 = (h, m, ampm) => {
    if (!h || !m) return "";
    let hour = parseInt(h);
    if (ampm === "PM" && hour !== 12) hour += 12;
    if (ampm === "AM" && hour === 12) hour = 0;
    return `${String(hour).padStart(2, "0")}:${m}`;
  };
  const { h, m, ampm } = to12(value);
  const hours = Array.from({length:12}, (_,i) => i+1);
  const mins = ["00","05","10","15","20","25","30","35","40","45","50","55"];
  return (
    <div style={{display:"flex", gap:6, alignItems:"center"}}>
      <select style={{flex:1, padding:"11px 10px", background:"#fff", border:"1.5px solid #D0E3FF", borderRadius:11, fontSize:14, color:"#081F5C", outline:"none", fontFamily:"'Outfit',sans-serif"}}
        value={h} onChange={e => onChange(to24(e.target.value, m||"00", ampm))}>
        <option value="">HH</option>
        {hours.map(n => <option key={n} value={n}>{String(n).padStart(2,"0")}</option>)}
      </select>
      <span style={{color:"#7096D1", fontWeight:700}}>:</span>
      <select style={{flex:1, padding:"11px 10px", background:"#fff", border:"1.5px solid #D0E3FF", borderRadius:11, fontSize:14, color:"#081F5C", outline:"none", fontFamily:"'Outfit',sans-serif"}}
        value={m} onChange={e => onChange(to24(h||"12", e.target.value, ampm))}>
        <option value="">MM</option>
        {["00","05","10","15","20","25","30","35","40","45","50","55"].map(n => <option key={n} value={n}>{n}</option>)}
      </select>
      <select style={{padding:"11px 10px", background:"#fff", border:"1.5px solid #D0E3FF", borderRadius:11, fontSize:14, color:"#081F5C", outline:"none", fontFamily:"'Outfit',sans-serif", fontWeight:600}}
        value={ampm} onChange={e => onChange(to24(h||"12", m||"00", e.target.value))}>
        <option value="AM">AM</option>
        <option value="PM">PM</option>
      </select>
    </div>
  );
}

export default function EditEventPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [success, setSuccess] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [imgUploading, setImgUploading] = useState(false);
  const [cropSrc, setCropSrc] = useState(null);
  const [showCropper, setShowCropper] = useState(false);
  const canvasRef = useRef(null);
  const imgRef = useRef(null);

  useEffect(() => {
    const fetchEvent = async () => {
      const snap = await getDoc(doc(db, "events", eventId));
      if (snap.exists()) setEvent(snap.data());
    };
    fetchEvent();
  }, [eventId]);

  const set = (key, val) => setEvent(prev => ({ ...prev, [key]: val }));
  const filled = (val) => val && String(val).trim() !== "";

  const handleFileSelect = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => { setCropSrc(e.target.result); setShowCropper(true); };
    reader.readAsDataURL(file);
  };

  const handleCropAndUpload = async () => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    const size = Math.min(img.naturalWidth, img.naturalHeight);
    const sx = (img.naturalWidth - size) / 2;
    const sy = (img.naturalHeight - size) / 2;
    canvas.width = 800; canvas.height = 450;
    canvas.getContext("2d").drawImage(img, sx, sy, size, size, 0, 0, 800, 450);
    setShowCropper(false);
    setImgUploading(true);
    canvas.toBlob(async (blob) => {
      const formData = new FormData();
      formData.append("file", blob, "event-image.jpg");
      formData.append("upload_preset", CLOUDINARY_PRESET);
      try {
        const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD}/image/upload`, { method: "POST", body: formData });
        const data = await res.json();
        set("image", data.secure_url);
      } catch (err) { console.error("Upload failed", err); }
      setImgUploading(false);
    }, "image/jpeg", 0.92);
  };

  const [saveError, setSaveError] = useState("");

  const handleSave = async () => {
    if (!event.name || !event.name.trim()) { setSaveError("Event name is required."); return; }
    if (!event.date) { setSaveError("Event date is required."); return; }
    if (!event.startTime) { setSaveError("Start time is required."); return; }
    if (!event.endTime) { setSaveError("End time is required."); return; }
    if (!event.venue || !event.venue.trim()) { setSaveError("Venue is required."); return; }
    setSaveError("");
    setSaveLoading(true);
    try {
      await updateDoc(doc(db, "events", eventId), event);
      setSuccess(true);
      setTimeout(() => navigate("/dashboard"), 1500);
    } catch (err) {
      console.error(err);
      setSaveLoading(false);
    }
  };

  if (!event) return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500&display=swap');
        .ee-loading { min-height:100vh; background:#E7F1FF; display:flex; align-items:center; justify-content:center; font-family:'DM Sans',sans-serif; flex-direction:column; gap:16px; }
        .ee-loading-spinner { width:40px; height:40px; border:3px solid #D0E3FF; border-top-color:#334EAC; border-radius:50%; animation:spin 0.8s linear infinite; }
        .ee-loading-text { font-size:14px; color:#7096D1; }
        @keyframes spin { to { transform:rotate(360deg); } }
      `}</style>
      <div className="ee-loading">
        <div className="ee-loading-spinner" />
        <span className="ee-loading-text">Loading event...</span>
      </div>
    </>
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }

        .ee-root { min-height:100vh; background:#E7F1FF; font-family:'DM Sans',sans-serif; color:#081F5C; display:flex; }

        /* LEFT */
        .ee-left { width:300px; min-height:100vh; background:#081F5C; position:fixed; top:0; left:0; display:flex; flex-direction:column; padding:40px 28px; z-index:10; }
        .ee-back-btn { display:inline-flex; align-items:center; gap:8px; font-size:13px; font-weight:500; color:rgba(112,150,209,0.7); background:none; border:none; cursor:pointer; font-family:'DM Sans',sans-serif; margin-bottom:48px; transition:color 0.2s; padding:0; }
        .ee-back-btn:hover { color:#7096D1; }
        .ee-left-icon { width:52px; height:52px; background:linear-gradient(135deg,#334EAC,#4F6FE8); border-radius:15px; display:flex; align-items:center; justify-content:center; margin-bottom:20px; box-shadow:0 8px 24px rgba(51,78,172,0.4); }
        .ee-left-title { font-family:'Outfit',sans-serif; font-size:26px; font-weight:800; color:#fff; line-height:1.2; margin-bottom:12px; }
        .ee-left-title span { background:linear-gradient(135deg,#7096D1,#A8C4FF); -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text; }
        .ee-left-desc { font-size:13px; color:rgba(112,150,209,0.65); line-height:1.7; font-weight:300; margin-bottom:32px; }
        .ee-event-preview { background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.07); border-radius:14px; padding:16px; margin-bottom:28px; }
        .ee-event-preview-label { font-size:10px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase; color:rgba(112,150,209,0.5); margin-bottom:6px; font-family:'Outfit',sans-serif; }
        .ee-event-preview-name { font-family:'Outfit',sans-serif; font-size:15px; font-weight:700; color:#fff; line-height:1.3; }
        .ee-changes { flex:1; display:flex; flex-direction:column; gap:6px; }
        .ee-changes-label { font-size:10px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase; color:rgba(112,150,209,0.4); margin-bottom:4px; font-family:'Outfit',sans-serif; }
        .ee-change-item { display:flex; align-items:center; gap:10px; font-size:13px; color:rgba(255,255,255,0.5); padding:8px 10px; border-radius:8px; background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.04); }
        .ee-change-dot { width:6px; height:6px; border-radius:50%; background:rgba(112,150,209,0.25); flex-shrink:0; transition:all 0.3s; }
        .ee-change-dot.active { background:#4F6FE8; box-shadow:0 0 6px rgba(79,111,232,0.5); }

        /* RIGHT */
        .ee-right { margin-left:300px; flex:1; padding:48px 52px; min-height:100vh; }
        .ee-form-header { display:flex; align-items:center; justify-content:space-between; margin-bottom:32px; flex-wrap:wrap; gap:12px; }
        .ee-form-title { font-family:'Outfit',sans-serif; font-size:22px; font-weight:700; color:#081F5C; }
        .ee-form-sub { font-size:13px; color:#7096D1; margin-top:3px; }
        .ee-save-top-btn { display:flex; align-items:center; gap:8px; padding:11px 24px; background:linear-gradient(135deg,#334EAC,#4F6FE8); color:#fff; border:none; border-radius:12px; font-size:14px; font-weight:600; font-family:'DM Sans',sans-serif; cursor:pointer; transition:all 0.3s ease; box-shadow:0 4px 16px rgba(51,78,172,0.3); }
        .ee-save-top-btn:hover:not(:disabled) { transform:translateY(-2px); box-shadow:0 8px 24px rgba(51,78,172,0.45); }
        .ee-save-top-btn:disabled { opacity:0.6; cursor:not-allowed; }

        /* SECTIONS */
        .ee-section { background:#F8FCFF; border:1px solid #D0E3FF; border-radius:20px; padding:28px; margin-bottom:20px; transition:border-color 0.2s; }
        .ee-section:hover { border-color:#7096D1; }
        .ee-section-header { display:flex; align-items:center; gap:12px; margin-bottom:20px; padding-bottom:16px; border-bottom:1px solid #E7F1FF; }
        .ee-section-icon { width:34px; height:34px; border-radius:9px; background:#E7F1FF; display:flex; align-items:center; justify-content:center; font-size:15px; flex-shrink:0; }
        .ee-section-title { font-family:'Outfit',sans-serif; font-size:14px; font-weight:700; color:#081F5C; }
        .ee-section-sub { font-size:12px; color:#7096D1; margin-top:1px; }
        .ee-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
        .ee-grid-1 { display:grid; gap:16px; }
        .ee-field { display:flex; flex-direction:column; gap:6px; }
        .ee-label { font-size:11px; font-weight:700; letter-spacing:0.1em; text-transform:uppercase; color:#334EAC; font-family:'Outfit',sans-serif; }
        .ee-input, .ee-textarea { width:100%; padding:12px 16px; background:#fff; border:1.5px solid #D0E3FF; border-radius:11px; font-size:14px; font-family:'DM Sans',sans-serif; color:#081F5C; outline:none; transition:all 0.25s ease; }
        .ee-input:focus, .ee-textarea:focus { border-color:#334EAC; box-shadow:0 0 0 4px rgba(51,78,172,0.08); }
        .ee-input::placeholder, .ee-textarea::placeholder { color:#A8C4FF; }
        .ee-input.filled, .ee-textarea.filled { border-color:#7096D1; }
        .ee-textarea { resize:vertical; min-height:90px; line-height:1.6; }
        .ee-img-preview { width:100%; height:130px; object-fit:cover; border-radius:11px; border:1.5px solid #D0E3FF; margin-top:8px; }

        .ee-upload-area {
          width: 100%; border: 2px dashed #D0E3FF;
          border-radius: 12px; padding: 24px 20px;
          text-align: center; cursor: pointer;
          transition: all 0.25s ease; background: #fff;
          position: relative;
        }
        .ee-upload-area:hover { border-color: #334EAC; background: #F0F6FF; }
        .ee-upload-area.has-img { border-style: solid; border-color: #7096D1; padding: 0; overflow: hidden; }
        .ee-upload-icon { width:40px; height:40px; background:#E7F1FF; border-radius:10px; display:flex; align-items:center; justify-content:center; margin:0 auto 10px; color:#334EAC; }
        .ee-upload-text { font-size:13px; font-weight:600; color:#334EAC; margin-bottom:3px; }
        .ee-upload-sub { font-size:12px; color:#A8C4FF; }
        .ee-upload-input { position:absolute; inset:0; opacity:0; cursor:pointer; width:100%; height:100%; }
        .ee-upload-preview { width:100%; height:150px; object-fit:cover; display:block; border-radius:10px; }
        .ee-upload-overlay { position:absolute; inset:0; background:rgba(8,31,92,0.5); display:flex; align-items:center; justify-content:center; opacity:0; transition:opacity 0.2s; border-radius:10px; }
        .ee-upload-area.has-img:hover .ee-upload-overlay { opacity:1; }
        .ee-upload-change { color:#fff; font-size:13px; font-weight:600; background:rgba(255,255,255,0.15); border:1px solid rgba(255,255,255,0.3); border-radius:8px; padding:7px 14px; }
        .ee-uploading { display:flex; align-items:center; justify-content:center; gap:10px; padding:20px; font-size:14px; color:#7096D1; }

        /* ACTIONS */
        .ee-actions { display:flex; align-items:center; justify-content:space-between; gap:16px; padding-top:8px; flex-wrap:wrap; }
        .ee-cancel-btn { padding:12px 24px; background:transparent; color:#7096D1; border:1.5px solid #D0E3FF; border-radius:12px; font-size:14px; font-weight:500; font-family:'DM Sans',sans-serif; cursor:pointer; transition:all 0.2s ease; }
        .ee-cancel-btn:hover { background:#E7F1FF; border-color:#7096D1; color:#334EAC; }
        .ee-submit-btn { display:flex; align-items:center; gap:10px; padding:13px 32px; background:linear-gradient(135deg,#334EAC,#4F6FE8); color:#fff; border:none; border-radius:12px; font-size:14px; font-weight:600; font-family:'DM Sans',sans-serif; cursor:pointer; transition:all 0.3s ease; box-shadow:0 5px 18px rgba(51,78,172,0.35); position:relative; overflow:hidden; }
        .ee-submit-btn::before { content:''; position:absolute; inset:0; background:linear-gradient(135deg,#081F5C,#334EAC); opacity:0; transition:opacity 0.3s; }
        .ee-submit-btn:hover:not(:disabled)::before { opacity:1; }
        .ee-submit-btn:hover:not(:disabled) { transform:translateY(-2px); box-shadow:0 10px 28px rgba(51,78,172,0.5); }
        .ee-submit-btn:disabled { opacity:0.6; cursor:not-allowed; }
        .ee-submit-btn > * { position:relative; z-index:1; }

        .ee-spinner { width:16px; height:16px; border:2px solid rgba(255,255,255,0.3); border-top-color:#fff; border-radius:50%; animation:spin 0.7s linear infinite; }
        @keyframes spin { to { transform:rotate(360deg); } }

        /* SUCCESS */
        .ee-canvas { display: none; }
        .ee-cropper-overlay { position:fixed; inset:0; z-index:1000; background:rgba(8,31,92,0.8); backdrop-filter:blur(8px); display:flex; align-items:center; justify-content:center; padding:20px; }
        .ee-cropper-modal { background:#F8FCFF; border-radius:20px; padding:28px; max-width:560px; width:100%; box-shadow:0 24px 60px rgba(8,31,92,0.3); }
        .ee-cropper-title { font-family:'Outfit',sans-serif; font-size:18px; font-weight:700; color:#081F5C; margin-bottom:6px; }
        .ee-cropper-sub { font-size:13px; color:#7096D1; margin-bottom:16px; }
        .ee-cropper-img { width:100%; border-radius:12px; display:block; max-height:300px; object-fit:contain; background:#E7F1FF; }
        .ee-cropper-actions { display:flex; gap:10px; margin-top:16px; justify-content:flex-end; }
        .ee-cropper-cancel { padding:10px 20px; background:transparent; border:1.5px solid #D0E3FF; border-radius:10px; font-size:14px; font-weight:600; color:#7096D1; cursor:pointer; font-family:'Outfit',sans-serif; transition:all 0.2s; }
        .ee-cropper-cancel:hover { border-color:#7096D1; color:#334EAC; }
        .ee-cropper-upload { padding:10px 24px; background:linear-gradient(135deg,#334EAC,#4F6FE8); border:none; border-radius:10px; font-size:14px; font-weight:600; color:#fff; cursor:pointer; font-family:'Outfit',sans-serif; transition:all 0.2s; box-shadow:0 4px 14px rgba(51,78,172,0.3); }
        .ee-cropper-upload:hover { transform:translateY(-1px); }
        .ee-success { position:fixed; inset:0; background:rgba(8,31,92,0.55); backdrop-filter:blur(8px); display:flex; align-items:center; justify-content:center; z-index:999; animation:fadeIn 0.3s ease; }
        .ee-success-card { background:#F8FCFF; border-radius:22px; padding:44px; text-align:center; max-width:340px; width:90%; animation:popIn 0.4s cubic-bezier(0.175,0.885,0.32,1.275) both; }
        .ee-success-icon { width:64px; height:64px; background:linear-gradient(135deg,#334EAC,#4F6FE8); border-radius:18px; display:flex; align-items:center; justify-content:center; margin:0 auto 18px; box-shadow:0 10px 28px rgba(51,78,172,0.35); }
        .ee-success-title { font-family:'Outfit',sans-serif; font-size:20px; font-weight:700; color:#081F5C; margin-bottom:6px; }
        .ee-success-sub { font-size:13px; color:#7096D1; }
        @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
        @keyframes popIn { from { opacity:0; transform:scale(0.85); } to { opacity:1; transform:scale(1); } }

        @media (max-width:900px) {
          .ee-left { display:none; }
          .ee-right { margin-left:0; padding:24px; }
          .ee-grid-2 { grid-template-columns:1fr; }
        }

        @media (max-width:768px) {
          .ee-right { padding:20px 16px; }
          .ee-section { padding:20px; border-radius:16px; }
          .ee-form-header { flex-direction:column; align-items:flex-start; gap:12px; }
          .ee-save-top-btn { width:100%; justify-content:center; }
          .ee-actions { flex-direction:column-reverse; }
          .ee-submit-btn, .ee-cancel-btn { width:100%; justify-content:center; }
          .ee-mobile-back { display:flex !important; }
        }

        @media (max-width:480px) {
          .ee-right { padding:16px 12px; }
          .ee-input, .ee-textarea { font-size:14px; padding:10px 12px; }
        }
      `}</style>

      <canvas ref={canvasRef} className="ee-canvas" />

      {showCropper && (
        <div className="ee-cropper-overlay">
          <div className="ee-cropper-modal">
            <div className="ee-cropper-title">Crop Image</div>
            <div className="ee-cropper-sub">Preview your image. It will be auto-cropped to 16:9 for best display.</div>
            <img ref={imgRef} src={cropSrc} className="ee-cropper-img" alt="preview" />
            <div className="ee-cropper-actions">
              <button className="ee-cropper-cancel" onClick={() => { setShowCropper(false); setCropSrc(null); }}>Cancel</button>
              <button className="ee-cropper-upload" onClick={handleCropAndUpload}>✂️ Crop & Upload</button>
            </div>
          </div>
        </div>
      )}

      {success && (
        <div className="ee-success">
          <div className="ee-success-card">
            <div className="ee-success-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            </div>
            <h2 className="ee-success-title">Changes Saved!</h2>
            <p className="ee-success-sub">Redirecting to dashboard...</p>
          </div>
        </div>
      )}

      <div className="ee-root">
        {/* LEFT PANEL */}
        <aside className="ee-left">
          <button className="ee-back-btn" onClick={() => navigate("/dashboard")}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
            </svg>
            Back to Dashboard
          </button>
          <div className="ee-left-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
          </div>
          <h2 className="ee-left-title">Edit<br /><span>Event</span></h2>
          <p className="ee-left-desc">Make your changes below and hit Save when you are ready.</p>
          <div className="ee-changes">
            <div className="ee-changes-label">Field Status</div>
            {[
              { label: "Event Name", key: "name" },
              { label: "Date & Time", key: "date" },
              { label: "Venue", key: "venue" },
              { label: "Description", key: "description" },
              { label: "Deadline", key: "deadlineDate" },
            ].map((item, i) => (
              <div key={i} className="ee-change-item">
                <div className={`ee-change-dot ${filled(event[item.key]) ? "active" : ""}`} />
                {item.label}
              </div>
            ))}
          </div>
        </aside>

        {/* RIGHT FORM */}
        <div className="ee-right">
          <button
            onClick={() => navigate("/dashboard")}
            style={{
              display: "none",
              alignItems: "center",
              gap: "6px",
              background: "none",
              border: "none",
              color: "#334EAC",
              fontFamily: "'Outfit', sans-serif",
              fontWeight: 600,
              fontSize: "14px",
              cursor: "pointer",
              marginBottom: "16px",
              padding: "0"
            }}
            className="ee-mobile-back"
          >
            ← Back to Dashboard
          </button>
          <div className="ee-form-header">
            <div>
              <h2 className="ee-form-title">Edit Event Details</h2>
              <p className="ee-form-sub">Edit anything below and save when done</p>
            </div>
          </div>

          {/* BASIC INFO */}
          <div className="ee-section">
            <div className="ee-section-header">
              <div className="ee-section-icon">✨</div>
              <div>
                <div className="ee-section-title">Basic Information</div>
                <div className="ee-section-sub">Name, image and description</div>
              </div>
            </div>
            <div className="ee-grid-1">
              <div className="ee-field">
                <label className="ee-label">Event Name</label>
                <input className={`ee-input ${filled(event.name) ? "filled" : ""}`} placeholder="Event name" value={event.name || ""} onChange={e => set("name", e.target.value)} />
              </div>
              <div className="ee-field">
                <label className="ee-label">Event Image</label>
                <div className={`ee-upload-area ${filled(event.image) ? "has-img" : ""}`}>
                  {imgUploading ? (
                    <div className="ee-uploading">
                      <div className="ee-spinner" />
                      <span>Uploading...</span>
                    </div>
                  ) : filled(event.image) ? (
                    <>
                      <img className="ee-upload-preview" src={event.image} alt="preview" />
                      <div className="ee-upload-overlay">
                        <span className="ee-upload-change">📷 Change Image</span>
                      </div>
                      <input className="ee-upload-input" type="file" accept="image/*" onChange={e => handleFileSelect(e.target.files[0])} />
                    </>
                  ) : (
                    <>
                      <div className="ee-upload-icon">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>
                        </svg>
                      </div>
                      <div className="ee-upload-text">Click to upload event image</div>
                      <div className="ee-upload-sub">PNG, JPG, WEBP up to 10MB</div>
                      <input className="ee-upload-input" type="file" accept="image/*" onChange={e => handleFileSelect(e.target.files[0])} />
                    </>
                  )}
                </div>
              </div>
              <div className="ee-field">
                <label className="ee-label">Description</label>
                <textarea className={`ee-textarea ${filled(event.description) ? "filled" : ""}`} placeholder="Event description..." value={event.description || ""} onChange={e => set("description", e.target.value)} />
              </div>
            </div>
          </div>

          {/* DATE TIME VENUE */}
          <div className="ee-section">
            <div className="ee-section-header">
              <div className="ee-section-icon">📅</div>
              <div>
                <div className="ee-section-title">Date, Time & Venue</div>
                <div className="ee-section-sub">When and where is your event?</div>
              </div>
            </div>
            <div className="ee-grid-2">
              <div className="ee-field">
                <label className="ee-label">Event Date</label>
                <input type="date" className={`ee-input ${filled(event.date) ? "filled" : ""}`} value={event.date || ""} onChange={e => set("date", e.target.value)} />
              </div>
              <div className="ee-field">
                <label className="ee-label">Venue</label>
                <input className={`ee-input ${filled(event.venue) ? "filled" : ""}`} placeholder="Venue name" value={event.venue || ""} onChange={e => set("venue", e.target.value)} />
              </div>
              <div className="ee-field">
                <label className="ee-label">Start Time <span style={{color:"#F87171"}}>*</span></label>
                <TimePickerAMPM value={event.startTime || ""} onChange={v => set("startTime", v)} />
              </div>
              <div className="ee-field">
                <label className="ee-label">End Time <span style={{color:"#F87171"}}>*</span></label>
                <TimePickerAMPM value={event.endTime || ""} onChange={v => set("endTime", v)} />
              </div>
            </div>
          </div>

          {/* DEADLINE */}
          <div className="ee-section">
            <div className="ee-section-header">
              <div className="ee-section-icon">⏳</div>
              <div>
                <div className="ee-section-title">Registration Deadline</div>
                <div className="ee-section-sub">When does registration close?</div>
              </div>
            </div>
            <div className="ee-grid-2">
              <div className="ee-field">
                <label className="ee-label">Deadline Date</label>
                <input type="date" className={`ee-input ${filled(event.deadlineDate) ? "filled" : ""}`} value={event.deadlineDate || ""} onChange={e => set("deadlineDate", e.target.value)} />
              </div>
              <div className="ee-field">
                <label className="ee-label">Deadline Time</label>
                <TimePickerAMPM value={event.deadlineTime || ""} onChange={v => set("deadlineTime", v)} />
              </div>
            </div>
          </div>

          {/* BOTTOM ACTIONS */}
          {saveError && (
            <div style={{
              background: "#FEF2F2", border: "1px solid #FECACA",
              borderRadius: "10px", padding: "12px 16px",
              fontSize: "13px", color: "#DC2626",
              fontFamily: "'Outfit', sans-serif",
              marginBottom: "8px"
            }}>
              ⚠️ {saveError}
            </div>
          )}
          <div className="ee-actions">
            <button className="ee-cancel-btn" onClick={() => navigate("/dashboard")}>Cancel</button>
            <button className="ee-submit-btn" onClick={handleSave} disabled={saveLoading}>
              {saveLoading
                ? <><div className="ee-spinner" /><span>Saving...</span></>
                : <>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
                      <polyline points="17 21 17 13 7 13 7 21"/>
                    </svg>
                    <span>Save Changes</span>
                  </>
              }
            </button>
          </div>
        </div>
      </div>
    </>
  );
}