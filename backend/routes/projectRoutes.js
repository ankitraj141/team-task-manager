const express = require("express");
const Project = require("../models/Project");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();


// ================= CREATE PROJECT =================
// Only ADMIN can create project
router.post("/", protect, authorize("ADMIN"), async (req, res) => {
  try {
    const { name, description } = req.body;

    const project = await Project.create({
      name,
      description,
      createdBy: req.user.userId,
      members: [
        {
          user: req.user.userId,
          role: "ADMIN",
        },
      ],
    });

    res.status(201).json({
      message: "Project created successfully",
      project,
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

// ================= ADD MEMBER =================
router.post("/:projectId/members", protect, async (req, res) => {
  try {
    const { projectId } = req.params;
    const { userId, role } = req.body;

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // Check if logged-in user is ADMIN in this project
    const isAdmin = project.members.find(
      (member) =>
        member.user.toString() === req.user.userId &&
        member.role === "ADMIN"
    );

    if (!isAdmin) {
      return res.status(403).json({
        message: "Only project admin can add members",
      });
    }

    // Check if user already member
    const alreadyMember = project.members.find(
      (member) => member.user.toString() === userId
    );

    if (alreadyMember) {
      return res.status(400).json({
        message: "User already a project member",
      });
    }

    // Add member
    project.members.push({
      user: userId,
      role: role || "MEMBER",
    });

    await project.save();

    res.json({
      message: "Member added successfully",
      project,
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ================= GET MY PROJECTS =================
router.get("/", protect, async (req, res) => {
  try {
    const projects = await Project.find({
      "members.user": req.user.userId,
    }).populate("createdBy", "name email");

    res.json(projects);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ================= GET SINGLE PROJECT =================
router.get("/:projectId", protect, async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId)
      .populate("createdBy", "name email")
      .populate("members.user", "name email");

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const isMember = project.members.find(
      (member) => member.user._id.toString() === req.user.userId
    );

    if (!isMember) {
      return res.status(403).json({
        message: "Access denied. Not a project member.",
      });
    }

    res.json(project);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

