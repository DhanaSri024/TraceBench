
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const {
  createRepairPassport,
  getAllRepairPassports,
  getRepairPassportById,
  updateRepairDetails,
  verifyRepair,
} = require("../controllers/repairController");

// Create repair passport - Admin or Technician
router.post(
  "/",
  protect,
  authorizeRoles("admin", "technician"),
  createRepairPassport
);

// View all repair passports - Logged-in users
router.get("/", protect, getAllRepairPassports);

// View one repair passport - Logged-in users
router.get("/:id", protect, getRepairPassportById);

// Update repair details - Admin or Technician
router.put(
  "/:id",
  protect,
  authorizeRoles("admin", "technician"),
  updateRepairDetails
);

// Verify repair - Admin or Lab Staff
router.patch(
  "/:id/verify",
  protect,
  authorizeRoles("admin", "lab_staff"),
  verifyRepair
);

module.exports = router;
