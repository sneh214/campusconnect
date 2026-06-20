const express = require("express");
const User = require("../models/User");
const { protect } = require("../middleware/authMiddleware");
const { uploadImage } = require("../middleware/upload");
const router = express.Router();

// GET /api/users — list/search students
router.get("/", protect, async (req, res) => {
  try {
    const { branch, year, search } = req.query;
    const filter = {};
    if (branch) filter.branch = branch;
    if (year) filter.year = year;
    if (search) {
      filter.$or = [
        { name: new RegExp(search, "i") },
        { branch: new RegExp(search, "i") },
        { skills: new RegExp(search, "i") },
      ];
    }
    const users = await User.find(filter).select("-password").sort({ name: 1 }).limit(50);
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/users/:id
router.get("/:id", protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/users/profile
router.put("/profile", protect, uploadImage.single("avatar"), async (req, res) => {
  try {
    const { bio, github, linkedin, skills } = req.body;
    const updates = { bio, github, linkedin };
    if (skills) updates.skills = skills.split(",").map((s) => s.trim());
    if (req.file) updates.avatar = req.file.path;
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;