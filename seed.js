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
  const alice = await User.create({ name: "Alice Trainer", email: "alice@example.com", role: "Trainer" });
  const bob = await User.create({ name: "Bob Student", email: "bob@example.com", role: "Participant" });
  const carol = await User.create({ name: "Carol Student", email: "carol@example.com", role: "Participant" });
  const room = await Room.create({
    name: "JavaScript Basics – Batch 3",
    description: "Introduction to JS for beginners",
    createdBy: alice.id,
  });

  console.log("────────────────────────────────────────");
  console.log("  ✅ Seed complete! Use these in Postman:");
  console.log("────────────────────────────────────────");
  console.log(`  Room id    :  ${room.id}    ← use in the URL`);
  console.log(`  Trainer id :  ${alice.id}   (Alice – role: Trainer)`);
  console.log(`  User id 1  :  ${bob.id}     (Bob   – role: Participant)`);
  console.log(`  User id 2  :  ${carol.id}   (Carol – role: Participant)`);
  console.log("────────────────────────────────────────\n");
  console.log("  Example URLs:");
  console.log(`  POST http://localhost:3000/api/v1/rooms/${room.id}/join`);
  console.log(`  POST http://localhost:3000/api/v1/rooms/${room.id}/leave`);
  console.log(`  GET  http://localhost:3000/api/v1/rooms/${room.id}/attendance?userId=${alice.id}`);
  console.log("────────────────────────────────────────\n");

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});