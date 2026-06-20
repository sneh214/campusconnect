import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { Heart, MessageCircle, Image, X, Send, Filter, Loader, Search, MoreVertical, Trash2, Edit2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const CATEGORIES = ["all", "general", "placement", "internship", "event", "lost-found", "announcement"];
const CAT_COLORS = {
  general: "bg-slate-700 text-slate-300",
  placement: "bg-green-500/20 text-green-400",
  internship: "bg-blue-500/20 text-blue-400",
  event: "bg-purple-500/20 text-purple-400",
  "lost-found": "bg-orange-500/20 text-orange-400",
  announcement: "bg-red-500/20 text-red-400",
};
  function PostCard({ post, onLike, currentUserId, onDelete, onEdit }) {
  const [showComments, setShowComments] = useState(false);
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState(post.comments || []);
  const [showMenu, setShowMenu] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(post.text);
  const liked = post.likes?.includes(currentUserId);
  const isOwner = post.user?._id === currentUserId;

  const submitComment = async () => {
    if (!comment.trim()) return;
    try {
      const { data } = await axios.post(`/api/posts/${post._id}/comment`, { text: comment });
      setComments([...comments, data]);
      setComment("");
    } catch {}
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this post?")) return;
    try {
      await axios.delete(`/api/posts/${post._id}`);
      onDelete(post._id);
    } catch {}
  };

  const handleEditSave = async () => {
    try {
      const { data } = await axios.put(`/api/posts/${post._id}`, { text: editText });
      onEdit(data);
      setEditing(false);
    } catch {}
  };

  return (

    <div className="card space-y-3">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-full bg-brand-700 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
          {post.user?.avatar ? <img src={post.user.avatar} className="w-full h-full rounded-full object-cover" /> : post.user?.name?.[0]}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-white text-sm">{post.user?.name}</span>
            <span className="text-slate-500 text-xs">{post.user?.branch} · Year {post.user?.year}</span>
            <span className={`badge ${CAT_COLORS[post.category] || CAT_COLORS.general}`}>{post.category}</span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</p>
        </div>
        {isOwner && (
          <div className="relative">
            <button onClick={() => setShowMenu(!showMenu)} className="p-1.5 rounded-lg hover:bg-surface-hover">
              <MoreVertical size={16} className="text-slate-500" />
            </button>
            {showMenu && (
              <div className="absolute right-0 mt-1 w-36 bg-surface border border-surface-border rounded-lg shadow-xl z-10 overflow-hidden">
                <button
                  onClick={() => { setEditing(true); setShowMenu(false); }}
                  className="flex items-center gap-2 w-full px-3 py-2 text-xs text-slate-300 hover:bg-surface-hover text-left"
                >
                  <Edit2 size={13} /> Edit
                </button>
                <button
                  onClick={() => { setShowMenu(false); handleDelete(); }}
                  className="flex items-center gap-2 w-full px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 text-left"
                >
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      {editing ? (
        <div className="space-y-2">
          <textarea className="input resize-none h-20" value={editText} onChange={(e) => setEditText(e.target.value)} />
          <div className="flex gap-2 justify-end">
            <button onClick={() => { setEditing(false); setEditText(post.text); }} className="btn-ghost text-xs">Cancel</button>
            <button onClick={handleEditSave} className="btn-primary text-xs">Save</button>
          </div>
        </div>
      ) : (
        
    <p className="text-slate-200 text-sm leading-relaxed break-words break-all">{post.text}</p>
       )}
    
      
      {post.image && <img src={post.image} alt="" className="rounded-lg max-h-72 w-full object-cover" />}
      {post.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {post.tags.map(t => <span key={t} className="text-brand-400 text-xs">#{t}</span>)}
        </div>
      )}
      <div className="flex items-center gap-4 pt-1 border-t border-surface-border">
        <button onClick={() => onLike(post._id)}
          className={`flex items-center gap-1.5 text-sm transition-colors ${liked ? "text-red-400" : "text-slate-400 hover:text-red-400"}`}>
          <Heart size={16} fill={liked ? "currentColor" : "none"} /> {post.likes?.length || 0}
        </button>
        <button onClick={() => setShowComments(!showComments)}
          className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-brand-400 transition-colors">
          <MessageCircle size={16} /> {comments.length}
        </button>
      </div>
      {showComments && (
        <div className="space-y-2 pt-2">
          {comments.map((c, i) => (
            <div key={i} className="flex gap-2 text-sm">
              <div className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center text-xs text-white flex-shrink-0">
                {c.user?.name?.[0]}
              </div>
              <div className="bg-surface rounded-lg px-3 py-1.5 flex-1">
                <span className="font-medium text-white text-xs">{c.user?.name} </span>
                <span className="text-slate-300 text-xs">{c.text}</span>
              </div>
            </div>
          ))}
          <div className="flex gap-2">
            <input className="input flex-1 text-xs py-1.5" placeholder="Write a comment..."
              value={comment} onChange={e => setComment(e.target.value)}
              onKeyDown={e => e.key === "Enter" && submitComment()} />
            <button onClick={submitComment} className="btn-primary px-3 py-1.5"><Send size={14} /></button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function FeedPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ text: "", category: "general", tags: "", image: null });
  const [creating, setCreating] = useState(false);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (category !== "all") params.category = category;
      if (searchTerm.trim()) params.search = searchTerm.trim();
      const { data } = await axios.get("/api/posts", { params });
      setPosts(data.posts);
    } catch {} finally { setLoading(false); }
  }, [category, searchTerm]);

  useEffect(() => {
    const timer = setTimeout(() => fetchPosts(), 400);
    return () => clearTimeout(timer);
  }, [fetchPosts]);

  const handleLike = async (postId) => {
    try {
      const { data } = await axios.put(`/api/posts/${postId}/like`);
      setPosts(posts.map(p => p._id === postId
        ? { ...p, likes: data.liked ? [...(p.likes || []), user._id] : (p.likes || []).filter(id => id !== user._id) }
        : p
      ));
    } catch {}
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const fd = new FormData();
      fd.append("text", form.text);
      fd.append("category", form.category);
      fd.append("tags", form.tags);
      if (form.image) fd.append("image", form.image);
      const { data } = await axios.post("/api/posts", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setPosts([data, ...posts]);
      setShowCreate(false);
      setForm({ text: "", category: "general", tags: "", image: null });
    } catch {} finally { setCreating(false); }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
      {/* Create post */}
      <div className="card">
        {!showCreate ? (
          <button onClick={() => setShowCreate(true)}
            className="flex items-center gap-3 w-full text-left">
            <div className="w-8 h-8 rounded-full bg-brand-700 flex items-center justify-center text-white text-xs font-bold">
              {user.name[0]}
            </div>
            <span className="text-slate-500 text-sm flex-1">What's on your mind, {user.name.split(" ")[0]}?</span>
            <Image size={18} className="text-slate-500" />
          </button>
        ) : (
          <form onSubmit={handleCreate} className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-medium text-white text-sm">Create Post</span>
              <button type="button" onClick={() => setShowCreate(false)}><X size={16} className="text-slate-400" /></button>
            </div>
            <textarea className="input resize-none h-24" placeholder="What's happening on campus?"
              value={form.text} onChange={e => setForm({ ...form, text: e.target.value })} required />
            <div className="grid grid-cols-2 gap-3">
              <select className="input text-xs" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.filter(c => c !== "all").map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <input className="input text-xs" placeholder="Tags (comma separated)" value={form.tags}
                onChange={e => setForm({ ...form, tags: e.target.value })} />
            </div>
            <input type="file" accept="image/*" className="text-xs text-slate-400"
              onChange={e => setForm({ ...form, image: e.target.files[0] })} />
            <div className="flex justify-end">
              <button type="submit" disabled={creating} className="btn-primary disabled:opacity-50">
                {creating ? "Posting..." : "Post"}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Search bar */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          className="input pl-9"
          placeholder="Search posts..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Category filter */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {CATEGORIES.map(c => (
          <button key={c} onClick={() => setCategory(c)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors
              ${category === c ? "bg-brand-600 text-white" : "bg-surface-card text-slate-400 hover:text-white border border-surface-border"}`}>
            {c}
          </button>
        ))}
      </div>

      {/* Posts */}
      {loading ? (
        <div className="flex justify-center py-12"><Loader size={24} className="text-brand-500 animate-spin" /></div>
      ) : posts.length === 0 ? (
        <div className="card text-center py-12 text-slate-500">No posts yet. Be the first to share!</div>
      ) : (
        posts.map(p => (
          <PostCard
            key={p._id}
            post={p}
            onLike={handleLike}
            currentUserId={user._id}
            onDelete={(id) => setPosts(posts.filter(post => post._id !== id))}
            onEdit={(updated) => setPosts(posts.map(post => post._id === updated._id ? updated : post))}
          />
        ))
      )}
    </div>
  );
}
