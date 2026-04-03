// models/_db.js
import Datastore from "nedb-promises";
import path from "path";
import { fileURLToPath } from "url";
import { promises as fs } from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Always resolve relative to this file so seeding and server hit the SAME files
const dbDir = path.join(__dirname, "../db");

const storeOpts = (basename) =>
  process.env.NODE_ENV === "test"
    ? { inMemoryOnly: true }
    : { filename: path.join(dbDir, `${basename}.db`), autoload: true };

export const usersDb = Datastore.create(storeOpts("users"));
export const coursesDb = Datastore.create(storeOpts("courses"));
export const sessionsDb = Datastore.create(storeOpts("sessions"));
export const bookingsDb = Datastore.create(storeOpts("bookings"));

// Call this once at startup (server + seed)
export async function initDb() {
  if (process.env.NODE_ENV !== "test") {
    await fs.mkdir(dbDir, { recursive: true });
  }
  // Ensure helpful indexes are ready before we insert
  await usersDb.ensureIndex({ fieldName: "email", unique: true });
  await sessionsDb.ensureIndex({ fieldName: "courseId" });
}
