
const mongoose = require("mongoose");

const repairPassportSchema = new mongoose.Schema(
  {
    issue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Issue",
      required: true,
    },

    equipment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Equipment",
      required: true,
    },

    technician: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    diagnosis: {
      type: String,
      required: true,
      trim: true,
    },

    repairActions: {
      type: String,
      required: true,
      trim: true,
    },

    partsReplaced: {
      type: [String],
      default: [],
    },

    verification: {
      isVerified: {
        type: Boolean,
        default: false,
      },

      verifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },

      verificationNotes: {
        type: String,
        default: "",
        trim: true,
      },

      verifiedAt: {
        type: Date,
        default: null,
      },
    },

    repairStatus: {
      type: String,
      enum: ["Pending", "In Progress", "Completed"],
      default: "Pending",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "RepairPassport",
  repairPassportSchema
);
