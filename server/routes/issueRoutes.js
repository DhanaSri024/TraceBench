
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const {
  reportIssue,
  getAllIssues,
  getIssueById,
  assignTechnician,
  updateIssueStatus,
} = require("../controllers/issueController");

// Report an issue - Admin or Lab Staff
router.post(
  "/",
  protect,
  authorizeRoles("admin", "lab_staff"),
  reportIssue
);

// View all issues - Logged-in users
router.get("/", protect, getAllIssues);

// View one issue - Logged-in users
router.get("/:id", protect, getIssueById);

// Assign technician - Admin only
router.patch(
  "/:id/assign",
  protect,
  authorizeRoles("admin"),
  assignTechnician
);

// Update issue status - Admin or Technician
router.patch(
  "/:id/status",
  protect,
  authorizeRoles("admin", "technician"),
  updateIssueStatus
);

module.exports = router;
