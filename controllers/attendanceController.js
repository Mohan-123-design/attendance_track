var Attendance = require("../models/Attendance");
var Room = require("../models/Room");
var User = require("../models/User");

function formatDuration(milliseconds) {
  var totalSeconds = Math.floor(milliseconds / 1000);
  var hours = Math.floor(totalSeconds / 3600);
  var minutes = Math.floor((totalSeconds % 3600) / 60);
  var seconds = totalSeconds % 60;

  var result = "";
  if (hours > 0) result += hours + " hour" + (hours > 1 ? "s" : "") + " ";
  if (minutes > 0) result += minutes + " minute" + (minutes > 1 ? "s" : "") + " ";
  result += seconds + " second" + (seconds !== 1 ? "s" : "");

  return result.trim();
}

var joinRoom = async function (req, res) {
  try {
    var roomId = parseInt(req.params.roomId);
    var userId = parseInt(req.body.userId);

    if (isNaN(roomId) || isNaN(userId)) {
      return res.status(400).json({
        success: false,
        message: "roomId (in URL) and userId (in body) must both be numbers",
      });
    }

    var room = await Room.findOne({ id: roomId });
    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room with id " + roomId + " not found",
      });
    }

    var user = await User.findOne({ id: userId });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User with id " + userId + " not found",
      });
    }

    var existingSession = await Attendance.findOne({
      roomId: roomId,
      userId: userId,
      isActive: true,
    });

    if (existingSession) {
      return res.status(400).json({
        success: false,
        message: user.name + " has already joined this room and has not left yet",
      });
    }

    var newRecord = new Attendance({
      roomId: roomId,
      userId: userId,
      joinTime: new Date(),
    });

    await newRecord.save();

    return res.status(201).json({
      success: true,
      message: user.name + " joined the room successfully",
      data: {
        sessionId: newRecord.id,
        room: room.name,
        user: user.name,
        joinTime: newRecord.joinTime,
      },
    });

  } catch (error) {
    console.error("joinRoom error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Something went wrong on the server",
    });
  }
};

var leaveRoom = async function (req, res) {
  try {
    var roomId = parseInt(req.params.roomId);
    var userId = parseInt(req.body.userId);

    if (isNaN(roomId) || isNaN(userId)) {
      return res.status(400).json({
        success: false,
        message: "roomId (in URL) and userId (in body) must both be numbers",
      });
    }

    var room = await Room.findOne({ id: roomId });
    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room with id " + roomId + " not found",
      });
    }

    var user = await User.findOne({ id: userId });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User with id " + userId + " not found",
      });
    }

    var activeSession = await Attendance.findOne({
      roomId: roomId,
      userId: userId,
      isActive: true,
    });

    if (!activeSession) {
      return res.status(400).json({
        success: false,
        message: "No active session for " + user.name + " in this room. Did they call /join first?",
      });
    }

    var leaveTime = new Date();
    var diff = leaveTime - activeSession.joinTime;
    var durationText = formatDuration(diff);

    activeSession.leaveTime = leaveTime;
    activeSession.totalDuration = durationText;
    activeSession.isActive = false;

    await activeSession.save();

    return res.status(200).json({
      success: true,
      message: user.name + " left the room",
      data: {
        sessionId: activeSession.id,
        room: room.name,
        user: user.name,
        joinTime: activeSession.joinTime,
        leaveTime: activeSession.leaveTime,
        totalDuration: activeSession.totalDuration,
      },
    });

  } catch (error) {
    console.error("leaveRoom error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Something went wrong on the server",
    });
  }
};

var getAttendance = async function (req, res) {
  try {
    var roomId = parseInt(req.params.roomId);

    if (isNaN(roomId)) {
      return res.status(400).json({
        success: false,
        message: "roomId in the URL must be a number",
      });
    }

    var room = await Room.findOne({ id: roomId });
    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room with id " + roomId + " not found",
      });
    }

    var records = await Attendance.find({ roomId: roomId });

    if (records.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No attendance records for this room yet",
        data: [],
      });
    }

    var roster = [];

    for (var i = 0; i < records.length; i++) {
      var record = records[i];
      var user = await User.findOne({ id: record.userId });

      roster.push({
        sessionId: record.id,
        user: {
          id: record.userId,
          name: user ? user.name : "Unknown",
          email: user ? user.email : "Unknown",
          role: user ? user.role : "Unknown",
        },
        joinTime: record.joinTime,
        leaveTime: record.leaveTime || "Still in room",
        totalDuration: record.totalDuration || "Session ongoing",
        status: record.isActive ? "Inside" : "Left",
      });
    }

    return res.status(200).json({
      success: true,
      room: room.name,
      totalRecords: roster.length,
      data: roster,
    });

  } catch (error) {
    console.error("getAttendance error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Something went wrong on the server",
    });
  }
};


module.exports = { joinRoom, leaveRoom, getAttendance };