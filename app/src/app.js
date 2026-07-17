const express = require("express");
const client = require("prom-client");
const tasksRouter = require("./routes/tasks");

const app = express();
app.use(express.json());

// ---- Prometheus metrics setup ----
// Collects default Node.js process metrics (CPU, memory, event loop lag, etc.)
const register = new client.Registry();
client.collectDefaultMetrics({ register });

// Custom metric: HTTP request counter, labeled by method/route/status
const httpRequestCounter = new client.Counter({
  name: "http_requests_total",
  help: "Total number of HTTP requests",
  labelNames: ["method", "route", "status_code"],
  registers: [register],
});

// Custom metric: request duration histogram (useful for latency dashboards/alerts)
const httpRequestDuration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "HTTP request duration in seconds",
  labelNames: ["method", "route", "status_code"],
  buckets: [0.01, 0.05, 0.1, 0.3, 0.5, 1, 2, 5],
  registers: [register],
});

app.use((req, res, next) => {
  const end = httpRequestDuration.startTimer();
  res.on("finish", () => {
    // req.route is only set once Express matches a route; fall back to path
    const route = req.route ? req.route.path : req.path;
    const labels = { method: req.method, route, status_code: res.statusCode };
    httpRequestCounter.inc(labels);
    end(labels);
  });
  next();
});

// ---- Health check (used by Kubernetes liveness/readiness probes) ----
app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", uptime: process.uptime() });
});

// ---- Prometheus scrape endpoint ----
app.get("/metrics", async (_req, res) => {
  res.set("Content-Type", register.contentType);
  res.end(await register.metrics());
});

// ---- Application routes ----
app.use("/tasks", tasksRouter);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: "not found" });
});

// Central error handler
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "internal server error" });
});

module.exports = app;
