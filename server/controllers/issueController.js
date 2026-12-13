
const Issue = require("../models/Issue");
const Equipment = require("../models/Equipment");
const User = require("../models/User");
const RepairPassport = require("../models/RepairPassport");

// Report a new equipment issue
const reportIssue = async (req, res) => {
  try {
    const { equipment, title, description, priority } = req.body;

    if (!equipment || !title || !description) {
      return res.status(400).json({
        message: "Equipment, title and description are required.",
      });
    }

    if (typeof title !== "string" || title.trim().length < 5) {
      return res.status(400).json({
        message: "Issue title must contain at least 5 characters.",
      });
    }

    const equipmentExists = await Equipment.findById(equipment);

    if (!equipmentExists) {
      return res.status(404).json({
        message: "Equipment not found.",
      });
    }

    const issue = await Issue.create({
      equipment,
      title: title.trim(),
      description,
      priority: priority || "Medium",
      reportedBy: req.user._id,
    });

    return res.status(201).json({
      message: "Issue reported successfully.",
      issue,
    });
  } catch (error) {
    return res.status(400).json({
      message: "Failed to report issue.",
      error: error.message,
    });
  }
};

// Get all issues
const getAllIssues = async (req, res) => {
  try {
    const issues = await Issue.find()
      .populate("equipment", "equipmentId name location")
      .populate("reportedBy", "name email")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: issues.length,
      issues,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch issues.",
      error: error.message,
    });
  }
};

// Get a single issue
const getIssueById = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id)
      .populate("equipment")
      .populate("reportedBy", "name email")
      .populate("assignedTo", "name email");

    if (!issue) {
      return res.status(404).json({
        message: "Issue not found.",
      });
    }

    return res.status(200).json({ issue });
  } catch (error) {
    return res.status(400).json({
      message: "Invalid issue ID.",
    });
  }
};

// Assign a technician to an issue
const assignTechnician = async (req, res) => {
  try {
    const { assignedTo } = req.body;

    if (!assignedTo) {
      return res.status(400).json({
        message: "Technician ID is required.",
      });
    }

    const technician = await User.findOne({
      _id: assignedTo,
      role: "technician",
      isActive: true,
    });

    if (!technician) {
      return res.status(404).json({
        message: "Active technician not found.",
      });
    }

    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        message: "Issue not found.",
      });
    }

    if (["Resolved", "Closed"].includes(issue.status)) {
      return res.status(400).json({
        message: "Cannot assign a technician to a closed or resolved issue.",
      });
    }

    issue.assignedTo = technician._id;
    issue.status = "Assigned";

    await issue.save();

    return res.status(200).json({
      message: "Technician assigned successfully.",
      issue,
    });
  } catch (error) {
    return res.status(400).json({
      message: "Failed to assign technician.",
      error: error.message,
    });
  }
};

// Update issue status
const updateIssueStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Reported",
      "Assigned",
      "In Progress",
      "Resolved",
      "Closed",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid issue status.",
      });
    }

    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        message: "Issue not found.",
      });
    }

    // Technicians can only update their assigned issues
    if (
      req.user.role === "technician" &&
      (!issue.assignedTo ||
        issue.assignedTo.toString() !== req.user._id.toString())
    ) {
      return res.status(403).json({
        message: "You can only update issues assigned to you.",
      });
    }

    // Require verified repair before resolution or closure
    if (["Resolved", "Closed"].includes(status)) {
      const verifiedRepair = await RepairPassport.findOne({
        issue: issue._id,
        "verification.isVerified": true,
        repairStatus: "Completed",
      });

      if (!verifiedRepair) {
        return res.status(400).json({
          message: "A verified completed repair is required before resolving or closing this issue.",
        });
      }
    }

    issue.status = status;

    if (status === "Resolved") {
      issue.resolvedAt = new Date();
    }

    await issue.save();

    return res.status(200).json({
      message: "Issue status updated successfully.",
      issue,
    });
  } catch (error) {
    return res.status(400).json({
      message: "Failed to update issue status.",
      error: error.message,
    });
  }
};

module.exports = {
  reportIssue,
  getAllIssues,
  getIssueById,
  assignTechnician,
  updateIssueStatus,
};
