import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { collection, query, where, getDocs, updateDoc, doc } from "firebase/firestore";
import { db } from "../firebase";

export default function ScannerPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const scannerRef = useRef(null);
  const [scanResult, setScanResult] = useState(null); // null | { type, name, message }
  const [scanCount, setScanCount] = useState(0);
  const [recentScans, setRecentScans] = useState([]);

  useEffect(() => {
    let isActive = true;

    const initScanner = async () => {
      // Clear any existing scanner first
      if (scannerRef.current) {
        try {
          await scannerRef.current.clear();
        } catch (e) {}
        scannerRef.current = null;
      }

      // Clear the reader div
      const reader = document.getElementById("reader");
      if (reader) reader.innerHTML = "";

      if (!isActive) return;

      const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      const scanner = new Html5QrcodeScanner(
        "reader",
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          rememberLastUsedCamera: false,
          supportedScanTypes: [0],
          ...(isMobile && { facingMode: "environment" })
        },
        false
      );

      scanner.render(async (decodedText) => {
        try {
          const q = query(
            collection(db, "registrations"),
            where("ticketId", "==", decodedText),
            where("eventId", "==", eventId)
          );
          const snap = await getDocs(q);

          if (snap.empty) {
            setScanResult({ type: "error", message: "Invalid ticket", detail: "This QR code is not registered for this event." });
            return;
          }

          const docSnap = snap.docs[0];
          const data = docSnap.data();

          if (data.status === "attended") {
            setScanResult({ type: "warning", name: data.name, message: "Already checked in", detail: `${data.name || "Participant"} has already been marked as attended.` });
            return;
          }

          await updateDoc(doc(db, "registrations", docSnap.id), { status: "attended" });

          setScanCount(c => c + 1);
          setRecentScans(prev => [{
            name: data.name || "Unknown",
            email: data.email || "",
            time: new Date().toLocaleTimeString(),
            ticketId: decodedText,
          }, ...prev.slice(0, 9)]);

          setScanResult({ type: "success", name: data.name, message: "Attendance marked!", detail: `${data.name || "Participant"} has been successfully checked in.` });

        } catch (err) {
          console.error(err);
          setScanResult({ type: "error", message: "Scan error", detail: "Something went wrong. Please try again." });
        }

        setTimeout(() => setScanResult(null), 4000);
      });

      scannerRef.current = scanner;
    };

    initScanner();

    return () => {
      isActive = false;
      if (scannerRef.current) {
        scannerRef.current.clear().catch(() => {});
        scannerRef.current = null;
      }
      // Also clear the reader div on cleanup
      const reader = document.getElementById("reader");
      if (reader) reader.innerHTML = "";
    };
  }, [eventId]);

  const resultConfig = {
    success: { color: "#059669", bg: "#ECFDF5", border: "#A7F3D0", icon: "✓", label: "Success" },
    warning: { color: "#D97706", bg: "#FFFBEB", border: "#FDE68A", icon: "⚠", label: "Warning" },
    error:   { color: "#DC2626", bg: "#FEF2F2", border: "#FECACA", icon: "✕", label: "Error" },
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }

        .sc-root {
          min-height: 100vh;
          background: #E7F1FF;
          font-family: 'DM Sans', sans-serif;
          color: #081F5C;
        }

        /* TOPBAR */
        .sc-topbar {
          position: sticky; top: 0; z-index: 100;
          height: 64px;
          display: flex; align-items: center; justify-content: space-between;
          padding: 0 40px;
          background: rgba(8,31,92,0.97);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255,255,255,0.07);
        }

        .sc-topbar-left { display: flex; align-items: center; gap: 14px; }

        .sc-back-btn {
          display: flex; align-items: center; gap: 6px;
          font-size: 13px; font-weight: 500;
          color: rgba(255,255,255,0.5);
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 8px; padding: 7px 14px;
          cursor: pointer; font-family: 'DM Sans', sans-serif;
          transition: all 0.2s;
        }
        .sc-back-btn:hover { background: rgba(255,255,255,0.1); color: #fff; }

        .sc-topbar-divider { width:1px; height:18px; background: rgba(255,255,255,0.1); }

        .sc-topbar-title {
          font-family: 'Outfit', sans-serif;
          font-size: 15px; font-weight: 700; color: #fff;
        }

        .sc-topbar-right { display: flex; align-items: center; gap: 10px; }

        .sc-count-badge {
          display: flex; align-items: center; gap: 8px;
          padding: 7px 16px;
          background: rgba(5,150,105,0.15);
          border: 1px solid rgba(5,150,105,0.25);
          border-radius: 9px;
          font-size: 13px; font-weight: 600;
          color: #34D399;
          font-family: 'Outfit', sans-serif;
        }

        .sc-count-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: #34D399;
          animation: dotPulse 1.5s ease-in-out infinite;
        }

        @keyframes dotPulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.4;transform:scale(0.75)} }

        /* LAYOUT */
        .sc-layout {
          max-width: 1100px;
          margin: 0 auto;
          padding: 40px 40px 80px;
          display: grid;
          grid-template-columns: 1fr 360px;
          gap: 28px;
          align-items: start;
        }

        /* LEFT - SCANNER */
        .sc-left {}

        .sc-mobile-back {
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

        .sc-section-label {
          font-size: 10px; font-weight: 700;
          letter-spacing: 0.15em; text-transform: uppercase;
          color: #7096D1; margin-bottom: 8px;
          font-family: 'Outfit', sans-serif;
        }

        .sc-section-title {
          font-family: 'Outfit', sans-serif;
          font-size: 22px; font-weight: 700;
          color: #081F5C; margin-bottom: 24px;
        }

        /* Scanner card */
        .sc-scanner-card {
          background: #081F5C;
          border-radius: 24px;
          overflow: hidden;
          box-shadow: 0 20px 60px rgba(8,31,92,0.2);
          position: relative;
        }

        .sc-scanner-card-top {
          padding: 28px 28px 0;
          position: relative;
          z-index: 1;
        }

        /* Animated dot grid */
        .sc-scanner-dots {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px);
          background-size: 24px 24px;
          pointer-events: none;
        }

        .sc-scanner-orb {
          position: absolute;
          width: 300px; height: 300px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(51,78,172,0.3) 0%, transparent 70%);
          top: -100px; right: -50px;
          pointer-events: none;
        }

        .sc-scanner-pill {
          display: inline-flex; align-items: center; gap: 7px;
          background: rgba(255,255,255,0.08);
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 999px;
          padding: 5px 14px; margin-bottom: 14px;
        }

        .sc-scanner-pill-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: #34D399;
          animation: dotPulse 1.5s ease-in-out infinite;
        }

        .sc-scanner-pill-text {
          font-size: 12px; color: rgba(255,255,255,0.7);
          letter-spacing: 0.05em;
        }

        .sc-scanner-heading {
          font-family: 'Outfit', sans-serif;
          font-size: 22px; font-weight: 800; color: #fff;
          margin-bottom: 6px;
        }

        .sc-scanner-sub {
          font-size: 13px; color: rgba(112,150,209,0.7);
          margin-bottom: 24px;
        }

        /* QR reader container */
        .sc-reader-wrap {
          position: relative;
          padding: 0 28px 28px;
          z-index: 1;
        }

        #reader {
          border-radius: 16px;
          overflow: hidden;
          background: #050F2E;
        }

        /* Override html5-qrcode default styles */
        #reader video { border-radius: 12px; }
        #reader__scan_region { border-radius: 12px; }
        #reader__dashboard { background: transparent !important; padding: 12px 0 0 !important; }
        #reader__dashboard_section_swaplink { color: #7096D1 !important; font-family: 'DM Sans', sans-serif !important; font-size: 13px !important; }
        #reader__status_span { color: rgba(112,150,209,0.7) !important; font-family: 'DM Sans', sans-serif !important; font-size: 12px !important; }
        #reader__header_message { color: rgba(255,255,255,0.5) !important; font-family: 'DM Sans', sans-serif !important; font-size: 12px !important; }
        #html5-qrcode-button-camera-permission,
        #html5-qrcode-button-camera-start,
        #html5-qrcode-button-camera-stop {
          background: linear-gradient(135deg, #334EAC, #4F6FE8) !important;
          color: white !important;
          border: none !important;
          border-radius: 10px !important;
          padding: 10px 20px !important;
          font-family: 'DM Sans', sans-serif !important;
          font-size: 13px !important;
          font-weight: 600 !important;
          cursor: pointer !important;
          transition: all 0.2s !important;
        }
        #html5-qrcode-button-camera-stop {
          background: rgba(248,113,113,0.15) !important;
          color: #F87171 !important;
          border: 1px solid rgba(248,113,113,0.2) !important;
        }
        #html5-qrcode-anchor-scan-type-change {
          color: #7096D1 !important;
          font-family: 'DM Sans', sans-serif !important;
          font-size: 12px !important;
        }

        /* RESULT OVERLAY */
        .sc-result {
          position: absolute;
          inset: 0;
          display: flex; align-items: center; justify-content: center;
          background: rgba(8,31,92,0.85);
          backdrop-filter: blur(8px);
          z-index: 10;
          border-radius: 16px;
          animation: fadeIn 0.2s ease;
        }

        @keyframes fadeIn { from{opacity:0} to{opacity:1} }

        .sc-result-inner {
          text-align: center; padding: 32px 24px;
          animation: popIn 0.3s cubic-bezier(0.175,0.885,0.32,1.275) both;
        }

        @keyframes popIn {
          from { opacity:0; transform:scale(0.85); }
          to   { opacity:1; transform:scale(1); }
        }

        .sc-result-icon {
          width: 64px; height: 64px;
          border-radius: 18px;
          display: flex; align-items: center; justify-content: center;
          font-size: 28px; margin: 0 auto 16px;
          font-weight: 700;
        }

        .sc-result-msg {
          font-family: 'Outfit', sans-serif;
          font-size: 18px; font-weight: 800; color: #fff;
          margin-bottom: 6px;
        }

        .sc-result-detail {
          font-size: 13px; color: rgba(255,255,255,0.6);
          max-width: 240px; line-height: 1.5;
          margin: 0 auto;
        }

        /* Instructions */
        .sc-instructions {
          display: flex; flex-direction: column; gap: 10px;
          margin-top: 20px;
        }

        .sc-instruction-item {
          display: flex; align-items: center; gap: 12px;
          padding: 12px 14px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 11px;
        }

        .sc-instruction-num {
          width: 24px; height: 24px;
          border-radius: 7px;
          background: rgba(51,78,172,0.3);
          display: flex; align-items: center; justify-content: center;
          font-size: 11px; font-weight: 700;
          color: #7096D1; flex-shrink: 0;
          font-family: 'Outfit', sans-serif;
        }

        .sc-instruction-text {
          font-size: 13px; color: rgba(112,150,209,0.7);
          line-height: 1.4;
        }

        /* RIGHT - RECENT SCANS */
        .sc-right {
          position: sticky;
          top: 88px;
          display: flex; flex-direction: column; gap: 20px;
        }

        /* Stats */
        .sc-stats {
          display: grid; grid-template-columns: 1fr 1fr; gap: 12px;
        }

        .sc-stat {
          background: #F8FCFF;
          border: 1px solid #D0E3FF;
          border-radius: 14px;
          padding: 16px 18px;
          transition: all 0.25s;
        }

        .sc-stat:hover { transform: translateY(-2px); box-shadow: 0 6px 18px rgba(8,31,92,0.07); }

        .sc-stat-num {
          font-family: 'Outfit', sans-serif;
          font-size: 26px; font-weight: 800; color: #081F5C; line-height: 1;
          margin-bottom: 4px;
        }

        .sc-stat-label { font-size: 12px; color: #7096D1; font-weight: 500; }

        /* Recent scans card */
        .sc-recent-card {
          background: #F8FCFF;
          border: 1px solid #D0E3FF;
          border-radius: 18px;
          overflow: hidden;
        }

        .sc-recent-header {
          padding: 18px 20px;
          border-bottom: 1px solid #E7F1FF;
          display: flex; align-items: center; justify-content: space-between;
        }

        .sc-recent-title {
          font-family: 'Outfit', sans-serif;
          font-size: 15px; font-weight: 700; color: #081F5C;
        }

        .sc-recent-count {
          font-size: 12px; color: #7096D1;
          background: #E7F1FF; padding: 3px 10px;
          border-radius: 999px; font-weight: 500;
        }

        .sc-recent-body {
          max-height: 380px; overflow-y: auto;
        }

        .sc-recent-body::-webkit-scrollbar { width: 4px; }
        .sc-recent-body::-webkit-scrollbar-track { background: #E7F1FF; }
        .sc-recent-body::-webkit-scrollbar-thumb { background: #7096D1; border-radius: 999px; }

        .sc-recent-empty {
          text-align: center; padding: 40px 20px;
          font-size: 13px; color: #7096D1;
        }

        .sc-recent-empty-icon { font-size: 28px; margin-bottom: 10px; }

        .sc-scan-item {
          display: flex; align-items: center; gap: 12px;
          padding: 14px 18px;
          border-bottom: 1px solid #EEF4FF;
          animation: slideIn 0.3s ease both;
          transition: background 0.15s;
        }

        .sc-scan-item:hover { background: #F0F6FF; }
        .sc-scan-item:last-child { border-bottom: none; }

        @keyframes slideIn {
          from { opacity:0; transform:translateX(-10px); }
          to   { opacity:1; transform:translateX(0); }
        }

        .sc-scan-avatar {
          width: 36px; height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #334EAC, #7096D1);
          display: flex; align-items: center; justify-content: center;
          font-family: 'Outfit', sans-serif;
          font-size: 13px; font-weight: 700; color: #fff;
          flex-shrink: 0;
        }

        .sc-scan-info { flex: 1; min-width: 0; }

        .sc-scan-name {
          font-size: 13px; font-weight: 600; color: #081F5C;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
          margin-bottom: 3px;
        }

        .sc-scan-email {
          font-size: 11px; color: #7096D1;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }

        .sc-scan-time {
          font-size: 11px; color: #A8C4FF;
          font-family: 'JetBrains Mono', monospace;
          flex-shrink: 0;
        }

        .sc-scan-check {
          width: 22px; height: 22px;
          border-radius: 6px;
          background: #ECFDF5; border: 1px solid #A7F3D0;
          display: flex; align-items: center; justify-content: center;
          color: #059669; flex-shrink: 0;
        }

        @media (max-width: 900px) {
          .sc-layout { grid-template-columns: 1fr; padding: 24px 20px 60px; }
          .sc-right { position: static; }
          .sc-topbar { padding: 0 20px; }
        }

        @media (max-width: 768px) {
          .sc-topbar { height: auto; padding: 12px 16px; flex-wrap: wrap; gap: 8px; }
          .sc-topbar-title { font-size: 15px; }
          .sc-layout { padding: 20px 16px 48px; gap: 20px; }
          .sc-scanner-card { padding: 24px 16px; }
          .sc-result-overlay { padding: 20px 16px; border-radius: 16px; }
          .sc-checkin-item { padding: 12px 14px; }
          .sc-mobile-back { display: flex !important; }
        }

        @media (max-width: 480px) {
          .sc-back-btn span { display: none; }
          .sc-scan-count { font-size: 11px; padding: 4px 10px; }
        }
      `}</style>

      <div className="sc-root">

        {/* TOPBAR */}
        <div className="sc-topbar">
          <div className="sc-topbar-left">
            <button className="sc-back-btn" onClick={() => navigate(`/admin/event/${eventId}`)}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
              </svg>
              Workspace
            </button>
            <div className="sc-topbar-divider" />
            <span className="sc-topbar-title">QR Scanner</span>
          </div>
          <div className="sc-topbar-right">
            <span style={{fontSize:"13px", color:"#7096D1", fontFamily:"'Outfit',sans-serif", fontWeight:600}}>
              {scanCount} scanned
            </span>
          </div>
        </div>

        {/* LAYOUT */}
        <div className="sc-layout">

          {/* LEFT */}
          <div className="sc-left">
            <button onClick={() => navigate(`/admin/event/${eventId}`)} className="sc-mobile-back">
              ← Back to Workspace
            </button>
            <h2 className="sc-section-title">QR Code Scanner</h2>

            <div className="sc-scanner-card">
              <div className="sc-scanner-dots" />
              <div className="sc-scanner-orb" />

              <div className="sc-scanner-card-top">
                <h3 className="sc-scanner-heading">Scan Participant Ticket</h3>
                <p className="sc-scanner-sub">Hold the QR code within the camera frame to check in</p>
              </div>

              <div className="sc-reader-wrap">
                <div style={{position:"relative"}}>
                  <div id="reader" />

                  {/* Result overlay */}
                  {scanResult && (
                    <div className="sc-result">
                      <div className="sc-result-inner">
                        <div
                          className="sc-result-icon"
                          style={{
                            background: resultConfig[scanResult.type].bg,
                            color: resultConfig[scanResult.type].color,
                          }}
                        >
                          {resultConfig[scanResult.type].icon}
                        </div>
                        <div className="sc-result-msg">{scanResult.message}</div>
                        <div className="sc-result-detail">{scanResult.detail}</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT */}
          <div className="sc-right">

            {/* Stats */}
            <div className="sc-stats">
              <div className="sc-stat">
                <div className="sc-stat-num">{scanCount}</div>
                <div className="sc-stat-label">Checked In</div>
              </div>
              <div className="sc-stat">
                <div className="sc-stat-num" style={{color:"#059669"}}>{recentScans.length > 0 ? "Live" : "—"}</div>
                <div className="sc-stat-label">Scanner Status</div>
              </div>
            </div>

            {/* Recent scans */}
            <div className="sc-recent-card">
              <div className="sc-recent-header">
                <h3 className="sc-recent-title">Recent Check-ins</h3>
                <span className="sc-recent-count">{recentScans.length}</span>
              </div>

              <div className="sc-recent-body">
                {recentScans.length === 0 ? (
                  <div className="sc-recent-empty">
                    <div className="sc-recent-empty-icon">🎫</div>
                    <p>No scans yet. Start scanning to see check-ins here.</p>
                  </div>
                ) : (
                  recentScans.map((s, i) => {
                    const initials = s.name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
                    return (
                      <div key={i} className="sc-scan-item">
                        <div className="sc-scan-avatar">{initials}</div>
                        <div className="sc-scan-info">
                          <div className="sc-scan-name">{s.name}</div>
                          <div className="sc-scan-email">{s.email}</div>
                        </div>
                        <div className="sc-scan-time">{s.time}</div>
                        <div className="sc-scan-check">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12"/>
                          </svg>
                        </div>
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