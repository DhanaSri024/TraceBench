
const Equipment = require("../models/Equipment");
const Issue = require("../models/Issue");
const RepairPassport = require("../models/RepairPassport");

const getDashboardStats = async (req, res) => {
  try {
    const [
      totalEquipment,
      operationalEquipment,
      maintenanceEquipment,
      outOfServiceEquipment,
      totalIssues,
      reportedIssues,
      inProgressIssues,
      resolvedIssues,
      totalRepairs,
      completedRepairs,
      recentIssues,
    ] = await Promise.all([
      Equipment.countDocuments(),
      Equipment.countDocuments({ status: "Operational" }),
      Equipment.countDocuments({ status: "Under Maintenance" }),
      Equipment.countDocuments({ status: "Out of Service" }),
      Issue.countDocuments(),
      Issue.countDocuments({ status: "Reported" }),
      Issue.countDocuments({ status: "In Progress" }),
      Issue.countDocuments({ status: "Resolved" }),
      RepairPassport.countDocuments(),
      RepairPassport.countDocuments({ repairStatus: "Completed" }),
      Issue.find()
        .populate("equipment", "name equipmentId")
        .populate("reportedBy", "name")
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    res.status(200).json({
      equipment: {
        total: totalEquipment,
        operational: operationalEquipment,
        underMaintenance: maintenanceEquipment,
        outOfService: outOfServiceEquipment,
      },
      issues: {
        total: totalIssues,
        reported: reportedIssues,
        inProgress: inProgressIssues,
        resolved: resolvedIssues,
      },
      repairs: {
        total: totalRepairs,
        completed: completedRepairs,
      },
      recentIssues,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch dashboard statistics.",
      error: error.message,
    });
  }
};

module.exports = { getDashboardStats };
