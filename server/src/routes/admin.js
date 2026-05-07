const express = require("express");
const { asyncHandler } = require("../lib/asyncHandler");
const User = require("../models/User");
const { requireRole } = require("../middleware/requireRole");

const router = express.Router();

router.get(
  "/users",
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    const users = await User.find().select("_id name email role createdAt").sort({ createdAt: -1 });
    return res.json({
      users: users.map((u) => ({
        id: String(u._id),
        name: u.name,
        email: u.email,
        role: u.role,
        createdAt: u.createdAt.toISOString(),
      })),
    });
  })
);

module.exports = router;

