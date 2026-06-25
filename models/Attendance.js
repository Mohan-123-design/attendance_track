
const mongoose = require("mongoose");
const Counter = require("./Counter");

const attendanceSchema = new mongoose.Schema(
  {
    id: {
      type: Number,
      unique: true,
    },

    roomId: {
      type: Number,
      required: true,
    },

    userId: {
      type: Number,
      required: true,
    },

    joinTime: {
      type: Date,
      required: true,
    },

    leaveTime: {
      type: Date,
      default: null,
    },


    totalDuration: {
      type: String,
      default: null,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    id: false,
  }
);

attendanceSchema.pre("save", async function (next) {
  if (this.isNew) {
    const counter = await Counter.findOneAndUpdate(
      { modelName: "attendance" },
      { $inc: { lastId: 1 } },
      { new: true, upsert: true }
    );
    this.id = counter.lastId;
  }
  next();
});

module.exports = mongoose.model("Attendance", attendanceSchema);