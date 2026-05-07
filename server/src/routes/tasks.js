const express = require("express");
const { z } = require("zod");
const Task = require("../models/Task");
const Project = require("../models/Project");
const { asyncHandler } = require("../lib/asyncHandler");
const { logActivity } = require("../lib/activity");

const router = express.Router();

async function ensureProjectMember(projectId, user) {
  const project = await Project.findById(projectId).select("_id members createdBy");
  if (!project) return { ok: false, status: 404, message: "Project not found" };

  if (user.role === "admin") return { ok: true, project };

  const isMember = project.members.some((m) => String(m) === String(user._id));
  if (!isMember) return { ok: false, status: 403, message: "Not a project member" };
  return { ok: true, project };
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const projectId = req.query.projectId || req.query.teamId;
    if (!projectId) return res.status(400).json({ message: "projectId is required" });

    const membership = await ensureProjectMember(projectId, req.user);
    if (!membership.ok) return res.status(membership.status).json({ message: membership.message });

    const tasks = await Task.find({ projectId }).sort({ createdAt: -1 });
    return res.json({
      tasks: tasks.map((t) => ({
        id: String(t._id),
        projectId: String(t.projectId),
        // Backward-compatible alias for the existing UI
        teamId: String(t.projectId),
        title: t.title,
        description: t.description,
        status: t.status,
        priority: t.priority,
        dueDate: t.dueDate ? t.dueDate.toISOString() : null,
        assignedToUserId: t.assignedTo ? String(t.assignedTo) : null,
        createdAt: t.createdAt.toISOString(),
        updatedAt: t.updatedAt.toISOString(),
      })),
    });
  })
);

const createTaskSchema = z
  .object({
    projectId: z.string().min(1).optional(),
    // Backward-compatible alias for older UI
    teamId: z.string().min(1).optional(),
    title: z.string().min(1).max(200),
    description: z.string().max(5000).optional(),
    priority: z.enum(["low", "medium", "high"]).optional(),
    status: z.enum(["todo", "in_progress", "done"]).optional(),
    dueDate: z.string().datetime().optional().nullable(),
    assignedTo: z.string().optional().nullable(),
    // Backward-compatible alias
    assignedToUserId: z.string().optional().nullable(),
  })
  .refine((d) => !!d.projectId || !!d.teamId, { message: "projectId is required" });

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const input = createTaskSchema.parse(req.body);

    const projectId = input.projectId || input.teamId;
    const membership = await ensureProjectMember(projectId, req.user);
    if (!membership.ok) return res.status(membership.status).json({ message: membership.message });

    const assignedTo = input.assignedTo ?? input.assignedToUserId ?? null;
    if (assignedTo && !membership.project.members.some((m) => String(m) === String(assignedTo))) {
      return res.status(400).json({ message: "assignedTo must be a project member" });
    }

    const task = await Task.create({
      projectId,
      title: input.title,
      description: input.description || "",
      priority: input.priority || "medium",
      status: input.status || "todo",
      dueDate: input.dueDate ? new Date(input.dueDate) : null,
      assignedTo: assignedTo || null,
    });

    await logActivity({
      actorUserId: req.user._id,
      action: "task.create",
      entityType: "task",
      entityId: task._id,
      projectId: task.projectId,
      metadata: { title: task.title, status: task.status },
    });

    return res.status(201).json({
      task: {
        id: String(task._id),
        projectId: String(task.projectId),
        teamId: String(task.projectId),
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        dueDate: task.dueDate ? task.dueDate.toISOString() : null,
        assignedToUserId: task.assignedTo ? String(task.assignedTo) : null,
        createdAt: task.createdAt.toISOString(),
        updatedAt: task.updatedAt.toISOString(),
      },
    });
  })
);

const updateTaskSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(5000).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  status: z.enum(["todo", "in_progress", "done"]).optional(),
  dueDate: z.string().datetime().optional().nullable(),
  assignedTo: z.string().optional().nullable(),
  assignedToUserId: z.string().optional().nullable(),
});

router.patch(
  "/:taskId",
  asyncHandler(async (req, res) => {
    const { taskId } = req.params;
    const input = updateTaskSchema.parse(req.body);

    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const membership = await ensureProjectMember(task.projectId, req.user);
    if (!membership.ok) return res.status(membership.status).json({ message: membership.message });

    if (input.title !== undefined) task.title = input.title;
    if (input.description !== undefined) task.description = input.description;
    if (input.priority !== undefined) task.priority = input.priority;
    if (input.status !== undefined) task.status = input.status;
    if (input.dueDate !== undefined) task.dueDate = input.dueDate ? new Date(input.dueDate) : null;
    if (input.assignedTo !== undefined || input.assignedToUserId !== undefined) {
      const assignedTo = input.assignedTo ?? input.assignedToUserId;
      if (assignedTo && !membership.project.members.some((m) => String(m) === String(assignedTo))) {
        return res.status(400).json({ message: "assignedTo must be a project member" });
      }
      task.assignedTo = assignedTo || null;
    }

    await task.save();

    await logActivity({
      actorUserId: req.user._id,
      action: "task.update",
      entityType: "task",
      entityId: task._id,
      projectId: task.projectId,
      metadata: { title: task.title, status: task.status },
    });

    return res.json({
      task: {
        id: String(task._id),
        projectId: String(task.projectId),
        teamId: String(task.projectId),
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        dueDate: task.dueDate ? task.dueDate.toISOString() : null,
        assignedToUserId: task.assignedTo ? String(task.assignedTo) : null,
        createdAt: task.createdAt.toISOString(),
        updatedAt: task.updatedAt.toISOString(),
      },
    });
  })
);

router.delete(
  "/:taskId",
  asyncHandler(async (req, res) => {
    const { taskId } = req.params;
    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const membership = await ensureProjectMember(task.projectId, req.user);
    if (!membership.ok) return res.status(membership.status).json({ message: membership.message });

    await Task.deleteOne({ _id: taskId });

    await logActivity({
      actorUserId: req.user._id,
      action: "task.delete",
      entityType: "task",
      entityId: task._id,
      projectId: task.projectId,
      metadata: {},
    });

    return res.json({ ok: true });
  })
);

module.exports = router;

