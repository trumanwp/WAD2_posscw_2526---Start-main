import { CourseModel } from "../models/courseModel.js";
import { SessionModel } from "../models/sessionModel.js";
import { BookingModel } from "../models/bookingModel.js";

async function removeBookingAdjustingCounts(booking) {
  if (!booking) return;
  if (booking.status === "CONFIRMED") {
    for (const sid of booking.sessionIds || []) {
      await SessionModel.incrementBookedCount(sid, -1);
    }
  }
  await BookingModel.remove(booking._id);
}

export async function deleteCourseCascade(courseId) {
  const bookings = await BookingModel.listByCourse(courseId);
  for (const b of bookings) {
    await removeBookingAdjustingCounts(b);
  }
  const sessions = await SessionModel.listByCourse(courseId);
  for (const s of sessions) {
    await SessionModel.remove(s._id);
  }
  await CourseModel.remove(courseId);
}

export async function deleteSessionCascade(sessionId) {
  const session = await SessionModel.findById(sessionId);
  if (!session) throw new Error("Session not found");
  const bookings = await BookingModel.findBySessionId(sessionId);
  for (const b of bookings) {
    await removeBookingAdjustingCounts(b);
  }
  await SessionModel.remove(sessionId);
}
