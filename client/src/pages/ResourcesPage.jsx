import { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { Heart, Download, Upload, X, FileText, Edit2, Loader, Trash2, MoreVertical } from "lucide-react";

const BRANCHES = ["CSE", "ECE", "EEE", "ME", "CE", "IT", "MBA", "MCA"];

export default function ResourcesPage() {
  const { user } = useAuth();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ semester: "", branch: "", subject: "" });
  const [showUpload, setShowUpload] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", subject: "", semester: "", branch: "", file: null });
  const [uploading, setUploading] = useState(false);
  const [showMenu, setShowMenu] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const fetchResources = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get("/api/resources", { params: filters });
      setResources(data);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchResources(); }, [filters]);

  const handleDownload = async (resource) => {
    const { data } = await axios.put(`/api/resources/${resource._id}/download`);
    window.open(data.fileUrl, "_blank");
    setResources(resources.map(r => r._id === resource._id ? { ...r, downloads: data.downloads } : r));
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setUploading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v) fd.append(k, v); });
      const { data } = await axios.post("/api/resources", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setResources([data, ...resources]);
      setShowUpload(false);
      setForm({ title: "", description: "", subject: "", semester: "", branch: "", file: null });
    } catch {} finally { setUploading(false); }
  };

  const handleDelete = async (id) => {
  if (!window.confirm("Delete this resource?")) return;

  try {
    await axios.delete(`/api/resources/${id}`);
    setResources(resources.filter(r => r._id !== id));
  } catch (err) {
    console.error(err);
  }
};

const openEditModal = (resource) => {
  setEditingId(resource._id);

  setForm({
    title: resource.title,
    description: resource.description || "",
    subject: resource.subject,
    semester: resource.semester,
    branch: resource.branch,
    file: null
  });

  setShowUpload(true);
};

const handleEdit = async (e) => {
  e.preventDefault();
  setUploading(true);

  try {
    const fd = new FormData();

    Object.entries(form).forEach(([k, v]) => {
      if (v) fd.append(k, v);
    });

    const { data } = await axios.put(
      `/api/resources/${editingId}`,
      fd,
      {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      }
    );

    setResources(
      resources.map((r) =>
        r._id === editingId ? data : r
      )
    );

    setEditingId(null);
    setShowUpload(false);
  } catch (err) {
    console.error(err);
  } finally {
    setUploading(false);
  }
};

  const f = (k) => (e) => setForm({ ...form, [k]: k === "file" ? e.target.files[0] : e.target.value });

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white">Study Resources</h1>
          <p className="text-slate-400 text-sm mt-0.5">Notes, assignments, and study materials</p>
        </div>
        <button onClick={() => setShowUpload(true)} className="btn-primary flex items-center gap-2">
          <Upload size={16} /> Upload
        </button>
      </div>

      {/* Filters */}
      <div className="card mb-5">
        <div className="grid grid-cols-3 gap-3">
          <select className="input text-sm" value={filters.semester} onChange={e => setFilters({ ...filters, semester: e.target.value })}>
            <option value="">All Semesters</option>
            {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
          </select>
          <select className="input text-sm" value={filters.branch} onChange={e => setFilters({ ...filters, branch: e.target.value })}>
            <option value="">All Branches</option>
            {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
          <input className="input text-sm" placeholder="Search subject..." value={filters.subject}
            onChange={e => setFilters({ ...filters, subject: e.target.value })} />
        </div>
      </div>

      {/* Upload Modal */}
      {showUpload && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="card w-full max-w-md space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-white">
             {editingId ? "Edit Resource" : "Upload Resource"}
                </h2>
              <button onClick={() => setShowUpload(false)}><X size={18} className="text-slate-400" /></button>
            </div>
            <form
                onSubmit={editingId ? handleEdit : handleUpload}
            className="space-y-3">


              <input className="input" placeholder="Title" value={form.title} onChange={f("title")} required />
              <textarea className="input resize-none h-20" placeholder="Description (optional)" value={form.description} onChange={f("description")} />
              <input className="input" placeholder="Subject (e.g. Data Structures)" value={form.subject} onChange={f("subject")} required />
              <div className="grid grid-cols-2 gap-3">
                <select className="input" value={form.semester} onChange={f("semester")} required>
                  <option value="">Semester</option>
                  {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <select className="input" value={form.branch} onChange={f("branch")} required>
                  <option value="">Branch</option>
                  {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">File (PDF, PPT, DOC)</label>
                <input type="file" accept=".pdf,.ppt,.pptx,.doc,.docx" onChange={f("file")} required className="text-sm text-slate-400" />
              </div>
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setShowUpload(false)} className="btn-ghost">Cancel</button>
                <button type="submit" disabled={uploading} className="btn-primary disabled:opacity-50">
                  {uploading ? "Uploading..." : "Upload"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Resources Grid */}
      {loading ? (
        <div className="flex justify-center py-12"><Loader size={24} className="text-brand-500 animate-spin" /></div>
      ) : resources.length === 0 ? (
        <div className="card text-center py-12 text-slate-500">No resources found. Upload the first one!</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {resources.map(r => (
            <div key={r._id} className="card hover:border-brand-500/50 transition-colors space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-500/20 flex items-center justify-center flex-shrink-0">
                  <FileText size={20} className="text-brand-400" />
                </div>
                <div className="flex-1 flex items-start justify-between">
  <div className="min-w-0">
    <h3 className="font-semibold text-white text-sm truncate">
      {r.title}
    </h3>

    <p className="text-xs text-slate-400 mt-0.5">
      {r.subject} · Sem {r.semester} · {r.branch}
    </p>
  </div>

  {r.user?._id === user?._id && (
    <div className="relative">
      <button
        onClick={() =>
          setShowMenu(
            showMenu === r._id ? null : r._id
          )
        }
        className="p-1.5 rounded-lg hover:bg-surface-hover"
      >
        <MoreVertical
          size={15}
          className="text-slate-500"
        />
      </button>

      {showMenu === r._id && (
        <div className="absolute right-0 mt-1 w-36 bg-surface border border-surface-border rounded-lg shadow-xl z-10 overflow-hidden">

          <button
            onClick={() => {
              openEditModal(r);
              setShowMenu(null);
            }}
            className="flex items-center gap-2 w-full px-3 py-2 text-xs text-slate-300 hover:bg-surface-hover text-left"
          >
            <Edit2 size={13} />
            Edit
          </button>

          <button
            onClick={() => {
              setShowMenu(null);
              handleDelete(r._id);
            }}
            className="flex items-center gap-2 w-full px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 text-left"
          >
            <Trash2 size={13} />
            Delete
          </button>

                    </div>
                    )}
                 </div>
                   )}
               </div>
              </div>
              {r.description && <p className="text-slate-400 text-xs">{r.description}</p>}
              <div className="flex items-center justify-between pt-2 border-t border-surface-border">
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span>{r.user?.name}</span>
                  <span className="flex items-center gap-1"><Download size={12} /> {r.downloads}</span>
                </div>
                <button onClick={() => handleDownload(r)} className="btn-primary flex items-center gap-1.5 py-1.5 text-xs">
                  <Download size={14} /> Download
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
