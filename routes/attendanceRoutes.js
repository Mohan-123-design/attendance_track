
const express = require("express");
const router = express.Router();
const {
  joinRoom,
  leaveRoom,
  getAttendance,
} = require("../controllers/attendanceController");
const requireRole = require("../middleware/roleCheck");
router.post("/rooms/:roomId/join", joinRoom);
router.post("/rooms/:roomId/leave", leaveRoom);
router.get("/rooms/:roomId/attendance", requireRole("Trainer"), getAttendance);
module.exports = router;
