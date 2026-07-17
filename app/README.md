# TaskFlow API

A deliberately simple Task Management REST API — the application layer for the
capstone project. Kept minimal on purpose so the DevOps work around it
(CI/CD, containers, Kubernetes, monitoring) is where the real engineering shows up.

## Endpoints

| Method | Path         | Description                     |
|--------|--------------|----------------------------------|
| POST   | /tasks       | Create a task                    |
| GET    | /tasks       | List all tasks                   |
| GET    | /tasks/:id   | Get a single task                |
| PUT    | /tasks/:id   | Update a task                    |
| DELETE | /tasks/:id   | Delete a task                    |
| GET    | /health      | Health check (used by K8s probes)|
| GET    | /metrics     | Prometheus-format metrics        |

## Run locally

```bash
npm install
npm run dev        # auto-restarts on file changes
# or
npm start
```

Then:
```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Learn Terraform", "description": "Finish Week 2"}'

curl http://localhost:3000/tasks
curl http://localhost:3000/health
curl http://localhost:3000/metrics
```

## Run tests

```bash
npm test
```

## Run with Docker

```bash
docker build -t taskflow:local .
docker run -p 3000:3000 taskflow:local
```

## Notes / next steps (see capstone spec)
- Storage is currently in-memory (`src/store.js`). Week 2–3 of the plan swaps
  this for DynamoDB or RDS — only `store.js` needs to change, since routes
  call the store's functions, not a database driver directly.
- `/metrics` already exposes request count and latency histograms — these are
  what you'll wire into Prometheus/Grafana dashboards and Alertmanager rules
  in Week 5.
