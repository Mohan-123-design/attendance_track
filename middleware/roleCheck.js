const User = require("../models/User");

function requireRole(role) {
  return async function (req, res, next) {
    try {
      var rawId = req.body.userId || req.query.userId;
      var userId = parseInt(rawId);

      if (isNaN(userId)) {
        return res.status(400).json({
          success: false,
          message: "userId is required and must be a number",
        });
      }
      var user = await User.findOne({ id: userId });
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User with id " + userId + " not found",
        });
      }
      if (user.role !== role) {
        return res.status(403).json({
          success: false,
          message: "Access denied. Only a '" + role + "' can view this.",
        });
      }
      req.user = user;
      next();
    } catch (error) {
      console.error("roleCheck error:", error.message);
      return res.status(500).json({
        success: false,
        message: "Something went wrong while checking permissions",
      });
    }
  };
}

module.exports = requireRole;