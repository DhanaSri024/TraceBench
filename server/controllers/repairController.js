
const RepairPassport = require("../models/RepairPassport");
const Issue = require("../models/Issue");
const Equipment = require("../models/Equipment");
const User = require("../models/User");

// CREATE REPAIR PASSPORT
const createRepairPassport = async (req, res) => {
  try {
    const {
      issue: issueId,
      equipment: equipmentId,
      technician: technicianId,
      diagnosis,
      repairActions,
      partsReplaced,
    } = req.body;

    if (!issueId || !equipmentId || !diagnosis?.trim() || !repairActions?.trim()) {
      return res.status(400).json({
        message: "Please provide all required repair details.",
      });
    }

    const issue = await Issue.findById(issueId);

    if (!issue) {
      return res.status(404).json({ message: "Issue not found." });
    }

    if (["Resolved", "Closed"].includes(issue.status)) {
      return res.status(400).json({
        message: "A repair passport cannot be created for a resolved issue.",
      });
    }

    if (issue.equipment.toString() !== equipmentId) {
      return res.status(400).json({
        message: "Selected equipment does not match the issue.",
      });
    }

    const equipment = await Equipment.findById(equipmentId);

    if (!equipment) {
      return res.status(404).json({ message: "Equipment not found." });
    }

    let assignedTechnicianId;

    if (req.user.role === "technician") {
      if (
        !issue.assignedTo ||
        issue.assignedTo.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({
          message: "You can only create passports for issues assigned to you.",
        });
      }

      assignedTechnicianId = req.user._id;
    } else {
      if (!technicianId) {
        return res.status(400).json({
          message: "Please select a technician.",
        });
      }

      assignedTechnicianId = technicianId;
    }

    const technician = await User.findOne({
      _id: assignedTechnicianId,
      role: "technician",
      isActive: true,
    });

    if (!technician) {
      return res.status(404).json({
        message: "Active technician not found.",
      });
    }

    if (
      issue.assignedTo &&
      issue.assignedTo.toString() !== assignedTechnicianId.toString()
    ) {
      return res.status(400).json({
        message: "This issue is assigned to another technician.",
      });
    }

    const existingPassport = await RepairPassport.findOne({
      issue: issueId,
    });

    if (existingPassport) {
      return res.status(400).json({
        message: "A repair passport already exists for this issue.",
      });
    }

    const passport = await RepairPassport.create({
      issue: issueId,
      equipment: equipmentId,
      technician: assignedTechnicianId,
      diagnosis: diagnosis.trim(),
      repairActions: repairActions.trim(),
      partsReplaced: Array.isArray(partsReplaced) ? partsReplaced : [],
      repairStatus: "In Progress",
    });

    // Assign the issue if an admin selected a technician.
    issue.assignedTo = assignedTechnicianId;
    issue.status = "In Progress";
    await issue.save();

    equipment.status = "Under Maintenance";
    await equipment.save();

    return res.status(201).json({
      message: "Repair passport created successfully.",
      passport,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to create repair passport.",
      error: error.message,
    });
  }
};

// GET ALL REPAIR PASSPORTS
const getAllRepairPassports = async (req, res) => {
  try {
    const passports = await RepairPassport.find()
      .populate("issue")
      .populate("equipment")
      .populate("technician", "name email role")
      .populate("verification.verifiedBy", "name email");

    return res.status(200).json({
      count: passports.length,
      passports,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch repair passports.",
      error: error.message,
    });
  }
};

// GET ONE REPAIR PASSPORT
const getRepairPassportById = async (req, res) => {
  try {
    const passport = await RepairPassport.findById(req.params.id)
      .populate("issue")
      .populate("equipment")
      .populate("technician", "name email role")
      .populate("verification.verifiedBy", "name email");

    if (!passport) {
      return res.status(404).json({
        message: "Repair passport not found.",
      });
    }

    return res.status(200).json({ passport });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch repair passport.",
      error: error.message,
    });
  }
};

// UPDATE REPAIR DETAILS
const updateRepairDetails = async (req, res) => {
  try {
    const passport = await RepairPassport.findById(req.params.id);

    if (!passport) {
      return res.status(404).json({
        message: "Repair passport not found.",
      });
    }

    if (passport.repairStatus === "Completed") {
      return res.status(400).json({
        message: "Completed repair passports cannot be edited.",
      });
    }

    if (
      req.user.role === "technician" &&
      passport.technician.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "You can only update your own repair passports.",
      });
    }

    const { diagnosis, repairActions, partsReplaced } = req.body;

    if (diagnosis !== undefined) {
      if (!diagnosis.trim()) {
        return res.status(400).json({
          message: "Diagnosis cannot be empty.",
        });
      }
      passport.diagnosis = diagnosis.trim();
    }

    if (repairActions !== undefined) {
      if (!repairActions.trim()) {
        return res.status(400).json({
          message: "Repair actions cannot be empty.",
        });
      }
      passport.repairActions = repairActions.trim();
    }

    if (partsReplaced !== undefined) {
      if (!Array.isArray(partsReplaced)) {
        return res.status(400).json({
          message: "Parts replaced must be an array.",
        });
      }
      passport.partsReplaced = partsReplaced;
    }

    await passport.save();

    return res.status(200).json({
      message: "Repair details updated successfully.",
      passport,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update repair details.",
      error: error.message,
    });
  }
};

// VERIFY REPAIR
const verifyRepair = async (req, res) => {
  try {
    const { verificationNotes } = req.body;

    const passport = await RepairPassport.findById(req.params.id);

    if (!passport) {
      return res.status(404).json({
        message: "Repair passport not found.",
      });
    }

    if (passport.repairStatus === "Completed") {
      return res.status(400).json({
        message: "This repair has already been verified.",
      });
    }

    if (req.user.role === "technician") {
      return res.status(403).json({
        message: "Technicians cannot verify their own repairs.",
      });
    }

    passport.verification = {
      isVerified: true,
      verifiedBy: req.user._id,
      verificationNotes: verificationNotes || "",
      verifiedAt: new Date(),
    };

    passport.repairStatus = "Completed";

    await passport.save();

    const issue = await Issue.findById(passport.issue);
    if (issue) {
      issue.status = "Resolved";
      issue.resolvedAt = new Date();
      await issue.save();
    }

    const equipment = await Equipment.findById(passport.equipment);
    if (equipment) {
      equipment.status = "Operational";
      await equipment.save();
    }

    return res.status(200).json({
      message: "Repair verified successfully.",
      passport,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to verify repair.",
      error: error.message,
    });
  }
};

module.exports = {
  createRepairPassport,
  getAllRepairPassports,
  getRepairPassportById,
  updateRepairDetails,
  verifyRepair,
};
