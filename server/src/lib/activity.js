const ActivityLog = require("../models/ActivityLog");

async function logActivity({ actorUserId, action, entityType, entityId = null, projectId = null, metadata = {} }) {
  try {
    await ActivityLog.create({
      actorUserId: actorUserId || null,
      action,
      entityType,
      entityId: entityId || null,
      projectId: projectId || null,
      metadata,
    });
  } catch (err) {
    // Never break the request for logging failures
    console.warn("activity log failed:", err?.message || err);
  }
}

module.exports = { logActivity };

