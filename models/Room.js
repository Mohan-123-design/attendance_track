
const mongoose = require("mongoose");
const Counter = require("./Counter");

const roomSchema = new mongoose.Schema(
  {
    id: {
      type: Number,
      unique: true,
    },

    name: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      default: "",
    },

    createdBy: {
      type: Number,
    },
  },
  {
    timestamps: true,
    id: false,
  }
);

roomSchema.pre("save", async function (next) {
  if (this.isNew) {
    const counter = await Counter.findOneAndUpdate(
      { modelName: "room" },
      { $inc: { lastId: 1 } },
      { new: true, upsert: true }
    );
    this.id = counter.lastId;
  }
  next();
});

module.exports = mongoose.model("Room", roomSchema);