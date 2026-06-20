import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { Heart, MessageCircle, Trash2, Image, Send, X } from "lucide-react";
import "./Feed.css";

const CATEGORIES = ["all", "general", "placement", "event", "lost-found", "announcement"];

function Avatar({ user, size = 40 }) {
  return (
    <div className="avatar" style={{ width: size, height: size, fontSize: size * 0.4 }}>
      {user?.avatar ? <img src={user.avatar} alt={user.name} /> : user?.name?.[0]?.toUpperCase()}
    </div>
  );
}

function PostCard({ post, onDelete, onLike }) {
  const { user } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState(post.comments || []);
  const [liked, setLiked] = useState(post.likes?.includes(user?._id));
  const [likeCount, setLikeCount] = useState(post.likes?.length || 0);

  const handleLike = async () => {
    try {
      const { data } = await axios.put(`/api/posts/${post._id}/like`);
      setLiked(data.liked);
      setLikeCount(data.likes);
    } catch { toast.error("Failed to like"); }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    try {
      const { data } = await axios.post(`/api/posts/${post._id}/comment`, { text: comment });
      setComments(data);
      setComment("");
    } catch { toast.error("Failed to comment"); }
  };

  const timeAgo = (date) => {
    const diff = Date.now() - new Date(date);
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <div className="post-card card fade-in">
      <div className="post-header">
        <Avatar user={post.author} />
        <div className="post-meta">
          <span className="post-author">{post.author?.name}</span>
          <span className="post-info">{post.author?.branch} Y{post.author?.year} · {timeAgo(post.createdAt)}</span>
        </div>
        <span className={`tag category-${post.category}`}>{post.category}</span>
        {(post.author?._id === user?._id || user?.role === "admin") && (
          <button className="icon-btn danger" onClick={() => onDelete(post._id)}><Trash2 size={16} /></button>
        )}
      </div>

      <p className="post-text">{post.text}</p>
      {post.image && <img src={post.image} alt="post" className="post-image" />}

      <div className="post-actions">
        <button className={`action-btn${liked ? " liked" : ""}`} onClick={handleLike}>
          <Heart size={18} fill={liked ? "currentColor" : "none"} /> {likeCount}
        </button>
        <button className="action-btn" onClick={() => setShowComments(!showComments)}>
          <MessageCircle size={18} /> {comments.length}
        </button>
      </div>

      {showComments && (
        <div className="comments-section">
          {comments.map((c, i) => (
            <div key={i} className="comment">
              <Avatar user={c.user} size={28} />
              <div>
                <span className="comment-author">{c.user?.name}</span>
                <p className="comment-text">{c.text}</p>
              </div>
            </div>
          ))}
          <form className="comment-form" onSubmit={handleComment}>
            <Avatar user={user} size={28} />
            <input className="input-field" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Write a comment..." />
            <button type="submit" className="btn-primary" style={{ padding: "8px 14px" }}><Send size={14} /></button>
          </form>
        </div>
      )}
    </div>
  );
}

export default function Feed() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("all");
  const [text, setText] = useState("");
  const [postCategory, setPostCategory] = useState("general");
  const [image, setImage] = useState(null);
  const [posting, setPosting] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchPosts = useCallback(async (cat, pg = 1) => {
    try {
      const params = { page: pg, limit: 10 };
      if (cat !== "all") params.category = cat;
      const { data } = await axios.get("/api/posts", { params });
      if (pg === 1) setPosts(data.posts);
      else setPosts((prev) => [...prev, ...data.posts]);
      setHasMore(pg < data.pages);
    } catch { toast.error("Failed to load posts"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { setPage(1); fetchPosts(category, 1); }, [category, fetchPosts]);

  const handlePost = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setPosting(true);
    try {
      const fd = new FormData();
      fd.append("text", text);
      fd.append("category", postCategory);
      if (image) fd.append("image", image);
      const { data } = await axios.post("/api/posts", fd);
      setPosts((prev) => [data, ...prev]);
      setText(""); setImage(null);
      toast.success("Post shared!");
    } catch { toast.error("Failed to post"); }
    finally { setPosting(false); }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/posts/${id}`);
      setPosts((prev) => prev.filter((p) => p._id !== id));
      toast.success("Post deleted");
    } catch { toast.error("Failed to delete"); }
  };

  return (
    <div className="feed-page">
      <div className="feed-main">
        {/* Create Post */}
        <div className="create-post card">
          <div className="create-header">
            <div className="avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <form onSubmit={handlePost} style={{ flex: 1 }}>
              <textarea
                className="input-field create-input"
                placeholder="Share something with your campus..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={2}
              />
              {image && (
                <div className="image-preview">
                  <img src={URL.createObjectURL(image)} alt="preview" />
                  <button type="button" className="remove-img" onClick={() => setImage(null)}><X size={14} /></button>
                </div>
              )}
              <div className="create-actions">
                <select className="input-field" style={{ width: "auto" }} value={postCategory} onChange={(e) => setPostCategory(e.target.value)}>
                  {["general", "placement", "event", "lost-found", "announcement"].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <label className="btn-ghost" style={{ cursor: "pointer" }}>
                  <Image size={16} /> Photo
                  <input type="file" accept="image/*" hidden onChange={(e) => setImage(e.target.files[0])} />
                </label>
                <button type="submit" className="btn-primary" disabled={posting || !text.trim()}>
                  {posting ? <span className="spinner" /> : <><Send size={14} /> Post</>}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Category Filter */}
        <div className="category-filter">
          {CATEGORIES.map((c) => (
            <button key={c} className={`filter-btn${category === c ? " active" : ""}`} onClick={() => setCategory(c)}>
              {c}
            </button>
          ))}
        </div>

        {/* Posts */}
        {loading ? (
          <div className="loading-state"><span className="spinner" /><p>Loading feed...</p></div>
        ) : posts.length === 0 ? (
          <div className="empty-state card"><p>No posts yet. Be the first to share!</p></div>
        ) : (
          <>
            {posts.map((p) => <PostCard key={p._id} post={p} onDelete={handleDelete} />)}
            {hasMore && (
              <button className="btn-ghost load-more" onClick={() => { const np = page + 1; setPage(np); fetchPosts(category, np); }}>
                Load more
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
