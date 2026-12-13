
const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const {
  addEquipment,
  getAllEquipment,
  getEquipmentById,
  updateEquipment,
  deleteEquipment,
} = require("../controllers/equipmentController");


// Add equipment - Admin only
router.post("/", protect, authorizeRoles("admin"), addEquipment);

// Get all equipment - Logged-in users
router.get("/", protect, getAllEquipment);

// Get one equipment - Logged-in users
router.get("/:id", protect, getEquipmentById);

// Update equipment - Admin only
router.put("/:id", protect, authorizeRoles("admin"), updateEquipment);

// Delete equipment - Admin only
router.delete("/:id", protect, authorizeRoles("admin"), deleteEquipment);


module.exports = router;
