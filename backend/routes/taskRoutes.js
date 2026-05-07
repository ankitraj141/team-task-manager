const express = require("express");
const Task = require("../models/Task");
const Project = require("../models/Project");
const protect = require("../middleware/authMiddleware");

const router = express.Router();


// ================= CREATE TASK =================
router.post("/", protect, async (req, res) => {
  try {
    const { title, description, dueDate, projectId, assignedTo } = req.body;

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // Check if creator is project member
    const isMember = project.members.find(
      (member) => member.user.toString() === req.user.userId
    );

    if (!isMember) {
      return res.status(403).json({ message: "Not a project member" });
    }

    // Check if assigned user is project member
    const validAssignee = project.members.find(
      (member) => member.user.toString() === assignedTo
    );

    if (!validAssignee) {
      return res.status(400).json({
        message: "Assigned user must be a project member",
      });
    }

    const task = await Task.create({
      title,
      description,
      dueDate,
      project: projectId,
      assignedTo,
      createdBy: req.user.userId,
    });

    res.status(201).json({
      message: "Task created successfully",
      task,
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// ================= UPDATE TASK STATUS =================
// Only assignee can update
router.put("/:taskId/status", protect, async (req, res) => {
  try {
    const { taskId } = req.params;
    const { status } = req.body;

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (task.assignedTo.toString() !== req.user.userId) {
      return res.status(403).json({
        message: "Only assigned user can update task",
      });
    }

    task.status = status;
    await task.save();

    res.json({
      message: "Task updated successfully",
      task,
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// ================= GET TASKS OF PROJECT =================
router.get("/project/:projectId", protect, async (req, res) => {
  try {
    const tasks = await Task.find({
      project: req.params.projectId,
    }).populate("assignedTo", "name email");

    res.json(tasks);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// ================= DASHBOARD =================
router.get("/dashboard/summary", protect, async (req, res) => {
  try {
    const userId = req.user.userId;

    const tasks = await Task.find({ assignedTo: userId });

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === "DONE").length;
    const pendingTasks = tasks.filter(t => t.status !== "DONE").length;

    const overdueTasks = tasks.filter(t =>
      t.dueDate &&
      t.dueDate < new Date() &&
      t.status !== "DONE"
    ).length;

    res.json({
      totalTasks,
      completedTasks,
      pendingTasks,
      overdueTasks,
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


module.exports = router;