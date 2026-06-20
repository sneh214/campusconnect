const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    subject: { type: String, required: true },
    semester: { type: Number, required: true, min: 1, max: 8 },
    branch: { type: String, required: true },
    fileUrl: { type: String, required: true },
    fileType: { type: String, default: "pdf" },
    downloads: { type: Number, default: 0 },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Resource", resourceSchema);
