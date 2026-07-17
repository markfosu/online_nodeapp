const request = require("supertest");
const app = require("../src/app");
const store = require("../src/store");

beforeEach(() => {
  store._reset();
});

describe("GET /health", () => {
  it("returns 200 and status ok", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });
});

describe("GET /metrics", () => {
  it("returns Prometheus-format metrics", async () => {
    const res = await request(app).get("/metrics");
    expect(res.status).toBe(200);
    expect(res.text).toContain("http_requests_total");
  });
});

describe("Task CRUD", () => {
  it("rejects creating a task without a title", async () => {
    const res = await request(app).post("/tasks").send({ description: "no title" });
    expect(res.status).toBe(400);
  });

  it("creates, lists, gets, updates, and deletes a task", async () => {
    // Create
    const createRes = await request(app)
      .post("/tasks")
      .send({ title: "Write capstone README" });
    expect(createRes.status).toBe(201);
    expect(createRes.body.title).toBe("Write capstone README");
    expect(createRes.body.done).toBe(false);
    const { id } = createRes.body;

    // List
    const listRes = await request(app).get("/tasks");
    expect(listRes.status).toBe(200);
    expect(listRes.body).toHaveLength(1);

    // Get one
    const getRes = await request(app).get(`/tasks/${id}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.id).toBe(id);

    // Update
    const updateRes = await request(app).put(`/tasks/${id}`).send({ done: true });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.done).toBe(true);

    // Delete
    const deleteRes = await request(app).delete(`/tasks/${id}`);
    expect(deleteRes.status).toBe(204);

    // Confirm gone
    const getAfterDelete = await request(app).get(`/tasks/${id}`);
    expect(getAfterDelete.status).toBe(404);
  });

  it("returns 404 for a task that does not exist", async () => {
    const res = await request(app).get("/tasks/does-not-exist");
    expect(res.status).toBe(404);
  });
});
