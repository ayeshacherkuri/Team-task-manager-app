const express = require("express");
const { z } = require("zod");
const Project = require("../models/Project");
const { asyncHandler } = require("../lib/asyncHandler");
const { logActivity } = require("../lib/activity");

const router = express.Router();

function requireProjectAccess(project, user) {
  if (user.role === "admin") return true;
  return project.members.some((m) => String(m) === String(user._id));
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const query = req.user.role === "admin" ? {} : { members: req.user._id };
    const projects = await Project.find(query).select("_id title description members createdBy").sort({ createdAt: -1 });
    return res.json({
      projects: projects.map((p) => ({
        id: String(p._id),
        title: p.title,
        description: p.description,
        members: p.members.map((m) => String(m)),
        createdBy: String(p.createdBy),
        createdAt: p.createdAt.toISOString(),
        updatedAt: p.updatedAt.toISOString(),
      })),
    });
  })
);

const createProjectSchema = z.object({
  title: z.string().min(2).max(200),
  description: z.string().max(5000).optional(),
  // array of userId strings
  members: z.array(z.string().min(1)).optional(),
});

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const input = createProjectSchema.parse(req.body);
    const createdBy = req.user._id;

    const memberIds = input.members?.length ? input.members : [createdBy];
    // Ensure creator is always a member
    if (!memberIds.some((m) => String(m) === String(createdBy))) memberIds.push(createdBy);

    const project = await Project.create({
      title: input.title,
      description: input.description || "",
      members: memberIds,
      createdBy,
    });

    await logActivity({
      actorUserId: req.user._id,
      action: "project.create",
      entityType: "project",
      entityId: project._id,
      projectId: project._id,
      metadata: { title: project.title },
    });

    return res.status(201).json({
      project: {
        id: String(project._id),
        title: project.title,
        description: project.description,
        members: project.members.map((m) => String(m)),
        createdBy: String(project.createdBy),
      },
    });
  })
);

router.get(
  "/:projectId",
  asyncHandler(async (req, res) => {
    const { projectId } = req.params;
    const project = await Project.findById(projectId).select("_id title description members createdBy createdAt updatedAt");
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (!requireProjectAccess(project, req.user)) return res.status(403).json({ message: "Forbidden" });

    return res.json({
      project: {
        id: String(project._id),
        title: project.title,
        description: project.description,
        members: project.members.map((m) => String(m)),
        createdBy: String(project.createdBy),
        createdAt: project.createdAt.toISOString(),
        updatedAt: project.updatedAt.toISOString(),
      },
    });
  })
);

const updateProjectSchema = z.object({
  title: z.string().min(2).max(200).optional(),
  description: z.string().max(5000).optional(),
  members: z.array(z.string().min(1)).optional(),
});

router.patch(
  "/:projectId",
  asyncHandler(async (req, res) => {
    const { projectId } = req.params;
    const input = updateProjectSchema.parse(req.body);

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (!requireProjectAccess(project, req.user)) return res.status(403).json({ message: "Forbidden" });

    const isOwner = String(project.createdBy) === String(req.user._id);
    const isAdmin = req.user.role === "admin";

    if (input.members !== undefined && !isAdmin) return res.status(403).json({ message: "Only admin can change members" });

    if (!isAdmin && !isOwner && (input.title !== undefined || input.description !== undefined)) {
      return res.status(403).json({ message: "Only admin or project creator can update metadata" });
    }

    if (input.title !== undefined) project.title = input.title;
    if (input.description !== undefined) project.description = input.description;
    if (input.members !== undefined) project.members = input.members;

    await project.save();

    await logActivity({
      actorUserId: req.user._id,
      action: "project.update",
      entityType: "project",
      entityId: project._id,
      projectId: project._id,
      metadata: { title: project.title },
    });

    return res.json({
      project: {
        id: String(project._id),
        title: project.title,
        description: project.description,
        members: project.members.map((m) => String(m)),
        createdBy: String(project.createdBy),
        updatedAt: project.updatedAt.toISOString(),
      },
    });
  })
);

router.delete(
  "/:projectId",
  asyncHandler(async (req, res) => {
    const { projectId } = req.params;

    const project = await Project.findById(projectId).select("_id createdBy members");
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (!requireProjectAccess(project, req.user)) return res.status(403).json({ message: "Forbidden" });

    const isOwner = String(project.createdBy) === String(req.user._id);
    if (!isOwner && req.user.role !== "admin") return res.status(403).json({ message: "Forbidden" });

    await Project.deleteOne({ _id: projectId });
    await require("../models/Task").deleteMany({ projectId });

    await logActivity({
      actorUserId: req.user._id,
      action: "project.delete",
      entityType: "project",
      entityId: project._id,
      projectId: project._id,
      metadata: {},
    });

    return res.json({ ok: true });
  })
);

module.exports = router;

