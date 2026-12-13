
const Equipment = require("../models/Equipment");

// @desc    Add new equipment
// @route   POST /api/equipment
const addEquipment = async (req, res) => {
  try {
    const {
      equipmentId,
      name,
      category,
      manufacturer,
      modelNumber,
      location,
      purchaseDate,
      description,
    } = req.body;

    if (
      !equipmentId ||
      !name ||
      !category ||
      !location
    ) {
      return res.status(400).json({
        message:
          "Equipment ID, name, category and location are required",
      });
    }

    const existingEquipment = await Equipment.findOne({
      equipmentId: equipmentId.trim(),
    });

    if (existingEquipment) {
      return res.status(409).json({
        message: "Equipment ID already exists",
      });
    }

    const equipment = await Equipment.create({
      equipmentId,
      name,
      category,
      manufacturer,
      modelNumber,
      location,
      purchaseDate: purchaseDate || undefined,
      description,
    });

    return res.status(201).json({
      message: "Equipment added successfully",
      equipment,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to add equipment",
      error: error.message,
    });
  }
};

// @desc    Get all equipment
// @route   GET /api/equipment
const getAllEquipment = async (req, res) => {
  try {
    const equipment = await Equipment.find().sort({
      createdAt: -1,
    });

    return res.status(200).json({
      count: equipment.length,
      equipment,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch equipment",
      error: error.message,
    });
  }
};

// @desc    Get equipment by ID
// @route   GET /api/equipment/:id
const getEquipmentById = async (req, res) => {
  try {
    const equipment = await Equipment.findById(req.params.id);

    if (!equipment) {
      return res.status(404).json({
        message: "Equipment not found",
      });
    }

    return res.status(200).json({ equipment });
  } catch (error) {
    return res.status(400).json({
      message: "Invalid equipment ID",
    });
  }
};

// @desc    Update equipment
// @route   PUT /api/equipment/:id
const updateEquipment = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "category",
      "manufacturer",
      "modelNumber",
      "location",
      "purchaseDate",
      "description",
      "status",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No valid fields provided for update",
      });
    }

    const equipment = await Equipment.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!equipment) {
      return res.status(404).json({
        message: "Equipment not found",
      });
    }

    return res.status(200).json({
      message: "Equipment updated successfully",
      equipment,
    });
  } catch (error) {
    return res.status(400).json({
      message: "Failed to update equipment",
      error: error.message,
    });
  }
};

// @desc    Delete equipment
// @route   DELETE /api/equipment/:id
const deleteEquipment = async (req, res) => {
  try {
    const equipment = await Equipment.findById(req.params.id);

    if (!equipment) {
      return res.status(404).json({
        message: "Equipment not found",
      });
    }

    await equipment.deleteOne();

    return res.status(200).json({
      message: "Equipment deleted successfully",
    });
  } catch (error) {
    return res.status(400).json({
      message: "Failed to delete equipment",
      error: error.message,
    });
  }
};

module.exports = {
  addEquipment,
  getAllEquipment,
  getEquipmentById,
  updateEquipment,
  deleteEquipment,
};
