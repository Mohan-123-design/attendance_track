
const mongoose = require("mongoose");
const Counter = require("./Counter");

const userSchema = new mongoose.Schema(
  {

    id: {
      type: Number,
      unique: true,
    },

    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
    },

    role: {
      type: String,
      enum: ["Trainer", "Participant"],
      default: "Participant",
    },
  },
  {
    timestamps: true,
    id: false,
  }
);


userSchema.pre("save", async function (next) {
  if (this.isNew) {
    const counter = await Counter.findOneAndUpdate(
      { modelName: "user" },
      { $inc: { lastId: 1 } },
      { new: true, upsert: true }
    );
    this.id = counter.lastId;
  }
  next();
});

module.exports = mongoose.model("User", userSchema);