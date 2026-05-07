const express = require("express");
const bcrypt = require("bcrypt");
const { z } = require("zod");
const User = require("../models/User");
const Project = require("../models/Project");
const { signToken } = require("../lib/jwt");
const { asyncHandler } = require("../lib/asyncHandler");
const { logActivity } = require("../lib/activity");
const { authRequired } = require("../middleware/auth");
const { env } = require("../config/env");

const router = express.Router();

const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(6).max(200),
  teamName: z.string().min(2).max(120).optional(),
  adminInviteCode: z.string().min(1).optional(),
});

router.post(
  "/register",
  asyncHandler(async (req, res) => {
    const input = registerSchema.parse(req.body);

    const existing = await User.findOne({ email: input.email });
    if (existing) return res.status(409).json({ message: "Email already in use" });

    const passwordHash = await bcrypt.hash(input.password, 10);
    const role = input.adminInviteCode && input.adminInviteCode === env.ADMIN_INVITE_CODE ? "admin" : "member";
    const user = await User.create({ name: input.name, email: input.email, password: passwordHash, role });

    // Create an initial project for the user (UI still calls it "teamName")
    const project = await Project.create({
      title: input.teamName || `${user.name}'s Project`,
      description: "",
      members: [user._id],
      createdBy: user._id,
    });

    await logActivity({
      actorUserId: user._id,
      action: "auth.signup",
      entityType: "user",
      entityId: user._id,
      projectId: project._id,
      metadata: { role: user.role },
    });

    const token = signToken({ sub: String(user._id) });
    return res.status(201).json({
      token,
      user: { id: String(user._id), name: user.name, email: user.email, role: user.role },
      project: { id: String(project._id), title: project.title },
    });
  })
);

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const input = loginSchema.parse(req.body);
    const user = await User.findOne({ email: input.email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(input.password, user.password);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    await logActivity({
      actorUserId: user._id,
      action: "auth.login",
      entityType: "user",
      entityId: user._id,
      metadata: {},
    });

    const token = signToken({ sub: String(user._id) });
    return res.json({
      token,
      user: { id: String(user._id), name: user.name, email: user.email, role: user.role },
    });
  })
);

router.get(
  "/me",
  authRequired,
  asyncHandler(async (req, res) => {
    return res.json({
      user: { id: String(req.user._id), name: req.user.name, email: req.user.email, role: req.user.role },
    });
  })
);

router.post(
  "/logout",
  authRequired,
  asyncHandler(async (req, res) => {
    // JWT logout is client-side (token removal). This endpoint exists for symmetry.
    await logActivity({
      actorUserId: req.user._id,
      action: "auth.logout",
      entityType: "user",
      entityId: req.user._id,
      metadata: {},
    });
    return res.json({ ok: true });
  })
);

module.exports = router;

