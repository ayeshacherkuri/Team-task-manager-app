const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    // Store member userIds.
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User", index: true }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true }
);

projectSchema.index({ createdBy: 1, title: 1 });

module.exports = mongoose.model("Project", projectSchema);

