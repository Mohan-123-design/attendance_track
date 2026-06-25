require("dotenv").config();
if (!process.env.MONGO_URI) {
  process.env.MONGO_URI = "mongodb://localhost:27017/attendance_db";
}

const mongoose = require("mongoose");
const User = require("./models/User");
const Room = require("./models/Room");
const Attendance = require("./models/Attendance");
const Counter = require("./models/Counter");

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ Connected to MongoDB\n");
  await User.deleteMany({});
  await Room.deleteMany({});
  await Attendance.deleteMany({});
  await Counter.deleteMany({});
  console.log("🗑️  Cleared old data\n");
  const trainer1 = await User.create({ name: "Trainer 1", email: "trainer1@example.com", role: "Trainer" });
  const stu1 = await User.create({ name: "Student 1", email: "stu1@example.com", role: "Participant" });
  const stu2 = await User.create({ name: "Student 2", email: "stu2@example.com", role: "Participant" });
  const room = await Room.create({
    name: "JavaScript Basics – Batch 3",
    description: "Introduction to JS for beginners",
    createdBy: trainer1.id,
  });

  console.log("Seed complete! Use these in Postman:");
  console.log("────────────────────────────────────────");
  console.log(`  Room id    :  ${room.id}`);
  console.log(`  Trainer id :  ${trainer1.id}`);
  console.log(`  User id 1  :  ${stu1.id}`);
  console.log(`  User id 2  :  ${stu2.id}`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});