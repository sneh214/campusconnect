const express = require("express");
const Resource = require("../models/Resource");
const { protect } = require("../middleware/authMiddleware");
const { uploadFile } = require("../middleware/upload");
const router = express.Router();

// GET /api/resources
router.get("/", protect, async (req, res) => {
  try {
    const { semester, branch, subject } = req.query;
    const filter = {};
    if (semester) filter.semester = semester;
    if (branch) filter.branch = branch;
    if (subject) filter.subject = new RegExp(subject, "i");
    const resources = await Resource.find(filter)
      .populate("user", "name avatar branch year")
      .sort({ createdAt: -1 });
    res.json(resources);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/resources
router.post("/", protect, uploadFile.single("file"), async (req, res) => {
  try {
    const { title, description, subject, semester, branch } = req.body;
    if (!title || !subject || !semester || !branch || !req.file)
      return res.status(400).json({ message: "All fields and file required" });
    const resource = await Resource.create({
      user: req.user._id,
      title,
      description,
      subject,
      semester: Number(semester),
      branch,
      fileUrl: req.file.path,
      fileType: req.file.mimetype,
    });
    await resource.populate("user", "name avatar branch year");
    res.status(201).json(resource);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/resources/:id/download
router.put("/:id/download", protect, async (req, res) => {
  try {
    const resource = await Resource.findByIdAndUpdate(
      req.params.id,
      { $inc: { downloads: 1 } },
      { new: true }
    );
    res.json({ downloads: resource.downloads, fileUrl: resource.fileUrl });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/resources/:id
router.delete("/:id", protect, async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ message: "Resource not found" });
    if (resource.user.toString() !== req.user._id.toString() && req.user.role !== "admin")
      return res.status(403).json({ message: "Not authorized" });
    await resource.deleteOne();
    res.json({ message: "Resource deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
