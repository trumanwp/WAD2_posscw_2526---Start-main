// tests/helpers.js
import request from "supertest";
import {
  initDb,
  usersDb,
  coursesDb,
  sessionsDb,
  bookingsDb,
} from "../models/_db.js";
import { UserModel } from "../models/userModel.js";
import { CourseModel } from "../models/courseModel.js";
import { SessionModel } from "../models/sessionModel.js";
import { hashPassword } from "../utils/auth.js";

export async function resetDb() {
  await initDb();
  await Promise.all([
    usersDb.remove({}, { multi: true }),
    coursesDb.remove({}, { multi: true }),
    sessionsDb.remove({}, { multi: true }),
    bookingsDb.remove({}, { multi: true }),
  ]);
}

export async function seedMinimal() {
  const student = await UserModel.create({
    name: "Test Student",
    email: "student@test.local",
    role: "student",
    passwordHash: hashPassword("testpass"),
  });
  const organiser = await UserModel.create({
    name: "Test Organiser",
    email: "org@test.local",
    role: "organiser",
    passwordHash: hashPassword("orgpass"),
  });
  const instructor = await UserModel.create({
    name: "Test Instructor",
    email: "instructor@test.local",
    role: "instructor",
    passwordHash: hashPassword("instrpass"),
  });

  const course = await CourseModel.create({
    title: "Test Course",
    level: "beginner",
    type: "WEEKLY_BLOCK",
    allowDropIn: true,
    startDate: "2026-02-02",
    endDate: "2026-04-20",
    instructorId: instructor._id,
    sessionIds: [],
    description: "A test course for E2E route testing.",
    location: "Test Studio, 1 Example Road",
    defaultPriceGbp: 12.5,
  });

  const s1 = await SessionModel.create({
    courseId: course._id,
    startDateTime: new Date("2026-02-02T18:30:00").toISOString(),
    endDateTime: new Date("2026-02-02T19:45:00").toISOString(),
    capacity: 18,
    bookedCount: 0,
    priceGbp: 12.5,
    location: "Test Studio, 1 Example Road",
    description: "Week 1 — foundations",
  });

  const s2 = await SessionModel.create({
    courseId: course._id,
    startDateTime: new Date("2026-02-09T18:30:00").toISOString(),
    endDateTime: new Date("2026-02-09T19:45:00").toISOString(),
    capacity: 18,
    bookedCount: 0,
    priceGbp: 12.5,
    location: "Test Studio, 1 Example Road",
    description: "Week 2 — flow",
  });

  await CourseModel.update(course._id, { sessionIds: [s1._id, s2._id] });

  return { student, organiser, instructor, course, sessions: [s1, s2] };
}

export function loginAgent(app) {
  return request.agent(app);
}

export async function loginAsStudent(app) {
  const agent = request.agent(app);
  await agent.post("/login").type("form").send({
    email: "student@test.local",
    password: "testpass",
    next: "/",
  });
  return agent;
}

export async function loginAsOrganiser(app) {
  const agent = request.agent(app);
  await agent.post("/login").type("form").send({
    email: "org@test.local",
    password: "orgpass",
    next: "/",
  });
  return agent;
}
