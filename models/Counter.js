
const mongoose = require("mongoose");

const counterSchema = new mongoose.Schema({
  modelName: {
    type: String,
    required: true,
    unique: true,
  },

  lastId: {
    type: Number,
    default: 0,
  },
});

module.exports = mongoose.model("Counter", counterSchema);
