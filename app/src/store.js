// In-memory task store.
// Week 1: plain in-memory object.
// Week 2-3: swap this module's internals for DynamoDB or RDS calls
// without changing the route handlers that use it (that's the point).

const { v4: uuidv4 } = require("uuid");

let tasks = {};

function createTask({ title, description = "", done = false }) {
  const id = uuidv4();
  const now = new Date().toISOString();
  const task = { id, title, description, done, createdAt: now, updatedAt: now };
  tasks[id] = task;
  return task;
}

function listTasks() {
  return Object.values(tasks);
}

function getTask(id) {
  return tasks[id] || null;
}

function updateTask(id, updates) {
  const existing = tasks[id];
  if (!existing) return null;
  const updated = {
    ...existing,
    ...updates,
    id: existing.id, // id is immutable
    updatedAt: new Date().toISOString(),
  };
  tasks[id] = updated;
  return updated;
}

function deleteTask(id) {
  if (!tasks[id]) return false;
  delete tasks[id];
  return true;
}

// Exposed for tests only - resets state between test files
function _reset() {
  tasks = {};
}

module.exports = {
  createTask,
  listTasks,
  getTask,
  updateTask,
  deleteTask,
  _reset,
};
