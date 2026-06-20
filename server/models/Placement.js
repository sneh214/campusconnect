const mongoose = require("mongoose");

const placementSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    company: { type: String, required: true },
    role: { type: String, required: true },
    package: { type: String },
    type: { type: String, enum: ["experience", "drive", "tip"], default: "experience" },
    rounds: [{ type: String }],
    difficulty: { type: String, enum: ["easy", "medium", "hard"] },
    description: { type: String, required: true },
    tips: { type: String, default: "" },
    year: { type: Number },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    comments: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        text: { type: String },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Placement", placementSchema);
