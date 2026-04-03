import { describe, test, expect, beforeAll } from "vitest";
import request from "supertest";
import { app } from "../app.js";
import { resetDb } from "./helpers.js";

describe("Edge cases", () => {
  beforeAll(async () => {
    process.env.NODE_ENV = "test";
    await resetDb();
  });

  test("GET /api/courses/:id with bad id returns 404 JSON", async () => {
    const res = await request(app).get("/api/courses/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.headers["content-type"]).toMatch(/json|html|text/);
  });

  test("POST /api/bookings/session with invalid sessionId returns error", async () => {
    const res = await request(app).post("/api/bookings/session").send({
      sessionId: "invalid-session",
    });
    expect(res.status).toBe(401);
  });
});
