const express = require("express");
const { z } = require("zod");
const Project = require("../models/Project");
const { asyncHandler } = require("../lib/asyncHandler");

const router = express.Router();

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const userId = req.user._id;

    const query = req.user.role === "admin" ? {} : { members: userId };
    const projects = await Project.find(query).select("_id title description members createdBy").sort({ createdAt: -1 });

    return res.json({
      teams: projects.map((p) => ({
        id: String(p._id),
        name: p.title,
        ownerId: String(p.createdBy),
        memberIds: p.members.map((m) => String(m)),
      })),
    });
  })
);

const createTeamSchema = z.object({ name: z.string().min(2).max(120) });

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const input = createTeamSchema.parse(req.body);
    const userId = req.user._id;
    const project = await Project.create({ title: input.name, description: "", members: [userId], createdBy: userId });
    return res.status(201).json({ team: { id: String(project._id), name: project.title } });
  })
);

const inviteSchema = z.object({
  userId: z.string().min(1),
});

router.post(
  "/:teamId/invite",
  asyncHandler(async (req, res) => {
    const input = inviteSchema.parse(req.body);
    const { teamId } = req.params;
    const userId = req.user._id;

    const project = await Project.findById(teamId);
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (req.user.role !== "admin" && String(project.createdBy) !== String(userId)) return res.status(403).json({ message: "Only owner can invite" });

    if (!project.members.some((m) => String(m) === input.userId)) project.members.push(input.userId);
    await project.save();

    return res.json({ ok: true });
  })
);

module.exports = router;

