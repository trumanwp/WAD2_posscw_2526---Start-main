// seed/seed.js
import {
  initDb,
  usersDb,
  coursesDb,
  sessionsDb,
  bookingsDb,
} from "../models/_db.js";
import { CourseModel } from "../models/courseModel.js";
import { SessionModel } from "../models/sessionModel.js";
import { UserModel } from "../models/userModel.js";
import { hashPassword } from "../utils/auth.js";

const iso = (d) => new Date(d).toISOString();

const STUDIO = "Riverside Wellness Centre, 12 Meadow Lane, Edinburgh EH1 1AA";

/** Windows + NeDB: parallel persistence renames often hit EPERM; run one store at a time. */
const pause = () =>
  process.platform === "win32"
    ? new Promise((r) => setTimeout(r, 50))
    : Promise.resolve();

async function compactDb(db) {
  if (typeof db.compactDatafile === "function") {
    await db.compactDatafile();
  } else if (db.persistence?.compactDatafile) {
    await db.persistence.compactDatafile();
  }
}

async function wipeAll() {
  const stores = [usersDb, coursesDb, sessionsDb, bookingsDb];
  for (const db of stores) {
    await db.remove({}, { multi: true });
    await pause();
  }
  for (const db of stores) {
    await compactDb(db);
    await pause();
  }
}

async function ensureDemoStudent() {
  let student = await UserModel.findByEmail("fiona@student.local");
  if (!student) {
    student = await UserModel.create({
      name: "Fiona",
      email: "fiona@student.local",
      role: "student",
      passwordHash: hashPassword("fiona-demo-pass"),
    });
  }
  return student;
}

async function ensureOrganiser() {
  let org = await UserModel.findByEmail("organiser@studio.local");
  if (!org) {
    org = await UserModel.create({
      name: "Studio Organiser",
      email: "organiser@studio.local",
      role: "organiser",
      passwordHash: hashPassword("organiser-demo-pass"),
    });
  }
  return org;
}

async function createWeekendWorkshop() {
  const instructor = await UserModel.create({
    name: "Ava",
    email: "ava@yoga.local",
    role: "instructor",
  });
  const course = await CourseModel.create({
    title: "Winter Mindfulness Workshop",
    level: "beginner",
    type: "WEEKEND_WORKSHOP",
    allowDropIn: false,
    startDate: "2026-01-10",
    endDate: "2026-01-11",
    instructorId: instructor._id,
    sessionIds: [],
    description: "Two days of breath, posture alignment, and meditation.",
    location: STUDIO,
    defaultPriceGbp: 18,
  });

  const base = new Date("2026-01-10T09:00:00"); // Sat 9am
  const sessions = [];
  for (let i = 0; i < 5; i++) {
    const start = new Date(base.getTime() + i * 2 * 60 * 60 * 1000); // every 2 hours
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    const s = await SessionModel.create({
      courseId: course._id,
      startDateTime: iso(start),
      endDateTime: iso(end),
      capacity: 20,
      bookedCount: 0,
      priceGbp: 18,
      location: STUDIO,
      description: `Workshop session ${i + 1} of 5`,
    });
    sessions.push(s);
  }
  await CourseModel.update(course._id, {
    sessionIds: sessions.map((s) => s._id),
  });
  return { course, sessions, instructor };
}

async function createWeeklyBlock() {
  const instructor = await UserModel.create({
    name: "Ben",
    email: "ben@yoga.local",
    role: "instructor",
  });
  const course = await CourseModel.create({
    title: "12‑Week Vinyasa Flow",
    level: "intermediate",
    type: "WEEKLY_BLOCK",
    allowDropIn: true,
    startDate: "2026-02-02",
    endDate: "2026-04-20",
    instructorId: instructor._id,
    sessionIds: [],
    description: "Progressive sequences building strength and flexibility.",
    location: STUDIO,
    defaultPriceGbp: 14,
  });

  const first = new Date("2026-02-02T18:30:00"); // Monday 6:30pm
  const sessions = [];
  for (let i = 0; i < 12; i++) {
    const start = new Date(first.getTime() + i * 7 * 24 * 60 * 60 * 1000);
    const end = new Date(start.getTime() + 75 * 60 * 1000);
    const s = await SessionModel.create({
      courseId: course._id,
      startDateTime: iso(start),
      endDateTime: iso(end),
      capacity: 18,
      bookedCount: 0,
      priceGbp: 14,
      location: STUDIO,
      description: `Week ${i + 1} — guided vinyasa`,
    });
    sessions.push(s);
  }
  await CourseModel.update(course._id, {
    sessionIds: sessions.map((s) => s._id),
  });
  return { course, sessions, instructor };
}

async function verifyAndReport() {
  const [users, courses, sessions, bookings] = await Promise.all([
    usersDb.count({}),
    coursesDb.count({}),
    sessionsDb.count({}),
    bookingsDb.count({}),
  ]);
  console.log("— Verification —");
  console.log("Users   :", users);
  console.log("Courses :", courses);
  console.log("Sessions:", sessions);
  console.log("Bookings:", bookings);
  if (courses === 0 || sessions === 0) {
    throw new Error("Seed finished but no courses/sessions were created.");
  }
}

async function run() {
  console.log("Initializing DB…");
  await initDb();

  console.log("Wiping existing data…");
  await wipeAll();

  console.log("Creating demo student…");
  const student = await ensureDemoStudent();

  console.log("Creating organiser…");
  const organiser = await ensureOrganiser();

  console.log("Creating weekend workshop…");
  const w = await createWeekendWorkshop();

  console.log("Creating weekly block…");
  const b = await createWeeklyBlock();

  await verifyAndReport();

  console.log("\n✅ Seed complete.");
  console.log("Student (fiona@student.local / fiona-demo-pass) :", student._id);
  console.log(
    "Organiser (organiser@studio.local / organiser-demo-pass) :",
    organiser._id
  );
  console.log(
    "Workshop course ID   :",
    w.course._id,
    "(sessions:",
    w.sessions.length + ")"
  );
  console.log(
    "Weekly block course ID:",
    b.course._id,
    "(sessions:",
    b.sessions.length + ")"
  );
}

run().catch((err) => {
  console.error("❌ Seed failed:", err?.stack || err);
  process.exit(1);
});
