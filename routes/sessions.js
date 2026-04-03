// routes/sessions.js
import { Router } from "express";
import { SessionModel } from "../models/sessionModel.js";
import { requireOrganiser } from "../middlewares/auth.js";
import { deleteSessionCascade } from "../services/organiserService.js";
import { CourseModel } from "../models/courseModel.js";

const router = Router();

router.post("/", requireOrganiser, async (req, res) => {
  const session = await SessionModel.create({ ...req.body, bookedCount: 0 });
  res.status(201).json({ session });
});

router.get("/by-course/:courseId", async (req, res) => {
  const sessions = await SessionModel.listByCourse(req.params.courseId);
  res.json({ sessions });
});

router.get("/:id", async (req, res) => {
  const session = await SessionModel.findById(req.params.id);
  if (!session) return res.status(404).json({ error: "Session not found" });
  res.json({ session });
});

router.put("/:id", requireOrganiser, async (req, res) => {
  const existing = await SessionModel.findById(req.params.id);
  if (!existing) return res.status(404).json({ error: "Session not found" });
  const session = await SessionModel.update(req.params.id, req.body);
  res.json({ session });
});

router.delete("/:id", requireOrganiser, async (req, res) => {
  const existing = await SessionModel.findById(req.params.id);
  if (!existing) return res.status(404).json({ error: "Session not found" });
  const courseId = existing.courseId;
  await deleteSessionCascade(req.params.id);
  const course = await CourseModel.findById(courseId);
  if (course?.sessionIds) {
    const ids = course.sessionIds.filter(
      (x) => String(x) !== String(req.params.id)
    );
    await CourseModel.update(courseId, { sessionIds: ids });
  }
  res.json({ ok: true });
});

export default router;
