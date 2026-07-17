const express = require("express");
const store = require("../store");

const router = express.Router();

// POST /tasks
router.post("/", (req, res) => {
  const { title, description, done } = req.body;

  if (!title || typeof title !== "string" || title.trim() === "") {
    return res.status(400).json({ error: "title is required and must be a non-empty string" });
  }

  const task = store.createTask({ title: title.trim(), description, done });
  return res.status(201).json(task);
});

// GET /tasks
router.get("/", (_req, res) => {
  return res.status(200).json(store.listTasks());
});

// GET /tasks/:id
router.get("/:id", (req, res) => {
  const task = store.getTask(req.params.id);
  if (!task) {
    return res.status(404).json({ error: `task ${req.params.id} not found` });
  }
  return res.status(200).json(task);
});

// PUT /tasks/:id
router.put("/:id", (req, res) => {
  const { title, description, done } = req.body;

  if (title !== undefined && (typeof title !== "string" || title.trim() === "")) {
    return res.status(400).json({ error: "title must be a non-empty string" });
  }

  const updates = {};
  if (title !== undefined) updates.title = title.trim();
  if (description !== undefined) updates.description = description;
  if (done !== undefined) updates.done = Boolean(done);

  const updated = store.updateTask(req.params.id, updates);
  if (!updated) {
    return res.status(404).json({ error: `task ${req.params.id} not found` });
  }
  return res.status(200).json(updated);
});

// DELETE /tasks/:id
router.delete("/:id", (req, res) => {
  const deleted = store.deleteTask(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: `task ${req.params.id} not found` });
  }
  return res.status(204).send();
});

module.exports = router;
