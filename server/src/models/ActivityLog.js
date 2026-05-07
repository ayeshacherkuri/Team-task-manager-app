const mongoose = require("mongoose");

const activityLogSchema = new mongoose.Schema(
  {
    actorUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    action: { type: String, required: true, trim: true, index: true },
    entityType: { type: String, required: true, trim: true, index: true }, // "user" | "project" | "task"
    entityId: { type: mongoose.Schema.Types.ObjectId, default: null, index: true },
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", default: null, index: true },
    metadata: { type: Object, default: {} },
  },
  { timestamps: true }
);

activityLogSchema.index({ projectId: 1, createdAt: -1 });

module.exports = mongoose.model("ActivityLog", activityLogSchema);

