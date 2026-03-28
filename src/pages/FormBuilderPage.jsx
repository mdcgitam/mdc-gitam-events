import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase";

export default function FormBuilderPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const [fields, setFields] = useState([]);
  const [label, setLabel] = useState("");
  const [type, setType] = useState("text");
  const [required, setRequired] = useState(false);
  const [options, setOptions] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [saved, setSaved] = useState(false);

  const defaultFields = [
    { id: "name", label: "Name", type: "text", required: true, order: 1 },
    { id: "email", label: "Email", type: "email", required: true, order: 2 },
    { id: "regNumber", label: "Registration Number", type: "text", required: true, order: 3 },
    { id: "year", label: "Year", type: "dropdown", required: true, order: 4, options: ["1st Year","2nd Year","3rd Year","4th Year","5th Year"] },
    { id: "department", label: "Department", type: "dropdown", required: true, order: 5, options: ["CSE","CSE AIML","CSE DS","CSE IoT","CSE CS","EEE"] },
    { id: "gender", label: "Gender", type: "dropdown", required: true, order: 6, options: ["Male", "Female"] },
  ];

  useEffect(() => {
    const fetchForm = async () => {
      const ref = doc(db, "forms", eventId);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        let f = snap.data().fields || [];
        f.sort((a, b) => a.order - b.order);

        // Auto-add regNumber if missing
        if (!f.find(field => field.id === "regNumber")) {
          const nameIdx = f.findIndex(field => field.id === "name");
          const emailIdx = f.findIndex(field => field.id === "email");
          const insertAt = emailIdx >= 0 ? emailIdx + 1 : (nameIdx >= 0 ? nameIdx + 1 : 2);
          const regField = { id: "regNumber", label: "Registration Number", type: "text", required: true, order: insertAt + 0.5 };
          f.splice(insertAt, 0, regField);
          // Re-assign orders
          f = f.map((field, i) => ({ ...field, order: i + 1 }));
          await setDoc(ref, { eventId, fields: f });
        }

        setFields(f);
      } else {
        await setDoc(ref, { eventId, fields: defaultFields });
        setFields(defaultFields);
      }
    };
    fetchForm();
  }, [eventId]);

  const saveFields = async (updated) => {
    setFields(updated);
    await setDoc(doc(db, "forms", eventId), { eventId, fields: updated });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const addOrUpdateField = () => {
    if (!label) return;
    if (editingId) {
      const updated = fields.map(f =>
        f.id === editingId ? {
          ...f, label, type, required,
          options: ["radio","checkbox","dropdown"].includes(type)
            ? options.split(",").map(o => o.trim()) : []
        } : f
      );
      saveFields(updated);
      setEditingId(null);
    } else {
      const newField = {
        id: Date.now().toString(), label, type, required,
        order: fields.length + 1,
        options: ["radio","checkbox","dropdown"].includes(type)
          ? options.split(",").map(o => o.trim()) : []
      };
      saveFields([...fields, newField]);
    }
    setLabel(""); setType("text"); setRequired(false); setOptions("");
  };

  const deleteField = (id) => {
    if (id === "name" || id === "email" || id === "regNumber") return;
    saveFields(fields.filter(f => f.id !== id));
  };

  const editField = (field) => {
    setEditingId(field.id);
    setLabel(field.label);
    setType(field.type);
    setRequired(field.required);
    setOptions(field.options?.join(", ") || "");
  };

  const moveUp = (index) => {
    if (index === 0) return;
    const updated = [...fields];
    [updated[index - 1], updated[index]] = [updated[index], updated[index - 1]];
    updated.forEach((f, i) => (f.order = i + 1));
    saveFields(updated);
  };

  const moveDown = (index) => {
    if (index === fields.length - 1) return;
    const updated = [...fields];
    [updated[index + 1], updated[index]] = [updated[index], updated[index + 1]];
    updated.forEach((f, i) => (f.order = i + 1));
    saveFields(updated);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setLabel(""); setType("text"); setRequired(false); setOptions("");
  };

  const typeOptions = [
    { value: "text", label: "Short Text", icon: "Aa" },
    { value: "textarea", label: "Long Text", icon: "¶" },
    { value: "email", label: "Email", icon: "@" },
    { value: "phone", label: "Phone", icon: "☎" },
    { value: "radio", label: "Radio", icon: "◉" },
    { value: "checkbox", label: "Checkbox", icon: "☑" },
    { value: "dropdown", label: "Dropdown", icon: "▾" },
  ];

  const getTypeLabel = (t) => typeOptions.find(o => o.value === t)?.label || t;
  const getTypeIcon = (t) => typeOptions.find(o => o.value === t)?.icon || "Aa";
  const needsOptions = ["radio","checkbox","dropdown"].includes(type);
  const isDefault = (id) => ["name","email","regNumber","gender","department","year"].includes(id);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }

        .fb-root {
          min-height: 100vh;
          background: #E7F1FF;
          font-family: 'DM Sans', sans-serif;
          color: #081F5C;
        }

        /* TOPBAR */
        .fb-topbar {
          position: sticky; top: 0; z-index: 100;
          height: 60px;
          display: flex; align-items: center; justify-content: space-between;
          padding: 0 40px;
          background: rgba(8,31,92,0.96);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255,255,255,0.07);
        }

        .fb-topbar-left { display: flex; align-items: center; gap: 14px; }

        .fb-topbar-logo {
          display: flex; align-items: center; gap: 8px;
        }

        .fb-topbar-logo-icon {
          width: 30px; height: 30px;
          background: linear-gradient(135deg, #334EAC, #4F6FE8);
          border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
        }

        .fb-topbar-logo-text {
          font-family: 'Outfit', sans-serif;
          font-size: 14px; font-weight: 700; color: #fff;
        }

        .fb-topbar-divider {
          width: 1px; height: 18px;
          background: rgba(255,255,255,0.1);
        }

        .fb-topbar-title {
          font-size: 14px; font-weight: 500;
          color: rgba(255,255,255,0.6);
        }

        .fb-save-indicator {
          display: flex; align-items: center; gap: 6px;
          font-size: 12px; font-weight: 500;
          padding: 6px 14px; border-radius: 8px;
          transition: all 0.3s ease;
        }

        .fb-save-indicator.saving {
          background: rgba(51,78,172,0.2);
          color: #7096D1;
          border: 1px solid rgba(51,78,172,0.2);
        }

        .fb-save-indicator.saved {
          background: rgba(5,150,105,0.15);
          color: #059669;
          border: 1px solid rgba(5,150,105,0.2);
        }

        .fb-save-dot {
          width: 6px; height: 6px; border-radius: 50%;
        }

        .fb-save-indicator.saving .fb-save-dot { background: #7096D1; animation: dotPulse 1s infinite; }
        .fb-save-indicator.saved .fb-save-dot { background: #059669; }

        @keyframes dotPulse { 0%,100%{opacity:1} 50%{opacity:0.3} }

        /* MAIN LAYOUT */
        .fb-layout {
          display: grid;
          grid-template-columns: 380px 1fr;
          gap: 0;
          min-height: calc(100vh - 60px);
        }

        /* LEFT - ADD FIELD PANEL */
        .fb-left {
          background: #F8FCFF;
          border-right: 1px solid #D0E3FF;
          padding: 32px 28px;
          position: sticky;
          top: 60px;
          height: calc(100vh - 60px);
          overflow-y: auto;
        }

        .fb-panel-title {
          font-family: 'Outfit', sans-serif;
          font-size: 16px; font-weight: 700;
          color: #081F5C; margin-bottom: 4px;
        }

        .fb-panel-sub {
          font-size: 13px; color: #7096D1; margin-bottom: 24px;
        }

        .fb-field-group { margin-bottom: 18px; }

        .fb-label {
          display: block;
          font-size: 11px; font-weight: 700;
          letter-spacing: 0.1em; text-transform: uppercase;
          color: #334EAC; margin-bottom: 7px;
          font-family: 'Outfit', sans-serif;
        }

        .fb-input, .fb-select, .fb-textarea {
          width: 100%;
          padding: 12px 14px;
          background: #fff;
          border: 1.5px solid #D0E3FF;
          border-radius: 11px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          color: #081F5C;
          outline: none;
          transition: all 0.2s ease;
        }

        .fb-input:focus, .fb-select:focus {
          border-color: #334EAC;
          box-shadow: 0 0 0 3px rgba(51,78,172,0.08);
        }

        .fb-input::placeholder { color: #A8C4FF; }

        /* Type selector grid */
        .fb-type-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 8px;
        }

        .fb-type-btn {
          display: flex; align-items: center; gap: 8px;
          padding: 10px 12px;
          background: #fff;
          border: 1.5px solid #D0E3FF;
          border-radius: 10px;
          font-size: 13px; font-weight: 500;
          color: #334EAC;
          cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.2s ease;
        }

        .fb-type-btn:hover { border-color: #7096D1; background: #F0F6FF; }

        .fb-type-btn.active {
          border-color: #334EAC;
          background: #E7F1FF;
          color: #081F5C;
          font-weight: 600;
        }

        .fb-type-icon {
          width: 24px; height: 24px;
          background: #E7F1FF;
          border-radius: 6px;
          display: flex; align-items: center; justify-content: center;
          font-size: 11px; font-weight: 700;
          color: #334EAC;
          flex-shrink: 0;
        }

        .fb-type-btn.active .fb-type-icon {
          background: #334EAC; color: #fff;
        }

        /* Required toggle */
        .fb-toggle-row {
          display: flex; align-items: center; justify-content: space-between;
          padding: 12px 14px;
          background: #fff;
          border: 1.5px solid #D0E3FF;
          border-radius: 11px;
        }

        .fb-toggle-label { font-size: 14px; font-weight: 500; color: #081F5C; }
        .fb-toggle-sub { font-size: 12px; color: #7096D1; }

        .fb-toggle {
          position: relative;
          width: 40px; height: 22px;
          cursor: pointer;
        }

        .fb-toggle input { opacity: 0; width: 0; height: 0; }

        .fb-toggle-slider {
          position: absolute; inset: 0;
          background: #D0E3FF;
          border-radius: 999px;
          transition: all 0.3s ease;
        }

        .fb-toggle-slider::before {
          content: '';
          position: absolute;
          width: 16px; height: 16px;
          border-radius: 50%;
          background: #fff;
          top: 3px; left: 3px;
          transition: transform 0.3s ease;
          box-shadow: 0 2px 4px rgba(0,0,0,0.15);
        }

        .fb-toggle input:checked + .fb-toggle-slider {
          background: linear-gradient(135deg, #334EAC, #4F6FE8);
        }

        .fb-toggle input:checked + .fb-toggle-slider::before {
          transform: translateX(18px);
        }

        /* Add button */
        .fb-add-btn {
          width: 100%;
          padding: 13px;
          background: linear-gradient(135deg, #334EAC, #4F6FE8);
          color: #fff;
          border: none;
          border-radius: 12px;
          font-size: 14px; font-weight: 600;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 16px rgba(51,78,172,0.3);
          display: flex; align-items: center; justify-content: center;
          gap: 8px;
          position: relative; overflow: hidden;
          margin-top: 20px;
        }

        .fb-add-btn::before {
          content: '';
          position: absolute; inset: 0;
          background: linear-gradient(135deg, #081F5C, #334EAC);
          opacity: 0; transition: opacity 0.3s;
        }

        .fb-add-btn:hover::before { opacity: 1; }
        .fb-add-btn:hover { transform: translateY(-1px); box-shadow: 0 8px 24px rgba(51,78,172,0.45); }
        .fb-add-btn > * { position: relative; z-index: 1; }

        .fb-cancel-btn {
          width: 100%;
          padding: 12px;
          background: transparent;
          border: 1.5px solid #D0E3FF;
          border-radius: 12px;
          font-size: 14px; font-weight: 500;
          color: #7096D1;
          cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.2s ease;
          margin-top: 8px;
        }

        .fb-cancel-btn:hover { border-color: #7096D1; color: #334EAC; background: #F0F6FF; }

        /* RIGHT - FIELD LIST */
        .fb-right {
          padding: 32px 36px;
          overflow-y: auto;
        }

        .fb-mobile-back {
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

        .fb-right-header {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 24px;
        }

        .fb-right-title {
          font-family: 'Outfit', sans-serif;
          font-size: 18px; font-weight: 700; color: #081F5C;
        }

        .fb-field-count {
          font-size: 13px; color: #7096D1;
          background: #D0E3FF;
          padding: 4px 12px; border-radius: 999px;
          font-weight: 500;
        }

        /* Field item */
        .fb-field-item {
          background: #F8FCFF;
          border: 1px solid #D0E3FF;
          border-radius: 14px;
          padding: 18px 20px;
          margin-bottom: 12px;
          display: flex; align-items: center; gap: 14px;
          transition: all 0.25s ease;
          animation: fadeUp 0.3s ease both;
        }

        .fb-field-item:hover {
          border-color: #7096D1;
          box-shadow: 0 4px 16px rgba(8,31,92,0.06);
        }

        .fb-field-item.editing {
          border-color: #334EAC;
          background: #EEF4FF;
          box-shadow: 0 0 0 3px rgba(51,78,172,0.1);
        }

        /* Drag handle */
        .fb-drag-handle {
          color: #C0D4F0;
          cursor: grab;
          display: flex;
          flex-direction: column;
          gap: 3px;
          padding: 4px;
          flex-shrink: 0;
        }

        .fb-drag-handle span {
          display: block; width: 16px; height: 1.5px;
          background: currentColor; border-radius: 999px;
        }

        /* Field type badge */
        .fb-field-type-icon {
          width: 38px; height: 38px;
          border-radius: 10px;
          background: #E7F1FF;
          display: flex; align-items: center; justify-content: center;
          font-size: 12px; font-weight: 700;
          color: #334EAC; flex-shrink: 0;
          font-family: 'Outfit', sans-serif;
        }

        .fb-field-info { flex: 1; min-width: 0; }

        .fb-field-name {
          font-size: 15px; font-weight: 600;
          color: #081F5C; margin-bottom: 3px;
        }

        .fb-field-meta {
          display: flex; align-items: center; gap: 8px;
        }

        .fb-field-type-tag {
          font-size: 11px; font-weight: 600;
          color: #7096D1; background: #E7F1FF;
          padding: 2px 8px; border-radius: 999px;
          font-family: 'Outfit', sans-serif;
          text-transform: uppercase; letter-spacing: 0.05em;
        }

        .fb-field-required-tag {
          font-size: 11px; font-weight: 600;
          color: #334EAC; background: #D0E3FF;
          padding: 2px 8px; border-radius: 999px;
        }

        .fb-field-default-tag {
          font-size: 11px; font-weight: 600;
          color: #059669; background: #ECFDF5;
          padding: 2px 8px; border-radius: 999px;
        }

        /* Field actions */
        .fb-field-actions {
          display: flex; align-items: center; gap: 6px;
          flex-shrink: 0;
        }

        .fb-action-btn {
          width: 32px; height: 32px;
          border-radius: 8px;
          border: 1px solid #D0E3FF;
          background: #fff;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease;
          color: #7096D1;
        }

        .fb-action-btn:hover { background: #E7F1FF; border-color: #7096D1; color: #334EAC; }
        .fb-action-btn.danger:hover { background: #FEF2F2; border-color: #FECACA; color: #DC2626; }
        .fb-action-btn.move:hover { background: #E7F1FF; border-color: #7096D1; }
        .fb-action-btn:disabled { opacity: 0.3; cursor: not-allowed; }

        /* Options preview */
        .fb-options-preview {
          display: flex; gap: 6px; flex-wrap: wrap; margin-top: 8px;
        }

        .fb-option-chip {
          font-size: 11px; color: #334EAC;
          background: #E7F1FF; border: 1px solid #D0E3FF;
          padding: 2px 10px; border-radius: 999px;
        }

        /* Empty state */
        .fb-empty {
          text-align: center; padding: 60px 20px;
          background: #F8FCFF;
          border: 2px dashed #D0E3FF;
          border-radius: 16px;
        }

        .fb-empty-icon {
          width: 64px; height: 64px;
          background: #E7F1FF; border-radius: 16px;
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 16px; font-size: 28px;
        }

        .fb-empty-title {
          font-family: 'Outfit', sans-serif;
          font-size: 18px; font-weight: 700;
          color: #081F5C; margin-bottom: 6px;
        }

        .fb-empty-sub { font-size: 14px; color: #7096D1; }

        @keyframes fadeUp {
          from { opacity:0; transform:translateY(10px); }
          to   { opacity:1; transform:translateY(0); }
        }

        @media (max-width: 900px) {
          .fb-layout { grid-template-columns: 1fr; }
          .fb-left { position: static; height: auto; }
          .fb-topbar { padding: 0 20px; }
          .fb-right { padding: 24px 20px; }
        }

        @media (max-width: 768px) {
          .fb-topbar { height: auto; padding: 12px 16px; flex-wrap: wrap; gap: 10px; }
          .fb-topbar-right { flex-wrap: wrap; gap: 8px; }
          .fb-save-btn { padding: 9px 16px; font-size: 13px; }
          .fb-left { padding: 20px 16px; }
          .fb-right { padding: 20px 16px; }
          .fb-type-grid { grid-template-columns: repeat(3,1fr); }
          .fb-field-item { padding: 14px; }
          .fb-mobile-back { display: flex !important; }
        }

        @media (max-width: 480px) {
          .fb-type-grid { grid-template-columns: repeat(2,1fr); }
          .fb-topbar-title { font-size: 14px; }
          .fb-back-btn span { display: none; }
        }
      `}</style>

      <div className="fb-root">

        {/* TOPBAR */}
        <div className="fb-topbar">
          <div className="fb-topbar-left">
            <div className="fb-topbar-logo">
              <span className="fb-topbar-logo-text">MDC Events</span>
            </div>
            <div className="fb-topbar-divider" />
            <span className="fb-topbar-title">Registration Form</span>
          </div>

          {saved && (
            <span style={{
              fontSize: "13px",
              color: "#059669",
              fontFamily: "'Outfit', sans-serif",
              fontWeight: 600,
            }}>
              ✓ Saved
            </span>
          )}
        </div>

        {/* LAYOUT */}
        <div className="fb-layout">

          {/* LEFT - ADD FIELD */}
          <div className="fb-left">
            <h2 className="fb-panel-title">
              {editingId ? "Edit Field" : "Add New Field"}
            </h2>
            <p className="fb-panel-sub">
              {editingId ? "Update the field below" : "Add a new field to your form"}
            </p>

            {/* Label */}
            <div className="fb-field-group">
              <label className="fb-label">Field Label</label>
              <input
                className="fb-input"
                placeholder="Field label"
                value={label}
                onChange={e => setLabel(e.target.value)}
              />
            </div>

            {/* Type */}
            <div className="fb-field-group">
              <label className="fb-label">Field Type</label>
              <div className="fb-type-grid">
                {typeOptions.map(opt => (
                  <button
                    key={opt.value}
                    className={`fb-type-btn ${type === opt.value ? "active" : ""}`}
                    onClick={() => setType(opt.value)}
                  >
                    <span className="fb-type-icon">{opt.icon}</span>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Options (if needed) */}
            {needsOptions && (
              <div className="fb-field-group">
                <label className="fb-label">Options</label>
                <input
                  className="fb-input"
                  placeholder="Option 1, Option 2, Option 3..."
                  value={options}
                  onChange={e => setOptions(e.target.value)}
                />
                <p style={{fontSize:11,color:"#A8C4FF",marginTop:6}}>Separate options with commas</p>
              </div>
            )}

            {/* Required toggle */}
            <div className="fb-field-group">
              <div className="fb-toggle-row">
                <div>
                  <div className="fb-toggle-label">Required Field</div>
                  <div className="fb-toggle-sub">Participants must fill this</div>
                </div>
                <label className="fb-toggle">
                  <input
                    type="checkbox"
                    checked={required}
                    onChange={e => setRequired(e.target.checked)}
                  />
                  <span className="fb-toggle-slider" />
                </label>
              </div>
            </div>

            <button className="fb-add-btn" onClick={addOrUpdateField}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                {editingId
                  ? <><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></>
                  : <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>
                }
              </svg>
              <span>{editingId ? "Update Field" : "Add Field"}</span>
            </button>

            {editingId && (
              <button className="fb-cancel-btn" onClick={cancelEdit}>
                Cancel Edit
              </button>
            )}
          </div>

          {/* RIGHT - FIELD LIST */}
          <div className="fb-right">
            <button
              onClick={() => navigate(`/admin/event/${eventId}`)}
              className="fb-mobile-back"
            >
              ← Back to Workspace
            </button>
            <div className="fb-right-header">
              <h2 className="fb-right-title">Form Fields</h2>
              <span className="fb-field-count">{fields.length} field{fields.length !== 1 ? "s" : ""}</span>
            </div>

            {fields.length === 0 ? (
              <div className="fb-empty">
                <div className="fb-empty-icon">📋</div>
                <h3 className="fb-empty-title">No fields yet</h3>
                <p className="fb-empty-sub">Add your first field using the panel on the left</p>
              </div>
            ) : (
              fields.map((f, index) => (
                <div
                  key={f.id}
                  className={`fb-field-item ${editingId === f.id ? "editing" : ""}`}
                  style={{ animationDelay: `${index * 0.04}s` }}
                >
                  {/* Drag handle */}
                  <div className="fb-drag-handle">
                    <span /><span /><span />
                  </div>

                  {/* Type icon */}
                  <div className="fb-field-type-icon">
                    {getTypeIcon(f.type)}
                  </div>

                  {/* Info */}
                  <div className="fb-field-info">
                    <div className="fb-field-name">{f.label}</div>
                    <div className="fb-field-meta">
                      <span className="fb-field-type-tag">{getTypeLabel(f.type)}</span>
                      {f.required && <span className="fb-field-required-tag">Required</span>}
                      {isDefault(f.id) && <span className="fb-field-default-tag">Default</span>}
                    </div>
                    {f.options?.length > 0 && (
                      <div className="fb-options-preview">
                        {f.options.slice(0, 4).map(opt => (
                          <span key={opt} className="fb-option-chip">{opt}</span>
                        ))}
                        {f.options.length > 4 && (
                          <span className="fb-option-chip">+{f.options.length - 4} more</span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="fb-field-actions">
                    <button className="fb-action-btn move" onClick={() => moveUp(index)} disabled={index === 0} title="Move Up">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="18 15 12 9 6 15"/>
                      </svg>
                    </button>
                    <button className="fb-action-btn move" onClick={() => moveDown(index)} disabled={index === fields.length - 1} title="Move Down">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="6 9 12 15 18 9"/>
                      </svg>
                    </button>
                    <button className="fb-action-btn" onClick={() => editField(f)} title="Edit">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                      </svg>
                    </button>
                    <button
                      className="fb-action-btn danger"
                      onClick={() => deleteField(f.id)}
                      disabled={isDefault(f.id)}
                      title={isDefault(f.id) ? "Default fields cannot be deleted" : "Delete"}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                        <path d="M10 11v6"/><path d="M14 11v6"/>
                        <path d="M9 6V4h6v2"/>
                      </svg>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}