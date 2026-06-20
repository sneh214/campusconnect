import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { Edit2, Save, X, Camera } from "lucide-react";
import "./Profile.css";

const BRANCHES = ["CSE", "ECE", "EEE", "ME", "CE", "IT", "AIML", "Data Science"];

export default function Profile() {
  const { id } = useParams();
  const { user, login } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [avatar, setAvatar] = useState(null);
  const [saving, setSaving] = useState(false);

  const isOwn = !id || id === user?._id;

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = id
          ? await axios.get(`/api/users/${id}`)
          : await axios.get("/api/users/me");
        setProfile(data);
        setForm({ name: data.name, bio: data.bio || "", branch: data.branch || "CSE", year: data.year || 1 });
      } catch { toast.error("Failed to load profile"); }
      finally { setLoading(false); }
    };
    fetchProfile();
  }, [id, user?._id]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (avatar) fd.append("avatar", avatar);
      const { data } = await axios.put("/api/users/me", fd);
      setProfile(data);
      login({ ...user, ...data });
      setEditing(false);
      setAvatar(null);
      toast.success("Profile updated!");
    } catch { toast.error("Update failed"); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="profile-loading"><span className="spinner" /></div>;
  if (!profile) return <div className="profile-loading">User not found</div>;

  return (
    <div className="profile-page">
      <div className="profile-card card">
        <div className="profile-cover" />
        <div className="profile-body">
          <div className="profile-avatar-wrap">
            <div className="profile-avatar avatar" style={{ width: 90, height: 90, fontSize: 36 }}>
              {profile.avatar ? <img src={profile.avatar} alt={profile.name} /> : profile.name?.[0]?.toUpperCase()}
            </div>
            {editing && (
              <label className="change-avatar">
                <Camera size={14} />
                <input type="file" accept="image/*" hidden onChange={(e) => setAvatar(e.target.files[0])} />
              </label>
            )}
          </div>

          <div className="profile-actions">
            {isOwn && !editing && (
              <button className="btn-ghost" onClick={() => setEditing(true)}><Edit2 size={15} /> Edit Profile</button>
            )}
            {editing && (
              <>
                <button className="btn-primary" onClick={handleSave} disabled={saving}>
                  {saving ? <span className="spinner" /> : <><Save size={15} /> Save</>}
                </button>
                <button className="btn-ghost" onClick={() => setEditing(false)}><X size={15} /> Cancel</button>
              </>
            )}
          </div>

          {editing ? (
            <div className="profile-edit">
              <div className="form-group">
                <label className="form-label">Name</label>
                <input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="profile-grid">
                <div className="form-group">
                  <label className="form-label">Branch</label>
                  <select className="input-field" value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })}>
                    {BRANCHES.map((b) => <option key={b}>{b}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Year</label>
                  <select className="input-field" value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}>
                    {[1,2,3,4].map((y) => <option key={y} value={y}>Year {y}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Bio</label>
                <textarea className="input-field" rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Tell your campus about yourself..." />
              </div>
            </div>
          ) : (
            <div className="profile-info">
              <h2>{profile.name}</h2>
              <div className="profile-badges">
                {profile.branch && <span className="tag">{profile.branch}</span>}
                {profile.year && <span className="tag">Year {profile.year}</span>}
                {profile.role === "admin" && <span className="tag admin-tag">Admin</span>}
                <span className={`online-dot ${profile.isOnline ? "online" : ""}`}>
                  {profile.isOnline ? "🟢 Online" : "⚫ Offline"}
                </span>
              </div>
              {profile.bio && <p className="profile-bio">{profile.bio}</p>}
              <p className="profile-email">{profile.email}</p>
              <p className="profile-joined">Joined {new Date(profile.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
