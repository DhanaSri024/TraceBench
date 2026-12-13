
const User = require("../models/User");

// Get all active technicians
const getTechnicians = async (req, res) => {
  try {
    const technicians = await User.find({
      role: "technician",
      isActive: true,
    }).select("name email");

    return res.status(200).json({
      count: technicians.length,
      technicians,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch technicians.",
      error: error.message,
    });
  }
};

module.exports = {
  getTechnicians,
};
