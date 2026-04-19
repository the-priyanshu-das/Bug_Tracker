const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// 🔹 Middleware
app.use(cors());
app.use(express.json());

// 🔹 DB connect
mongoose.connect("mongodb://127.0.0.1:27017/bugtracker")
  .then(() => console.log("✅ DB Connected"))
  .catch(err => console.log("DB Error:", err));

// 🔹 Schema (frontend match)
const bugSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  priority: {
    type: String,
    enum: ["Low", "Medium", "High"],
    default: "Low"
  },
  status: {
    type: String,
    enum: ["open", "progress", "done"], // 🔥 FRONTEND MATCH
    default: "open"
  }
}, { timestamps: true });

const Bug = mongoose.model("Bug", bugSchema);

// ─────────────────────────────────────────────
// 🔹 CREATE
// ─────────────────────────────────────────────
app.post("/api/bugs", async (req, res) => {
  try {
    const { title, priority } = req.body;

    if (!title) {
      return res.status(400).json({ error: "Title required" });
    }

    const bug = await Bug.create({
      title,
      priority
    });

    res.json(bug);

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Create error" });
  }
});

// ─────────────────────────────────────────────
// 🔹 READ
// ─────────────────────────────────────────────
app.get("/api/bugs", async (req, res) => {
  try {
    const bugs = await Bug.find().sort({ createdAt: -1 });
    res.json(bugs);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Fetch error" });
  }
});

// ─────────────────────────────────────────────
// 🔹 UPDATE (Edit + Drag both)
// ─────────────────────────────────────────────
app.put("/api/bugs/:id", async (req, res) => {
  try {
    const updates = req.body;

    const bug = await Bug.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true }
    );

    if (!bug) {
      return res.status(404).json({ error: "Bug not found" });
    }

    res.json(bug);

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Update error" });
  }
});

// ─────────────────────────────────────────────
// 🔹 DELETE
// ─────────────────────────────────────────────
app.delete("/api/bugs/:id", async (req, res) => {
  try {
    const deleted = await Bug.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ error: "Bug not found" });
    }

    res.json({ message: "Deleted successfully" });

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Delete error" });
  }
});

// 🔹 Health route
app.get("/", (req, res) => {
  res.send("Server Running 🚀");
});

// 🔹 Start
app.listen(5000, () => {
  console.log("🔥 Server running on port 5000");
});