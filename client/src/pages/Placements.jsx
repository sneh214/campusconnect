import { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { Briefcase, Plus, Heart, ChevronDown, ChevronUp, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./Placements.css";

export default function Placements() {
  const { user } = useAuth();
  const [placements, setPlacements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const [form, setForm] = useState({ company: "", role: "", package: "", experience: "", tips: "", driveDate: "", type: "experience" });
  const [rounds, setRounds] = useState([{ name: "", description: "" }]);
  const [posting, setPosting] = useState(false);

  const fetch = async () => {
    setLoading(true);
    try {
      const params = type !== "all" ? { type } : {};
      const { data } = await axios.get("/api/placements", { params });
      setPlacements(data.placements);
    } catch { toast.error("Failed to load"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [type]);

  const handleLike = async (id) => {
    try {
      const { data } = await axios.put(`/api/placements/${id}/like`);
      setPlacements((prev) => prev.map((p) => p._id === id ? { ...p, likes: Array(data.likes).fill(null), _liked: data.liked } : p));
    } catch { toast.error("Failed"); }
  };

  const handlePost = async (e) => {
    e.preventDefault();
    setPosting(true);
    try {
      const { data } = await axios.post("/api/placements", { ...form, rounds });
      setPlacements((prev) => [data, ...prev]);
      setShowForm(false);
      toast.success("Posted!");
    } catch { toast.error("Failed to post"); }
    finally { setPosting(false); }
  };

  const addRound = () => setRounds([...rounds, { name: "", description: "" }]);
  const updateRound = (i, field, val) => setRounds(rounds.map((r, idx) => idx === i ? { ...r, [field]: val } : r));

  return (
    <div className="placements-page">
      <div className="page-header">
        <div>
          <h2><Briefcase size={22} /> Placements</h2>
          <p>Interview experiences and upcoming drives</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(true)}><Plus size={16} /> Share Experience</button>
      </div>

      <div className="type-tabs">
        {["all", "experience", "drive"].map((t) => (
          <button key={t} className={`tab-btn${type === t ? " active" : ""}`} onClick={() => setType(t)}>
            {t === "all" ? "All" : t === "experience" ? "Interview Experiences" : "Upcoming Drives"}
          </button>
        ))}
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Share Placement Post</h3>
              <button className="icon-btn" onClick={() => setShowForm(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handlePost}>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select className="input-field" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="experience">Interview Experience</option>
                  <option value="drive">Upcoming Drive</option>
                </select>
              </div>
              <div className="modal-grid-2">
                <div className="form-group">
                  <label className="form-label">Company *</label>
                  <input className="input-field" required value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="TCS, Infosys..." />
                </div>
                <div className="form-group">
                  <label className="form-label">Role *</label>
                  <input className="input-field" required value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="Software Engineer" />
                </div>
              </div>
              <div className="modal-grid-2">
                <div className="form-group">
                  <label className="form-label">Package (LPA)</label>
                  <input className="input-field" value={form.package} onChange={(e) => setForm({ ...form, package: e.target.value })} placeholder="7 LPA" />
                </div>
                {form.type === "drive" && (
                  <div className="form-group">
                    <label className="form-label">Drive Date</label>
                    <input type="date" className="input-field" value={form.driveDate} onChange={(e) => setForm({ ...form, driveDate: e.target.value })} />
                  </div>
                )}
              </div>
              <div className="form-group">
                <label className="form-label">Experience / Description *</label>
                <textarea className="input-field" required rows={4} value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} placeholder="Describe the overall process..." />
              </div>
              <div className="form-group">
                <label className="form-label">Interview Rounds</label>
                {rounds.map((r, i) => (
                  <div key={i} className="round-input">
                    <input className="input-field" value={r.name} onChange={(e) => updateRound(i, "name", e.target.value)} placeholder={`Round ${i+1} name`} />
                    <input className="input-field" value={r.description} onChange={(e) => updateRound(i, "description", e.target.value)} placeholder="What happened in this round..." />
                  </div>
                ))}
                <button type="button" className="btn-ghost" onClick={addRound} style={{ marginTop: 8 }}><Plus size={14} /> Add Round</button>
              </div>
              <div className="form-group">
                <label className="form-label">Tips for juniors</label>
                <textarea className="input-field" rows={3} value={form.tips} onChange={(e) => setForm({ ...form, tips: e.target.value })} placeholder="What would you suggest..." />
              </div>
              <button type="submit" className="btn-primary" disabled={posting} style={{ width: "100%", justifyContent: "center" }}>
                {posting ? <span className="spinner" /> : "Post"}
              </button>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="loading-state"><span className="spinner" /></div>
      ) : placements.length === 0 ? (
        <div className="empty-state card"><Briefcase size={32} /><p>No posts yet!</p></div>
      ) : (
        <div className="placement-list">
          {placements.map((p) => (
            <div key={p._id} className="placement-card card fade-in">
              <div className="p-header">
                <div>
                  <h3>{p.company}</h3>
                  <p>{p.role} {p.package && <span className="pkg-badge">{p.package}</span>}</p>
                  {p.type === "drive" && p.driveDate && <p className="drive-date">📅 Drive: {new Date(p.driveDate).toLocaleDateString()}</p>}
                </div>
                <div className="p-right">
                  <span className={`tag type-${p.type}`}>{p.type === "drive" ? "Upcoming Drive" : "Experience"}</span>
                  <div className="p-meta">by {p.postedBy?.name} · {p.postedBy?.branch}</div>
                </div>
              </div>

              <p className="p-experience">{p.experience.slice(0, 200)}{p.experience.length > 200 && expanded !== p._id ? "..." : ""}</p>

              {expanded === p._id && (
                <div className="p-expanded">
                  {p.rounds?.length > 0 && (
                    <div className="rounds">
                      <h4>Interview Rounds</h4>
                      {p.rounds.map((r, i) => (
                        <div key={i} className="round">
                          <strong>{r.name || `Round ${i+1}`}</strong>
                          <p>{r.description}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  {p.tips && <div className="tips"><h4>💡 Tips</h4><p>{p.tips}</p></div>}
                </div>
              )}

              <div className="p-actions">
                <button className={`action-btn${p._liked ? " liked" : ""}`} onClick={() => handleLike(p._id)}>
                  <Heart size={16} fill={p._liked ? "currentColor" : "none"} /> {p.likes?.length}
                </button>
                <button className="action-btn" onClick={() => setExpanded(expanded === p._id ? null : p._id)}>
                  {expanded === p._id ? <><ChevronUp size={16} /> Less</> : <><ChevronDown size={16} /> Read more</>}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
