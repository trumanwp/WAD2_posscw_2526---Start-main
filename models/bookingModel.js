// models/bookingModel.js
import { bookingsDb } from "./_db.js";

export const BookingModel = {
  async create(booking) {
    return bookingsDb.insert({
      ...booking,
      createdAt: new Date().toISOString(),
    });
  },
  async findById(id) {
    return bookingsDb.findOne({ _id: id });
  },
  async listByUser(userId) {
    return bookingsDb.find({ userId }).sort({ createdAt: -1 });
  },
  async listByCourse(courseId) {
    return bookingsDb.find({ courseId }).sort({ createdAt: -1 });
  },
  async listBySession(sessionId) {
    return bookingsDb
      .find({ sessionIds: sessionId, status: "CONFIRMED" })
      .sort({ createdAt: -1 });
  },
  async listBySessionForRoster(sessionId) {
    return bookingsDb
      .find({ sessionIds: sessionId, status: { $ne: "CANCELLED" } })
      .sort({ createdAt: -1 });
  },
  async findBySessionId(sessionId) {
    return bookingsDb.find({ sessionIds: sessionId });
  },
  async remove(id) {
    await bookingsDb.remove({ _id: id }, {});
    return { removed: true };
  },
  async cancel(id) {
    await bookingsDb.update({ _id: id }, { $set: { status: "CANCELLED" } });
    return this.findById(id);
  },
};
