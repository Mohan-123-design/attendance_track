require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const attendanceRoutes = require("./routes/attendanceRoutes");
const app = express();
app.use(express.json());
app.use("/api/v1", attendanceRoutes);
app.get("/", (req, res) => {
  res.json({ message: "Attendance API is running ✅" });
});
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("✅ Connected to MongoDB");
    app.listen(PORT, () => {
      console.log(`🚀 Server is running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.log("❌ Could not connect to MongoDB:", error.message);
  });
