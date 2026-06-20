const express = require("express");
const Placement = require("../models/Placement");
const Notification = require("../models/Notification");
const { protect } = require("../middleware/authMiddleware");
const router = express.Router();

// GET /api/placements
router.get("/", protect, async (req, res) => {
  try {
    const { type, company, search } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (company) filter.company = new RegExp(company, "i");
    if (search) {
      filter.$or = [
        { company: new RegExp(search, "i") },
        { role: new RegExp(search, "i") },
        { description: new RegExp(search, "i") },
      ];
    }
    const placements = await Placement.find(filter)
      .populate("user", "name avatar branch year")
      .sort({ createdAt: -1 });
    res.json(placements);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/placements
router.post("/", protect, async (req, res) => {
  try {
    const { company, role, package: pkg, type, rounds, difficulty, description, tips, year } = req.body;
    if (!company || !role || !description)
      return res.status(400).json({ message: "Company, role and description required" });
    const placement = await Placement.create({
      user: req.user._id, company, role, package: pkg, type, rounds, difficulty, description, tips, year,
    });
    await placement.populate("user", "name avatar branch year");
    res.status(201).json(placement);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/placements/:id — edit (owner only)
router.put("/:id", protect, async (req, res) => {
  try {
    const placement = await Placement.findById(req.params.id);
    if (!placement) return res.status(404).json({ message: "Not found" });
    if (placement.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized to edit this post" });

    const fields = ["company", "role", "package", "type", "rounds", "difficulty", "description", "tips", "year"];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) placement[f] = req.body[f];
    });

    await placement.save();
    await placement.populate("user", "name avatar branch year");
    res.json(placement);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/placements/:id — owner only
router.delete("/:id", protect, async (req, res) => {
  try {
    const placement = await Placement.findById(req.params.id);
    if (!placement) return res.status(404).json({ message: "Not found" });
    if (placement.user.toString() !== req.user._id.toString() && req.user.role !== "admin")
      return res.status(403).json({ message: "Not authorized" });
    await placement.deleteOne();
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/placements/:id/like
router.put("/:id/like", protect, async (req, res) => {
  try {
    const p = await Placement.findById(req.params.id);
    if (!p) return res.status(404).json({ message: "Not found" });
    const liked = p.likes.includes(req.user._id);
    if (liked) {
      p.likes = p.likes.filter((id) => id.toString() !== req.user._id.toString());
    } else {
      p.likes.push(req.user._id);
      if (p.user.toString() !== req.user._id.toString()) {
        await Notification.create({
          recipient: p.user,
          sender: req.user._id,
          type: "like_placement",
          placement: p._id,
          text: `${req.user.name} liked your placement post`,
        });
      }
    }
    await p.save();
    res.json({ likes: p.likes.length, liked: !liked });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/placements/:id/comment
router.post("/:id/comment", protect, async (req, res) => {
  try {
    const { text } = req.body;
    const p = await Placement.findById(req.params.id);
    if (!p) return res.status(404).json({ message: "Not found" });
    p.comments.push({ user: req.user._id, text });
    await p.save();

    if (p.user.toString() !== req.user._id.toString()) {
      await Notification.create({
        recipient: p.user,
        sender: req.user._id,
        type: "comment_placement",
        placement: p._id,
        text: `${req.user.name} commented on your placement post`,
      });
    }

    res.json(p.comments[p.comments.length - 1]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;