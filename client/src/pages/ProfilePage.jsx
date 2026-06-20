import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useOnlineUsers } from "../context/OnlineUsersContext";
import { Github, Linkedin, Edit2, X, Check, Loader } from "lucide-react";

export default function ProfilePage() {
  const { userId } = useParams();
  const { user: currentUser, login } = useAuth();
  const { onlineUsers } = useOnlineUsers();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ bio: "", github: "", linkedin: "", skills: "", avatar: null });
  const [saving, setSaving] = useState(false);

  const isOwn = currentUser._id === userId;

  useEffect(() => {
    setLoading(true);
    axios.get(`/api/users/${userId}`)
      .then(({ data }) => {
        setProfile(data);
        setForm({ bio: data.bio || "", github: data.github || "", linkedin: data.linkedin || "", skills: (data.skills || []).join(", "), avatar: null });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [userId]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("bio", form.bio);
      fd.append("github", form.github);
      fd.append("linkedin", form.linkedin);
      fd.append("skills", form.skills);
      if (form.avatar) fd.append("avatar", form.avatar);
      const { data } = await axios.put("/api/users/profile", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setProfile(data);
      login({ ...currentUser, avatar: data.avatar });
      setEditing(false);
    } catch {} finally { setSaving(false); }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader size={24} className="text-brand-500 animate-spin" /></div>;
  if (!profile) return <div className="text-center py-20 text-slate-500">User not found</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="card space-y-5">
        {/* Avatar + name */}
        <div className="flex items-start gap-5">
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl bg-brand-700 flex items-center justify-center text-white text-3xl font-bold overflow-hidden">
              {profile.avatar ? <img src={profile.avatar} alt="" className="w-full h-full object-cover" /> : profile.name[0]}
            </div>
            {onlineUsers.includes(profile._id) && (
              <span className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-surface rounded-full" />
            )}
            {editing && (
              <label className="absolute -bottom-1 -right-1 w-6 h-6 bg-brand-600 rounded-full flex items-center justify-center cursor-pointer">
                <Edit2 size={10} className="text-white" />
                <input type="file" accept="image/*" className="hidden" onChange={e => setForm({ ...form, avatar: e.target.files[0] })} />
              </label>
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-xl font-bold text-white">{profile.name}</h1>
                <p className="text-slate-400 text-sm">{profile.branch} · Year {profile.year} · {profile.role}</p>
                <p className="text-slate-500 text-xs mt-0.5">{profile.email}</p>
              </div>
              {isOwn && !editing && (
                <button onClick={() => setEditing(true)} className="btn-ghost flex items-center gap-1.5">
                  <Edit2 size={14} /> Edit
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Bio */}
        <div>
          <p className="text-xs font-medium text-slate-400 mb-2">About</p>
          {editing ? (
            <textarea className="input resize-none h-20 text-sm" placeholder="Tell everyone about yourself..."
              value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} />
          ) : (
            <p className="text-slate-300 text-sm">{profile.bio || "No bio yet."}</p>
          )}
        </div>

        {/* Skills */}
        <div>
          <p className="text-xs font-medium text-slate-400 mb-2">Skills</p>
          {editing ? (
            <input className="input text-sm" placeholder="React, Node.js, MongoDB (comma separated)"
              value={form.skills} onChange={e => setForm({ ...form, skills: e.target.value })} />
          ) : (
            <div className="flex flex-wrap gap-1.5">
  {profile?.skills?.length > 0 ? (
    profile.skills.map((s) => (
      <span key={s} className="badge bg-brand-500/20 text-brand-300">
        {s}
      </span>
    ))
  ) : (
    <p className="text-slate-500 text-sm">No skills added yet.</p>
  )}
</div>
          )}
        </div>

        {/* Links */}
        <div>
          <p className="text-xs font-medium text-slate-400 mb-2">Links</p>
          {editing ? (
            <div className="space-y-2">
              <input className="input text-sm" placeholder="GitHub URL" value={form.github} onChange={e => setForm({ ...form, github: e.target.value })} />
              <input className="input text-sm" placeholder="LinkedIn URL" value={form.linkedin} onChange={e => setForm({ ...form, linkedin: e.target.value })} />
            </div>
          ) : (
            <div className="flex gap-3">
              {profile.github && (
                <a href={profile.github} target="_blank" rel="noreferrer"
                  className="flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors">
                  <Github size={16} /> GitHub
                </a>
              )}
              {profile.linkedin && (
                <a href={profile.linkedin} target="_blank" rel="noreferrer"
                  className="flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors">
                  <Linkedin size={16} /> LinkedIn
                </a>
              )}
              {!profile.github && !profile.linkedin && <p className="text-slate-500 text-sm">No links added.</p>}
            </div>
          )}
        </div>

        {/* Save/Cancel */}
        {editing && (
          <div className="flex gap-3 justify-end pt-2 border-t border-surface-border">
            <button onClick={() => setEditing(false)} className="btn-ghost flex items-center gap-1.5">
              <X size={14} /> Cancel
            </button>
            <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-1.5 disabled:opacity-50">
              <Check size={14} /> {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
