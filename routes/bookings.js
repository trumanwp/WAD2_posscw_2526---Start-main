// routes/bookings.js
import { Router } from "express";
import {
  bookCourse,
  bookSession,
  cancelBooking,
} from "../controllers/bookingController.js";
import { requireAuth, requireStudentBooking } from "../middlewares/auth.js";

const router = Router();

router.post("/course", requireAuth, requireStudentBooking, bookCourse);
router.post("/session", requireAuth, requireStudentBooking, bookSession);
router.delete("/:bookingId", requireAuth, cancelBooking);

export default router;
