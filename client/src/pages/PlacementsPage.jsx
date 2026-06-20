import { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { Briefcase, Plus, X, Heart, MessageCircle, ChevronDown, ChevronUp, Loader, Search, MoreVertical, Trash2, Edit2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const DIFF_COLOR = { easy: "text-green-400", medium: "text-yellow-400", hard: "text-red-400" };
const TYPE_COLOR = { experience: "bg-blue-500/20 text-blue-400", drive: "bg-purple-500/20 text-purple-400", tip: "bg-amber-500/20 text-amber-400" };

function PlacementCard({ p, onLike, currentUserId, onDelete, onEdit }) {
  const [expanded, setExpanded] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(p.description);
  const liked = p.likes?.includes(currentUserId);
  const isOwner = p.user?._id === currentUserId;

  const handleDelete = async () => {
    if (!window.confirm("Delete this post?")) return;
    try {
      await axios.delete(`/api/placements/${p._id}`);
      onDelete(p._id);
    } catch {}
  };

  const handleEditSave = async () => {
    try {
      const { data } = await axios.put(`/api/placements/${p._id}`, { description: editText });
      onEdit(data);
      setEditing(false);
    } catch {}
  };

  return (
    <div className="card space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-white">{p.company}</h3>
            <span className={`badge ${TYPE_COLOR[p.type]}`}>{p.type}</span>
            {p.difficulty && <span className={`text-xs font-medium ${DIFF_COLOR[p.difficulty]}`}>{p.difficulty}</span>}
          </div>
          <p className="text-sm text-slate-400 mt-0.5">{p.role} {p.package && <span className="text-green-400 font-medium">· {p.package}</span>}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 flex-shrink-0">{p.user?.name} · {p.user?.branch}</span>
          {isOwner && (
            <div className="relative">
              <button onClick={() => setShowMenu(!showMenu)} className="p-1.5 rounded-lg hover:bg-surface-hover">
                <MoreVertical size={15} className="text-slate-500" />
              </button>
              {showMenu && (
                <div className="absolute right-0 mt-1 w-36 bg-surface border border-surface-border rounded-lg shadow-xl z-10 overflow-hidden">
                  <button onClick={() => { setEditing(true); setShowMenu(false); }}
                    className="flex items-center gap-2 w-full px-3 py-2 text-xs text-slate-300 hover:bg-surface-hover text-left">
                    <Edit2 size={13} /> Edit
                  </button>
                  <button onClick={() => { setShowMenu(false); handleDelete(); }}
                    className="flex items-center gap-2 w-full px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 text-left">
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {editing ? (
        <div className="space-y-2">
          <textarea className="input resize-none h-24 text-sm" value={editText} onChange={e => setEditText(e.target.value)} />
          <div className="flex gap-2 justify-end">
            <button onClick={() => { setEditing(false); setEditText(p.description); }} className="btn-ghost text-xs">Cancel</button>
            <button onClick={handleEditSave} className="btn-primary text-xs">Save</button>
          </div>
        </div>
      ) : (
        <p className="text-slate-300 text-sm leading-relaxed">
          {expanded ? p.description : p.description.slice(0, 180) + (p.description.length > 180 ? "..." : "")}
        </p>
      )}

      {p.description.length > 180 && !editing && (
        <button onClick={() => setExpanded(!expanded)} className="text-brand-400 text-xs flex items-center gap-1">
          {expanded ? <><ChevronUp size={12} /> Show less</> : <><ChevronDown size={12} /> Read more</>}
        </button>
      )}

      {p.rounds?.length > 0 && expanded && (
        <div>
          <p className="text-xs font-medium text-slate-400 mb-1">Interview Rounds:</p>
          <div className="flex flex-wrap gap-1">
            {p.rounds.map((r, i) => <span key={i} className="badge bg-surface text-slate-300 border border-surface-border">{i + 1}. {r}</span>)}
          </div>
        </div>
      )}

      {p.tips && expanded && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
          <p className="text-xs font-medium text-amber-400 mb-1">💡 Tips</p>
          <p className="text-xs text-slate-300">{p.tips}</p>
        </div>
      )}

      <div className="flex items-center gap-4 pt-2 border-t border-surface-border">
        <button onClick={() => onLike(p._id)}
          className={`flex items-center gap-1.5 text-sm transition-colors ${liked ? "text-red-400" : "text-slate-400 hover:text-red-400"}`}>
          <Heart size={15} fill={liked ? "currentColor" : "none"} /> {p.likes?.length || 0}
        </button>
        <span className="flex items-center gap-1.5 text-sm text-slate-500">
          <MessageCircle size={15} /> {p.comments?.length || 0}
        </span>
        <span className="ml-auto text-xs text-slate-500">{formatDistanceToNow(new Date(p.createdAt), { addSuffix: true })}</span>
      </div>
    </div>
  );
}

export default function PlacementsPage() {
  const { user } = useAuth();
  const [placements, setPlacements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ company: "", role: "", package: "", type: "experience", rounds: "", difficulty: "medium", description: "", tips: "", year: "" });
  const [submitting, setSubmitting] = useState(false);

  const fetchPlacements = async () => {
    setLoading(true);
    try {
      const params = {};
      if (typeFilter) params.type = typeFilter;
      if (searchTerm.trim()) params.search = searchTerm.trim();
      const { data } = await axios.get("/api/placements", { params });
      setPlacements(data);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => {
    const timer = setTimeout(() => fetchPlacements(), 400);
    return () => clearTimeout(timer);
  }, [typeFilter, searchTerm]);

  const handleLike = async (id) => {
    try {
      const { data } = await axios.put(`/api/placements/${id}/like`);
      setPlacements(placements.map(p => p._id === id
        ? { ...p, likes: data.liked ? [...(p.likes || []), user._id] : (p.likes || []).filter(x => x !== user._id) }
        : p
      ));
    } catch {}
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSubmitting(true);
    try {
      const payload = { ...form, rounds: form.rounds.split(",").map(r => r.trim()).filter(Boolean) };
      const { data } = await axios.post("/api/placements", payload);
      setPlacements([data, ...placements]);
      setShowAdd(false);
      setForm({ company: "", role: "", package: "", type: "experience", rounds: "", difficulty: "medium", description: "", tips: "", year: "" });
    } catch {} finally { setSubmitting(false); }
  };

  const f = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white">Placements</h1>
          <p className="text-slate-400 text-sm mt-0.5">Interview experiences, company drives & tips</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Share
        </button>
      </div>

      <div className="relative mb-4">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input className="input pl-9" placeholder="Search company, role, or keyword..."
          value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
      </div>

      <div className="flex gap-2 mb-5">
        {["", "experience", "drive", "tip"].map(t => (
          <button key={t} onClick={() => setTypeFilter(t)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors
              ${typeFilter === t ? "bg-brand-600 text-white" : "bg-surface-card border border-surface-border text-slate-400 hover:text-white"}`}>
            {t || "All"}
          </button>
        ))}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
          <div className="card w-full max-w-lg space-y-4 my-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-white">Share Placement Experience</h2>
              <button onClick={() => setShowAdd(false)}><X size={18} className="text-slate-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input className="input" placeholder="Company *" value={form.company} onChange={f("company")} required />
                <input className="input" placeholder="Role *" value={form.role} onChange={f("role")} required />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <input className="input" placeholder="Package (e.g. 6 LPA)" value={form.package} onChange={f("package")} />
                <select className="input" value={form.type} onChange={f("type")}>
                  <option value="experience">Experience</option>
                  <option value="drive">Drive Info</option>
                  <option value="tip">Tip</option>
                </select>
                <select className="input" value={form.difficulty} onChange={f("difficulty")}>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <input className="input" placeholder="Interview rounds (comma separated)" value={form.rounds} onChange={f("rounds")} />
              <textarea className="input resize-none h-28" placeholder="Describe the interview process *" value={form.description} onChange={f("description")} required />
              <textarea className="input resize-none h-20" placeholder="Tips for future candidates (optional)" value={form.tips} onChange={f("tips")} />
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setShowAdd(false)} className="btn-ghost">Cancel</button>
                <button type="submit" disabled={submitting} className="btn-primary disabled:opacity-50">
                  {submitting ? "Sharing..." : "Share"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12"><Loader size={24} className="text-brand-500 animate-spin" /></div>
      ) : placements.length === 0 ? (
        <div className="card text-center py-12 text-slate-500">No placement posts yet. Share your experience!</div>
      ) : (
        <div className="space-y-4">
          {placements.map(p => (
            <PlacementCard
              key={p._id}
              p={p}
              onLike={handleLike}
              currentUserId={user._id}
              onDelete={(id) => setPlacements(placements.filter(x => x._id !== id))}
              onEdit={(updated) => setPlacements(placements.map(x => x._id === updated._id ? updated : x))}
            />
          ))}
        </div>
      )}
    </div>
  );
}