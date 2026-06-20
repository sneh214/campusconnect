const express = require("express");
const Post = require("../models/Post");
const Notification = require("../models/Notification");
const { protect } = require("../middleware/authMiddleware");
const { uploadImage } = require("../middleware/upload");
const router = express.Router();

// GET /api/posts
router.get("/", protect, async (req, res) => {
  try {
    const { category, search, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (search) filter.text = new RegExp(search, "i");
    const posts = await Post.find(filter)
      .populate("user", "name avatar branch year")
      .populate("comments.user", "name avatar")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Post.countDocuments(filter);
    res.json({ posts, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/posts
router.post("/", protect, uploadImage.single("image"), async (req, res) => {
  try {
    const { text, category, tags } = req.body;
    if (!text) return res.status(400).json({ message: "Text is required" });
    const post = await Post.create({
      user: req.user._id,
      text,
      category: category || "general",
      image: req.file ? req.file.path : "",
      tags: tags ? tags.split(",").map((t) => t.trim()) : [],
    });
    await post.populate("user", "name avatar branch year");
    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/posts/:id — edit a post (owner only)
router.put("/:id", protect, async (req, res) => {
  try {
    const { text, category, tags } = req.body;
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    if (post.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized to edit this post" });

    if (text !== undefined) post.text = text;
    if (category !== undefined) post.category = category;
    if (tags !== undefined) post.tags = tags.split(",").map((t) => t.trim()).filter(Boolean);

    await post.save();
    await post.populate("user", "name avatar branch year");
    await post.populate("comments.user", "name avatar");
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/posts/:id/like
router.put("/:id/like", protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    const liked = post.likes.includes(req.user._id);
    if (liked) {
      post.likes = post.likes.filter((id) => id.toString() !== req.user._id.toString());
    } else {
      post.likes.push(req.user._id);
      if (post.user.toString() !== req.user._id.toString()) {
        const notif = await Notification.create({
          recipient: post.user,
          sender: req.user._id,
          type: "like_post",
          post: post._id,
          text: `${req.user.name} liked your post`,
        });
        await notif.populate("sender", "name avatar");
        req.app.get("io")?.to(`user_${post.user}`).emit("new_notification", notif);
      }
    }
    await post.save();
    res.json({ likes: post.likes.length, liked: !liked });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/posts/:id/comment
router.post("/:id/comment", protect, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: "Comment text required" });
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    post.comments.push({ user: req.user._id, text });
    await post.save();
    await post.populate("comments.user", "name avatar");

    if (post.user.toString() !== req.user._id.toString()) {
      const notif = await Notification.create({
        recipient: post.user,
        sender: req.user._id,
        type: "comment_post",
        post: post._id,
        text: `${req.user.name} commented on your post`,
      });
      await notif.populate("sender", "name avatar");
      req.app.get("io")?.to(`user_${post.user}`).emit("new_notification", notif);
    }

    res.json(post.comments[post.comments.length - 1]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/posts/:id
router.delete("/:id", protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    if (post.user.toString() !== req.user._id.toString() && req.user.role !== "admin")
      return res.status(403).json({ message: "Not authorized" });
    await post.deleteOne();
    res.json({ message: "Post deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;