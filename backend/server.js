const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);

const projectRoutes = require("./routes/projectRoutes");
app.use("/api/projects", projectRoutes);

const taskRoutes = require("./routes/taskRoutes");
app.use("/api/tasks", taskRoutes);

// Test route
app.get("/", (req, res) => {
  res.send("Team Task Manager API Running ");
});
// const protect = require("./middleware/authMiddleware");
// const authorize = require("./middleware/roleMiddleware");

// app.get("/api/test-admin", protect, authorize("ADMIN"), (req, res) => {
//   res.json({ message: "Welcome Admin 🎯" });
// });

// app.get("/api/test-member", protect, authorize("MEMBER", "ADMIN"), (req, res) => {
//   res.json({ message: "Welcome Member 👤" });
// });

// Connect MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected ✅");

    app.listen(5000, () => {
      console.log("Server running on port 5000");
    });
  })
  .catch((err) => {
    console.log("DB Connection Error:", err);
  });