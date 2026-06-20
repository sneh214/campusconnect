import { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { BookOpen, Upload, Download, X, FileText, Search } from "lucide-react";
import "./Resources.css";

const BRANCHES = ["All", "CSE", "ECE", "EEE", "ME", "CE", "IT", "AIML", "Data Science"];

export default function Resources() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filters, setFilters] = useState({ semester: "", branch: "", subject: "" });
  const [form, setForm] = useState({ title: "", description: "", subject: "", semester: "1", branch: "CSE", tags: "" });
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const fetchResources = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.semester) params.semester = filters.semester;
      if (filters.branch && filters.branch !== "All") params.branch = filters.branch;
      if (filters.subject) params.subject = filters.subject;
      const { data } = await axios.get("/api/resources", { params });
      setResources(data.resources);
    } catch { toast.error("Failed to load resources"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchResources(); }, [filters]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return toast.error("Please select a file");
    setUploading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      fd.append("file", file);
      const { data } = await axios.post("/api/resources", fd);
      setResources((prev) => [data, ...prev]);
      setShowForm(false);
      setForm({ title: "", description: "", subject: "", semester: "1", branch: "CSE", tags: "" });
      setFile(null);
      toast.success("Resource uploaded!");
    } catch { toast.error("Upload failed"); }
    finally { setUploading(false); }
  };

  const handleDownload = async (resource) => {
    await axios.put(`/api/resources/${resource._id}/download`);
    window.open(resource.fileUrl, "_blank");
  };

  return (
    <div className="resources-page">
      <div className="page-header">
        <div>
          <h2><BookOpen size={22} /> Study Resources</h2>
          <p>Notes, papers, and study material shared by seniors</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(true)}>
          <Upload size={16} /> Upload
        </button>
      </div>

      {/* Filters */}
      <div className="resource-filters card">
        <div className="filter-row">
          <div className="filter-item">
            <Search size={16} />
            <input className="input-field" placeholder="Search subject..." value={filters.subject}
              onChange={(e) => setFilters({ ...filters, subject: e.target.value })} />
          </div>
          <select className="input-field" value={filters.semester} onChange={(e) => setFilters({ ...filters, semester: e.target.value })}>
            <option value="">All Semesters</option>
            {[1,2,3,4,5,6,7,8].map((s) => <option key={s} value={s}>Sem {s}</option>)}
          </select>
          <select className="input-field" value={filters.branch} onChange={(e) => setFilters({ ...filters, branch: e.target.value })}>
            {BRANCHES.map((b) => <option key={b}>{b}</option>)}
          </select>
        </div>
      </div>

      {/* Upload Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Upload Resource</h3>
              <button className="icon-btn" onClick={() => setShowForm(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleUpload}>
              <div className="form-group">
                <label className="form-label">Title</label>
                <input className="input-field" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. DBMS Notes Unit 1-3" />
              </div>
              <div className="modal-grid">
                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <input className="input-field" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="e.g. DBMS" />
                </div>
                <div className="form-group">
                  <label className="form-label">Semester</label>
                  <select className="input-field" value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })}>
                    {[1,2,3,4,5,6,7,8].map((s) => <option key={s} value={s}>Sem {s}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Branch</label>
                  <select className="input-field" value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })}>
                    {BRANCHES.slice(1).map((b) => <option key={b}>{b}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Tags (comma separated)</label>
                <input className="input-field" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="notes, unit1, important" />
              </div>
              <div className="form-group">
                <label className="form-label">File (PDF, DOC, PPT)</label>
                <div className="file-drop" onClick={() => document.getElementById("file-input").click()}>
                  {file ? <><FileText size={20} /> {file.name}</> : <><Upload size={20} /> Click to select file</>}
                  <input id="file-input" type="file" accept=".pdf,.doc,.docx,.ppt,.pptx" hidden onChange={(e) => setFile(e.target.files[0])} />
                </div>
              </div>
              <button type="submit" className="btn-primary" disabled={uploading} style={{ width: "100%", justifyContent: "center" }}>
                {uploading ? <span className="spinner" /> : <><Upload size={16} /> Upload Resource</>}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Resources Grid */}
      {loading ? (
        <div className="loading-state"><span className="spinner" /><p>Loading resources...</p></div>
      ) : resources.length === 0 ? (
        <div className="empty-state card"><BookOpen size={32} color="var(--text-muted)" /><p>No resources found. Upload the first one!</p></div>
      ) : (
        <div className="resources-grid">
          {resources.map((r) => (
            <div key={r._id} className="resource-card card fade-in">
              <div className="resource-icon"><FileText size={24} color="var(--accent-light)" /></div>
              <div className="resource-info">
                <h4>{r.title}</h4>
                <p>{r.subject} · Sem {r.semester} · {r.branch}</p>
                <p className="uploader">by {r.uploadedBy?.name}</p>
                {r.tags?.length > 0 && (
                  <div className="tag-list">{r.tags.map((t) => <span key={t} className="tag">{t}</span>)}</div>
                )}
              </div>
              <div className="resource-actions">
                <span className="download-count"><Download size={12} /> {r.downloads}</span>
                <button className="btn-primary" onClick={() => handleDownload(r)} style={{ padding: "8px 14px" }}>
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
