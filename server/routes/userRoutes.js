
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const {
  getTechnicians,
} = require("../controllers/userController");

// Only admins can view the technician list
router.get(
  "/technicians",
  protect,
  authorizeRoles("admin"),
  getTechnicians
);

module.exports = router;
