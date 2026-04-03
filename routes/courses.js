// routes/courses.js
import { Router } from "express";
import { CourseModel } from "../models/courseModel.js";
import { SessionModel } from "../models/sessionModel.js";
import { requireOrganiser } from "../middlewares/auth.js";
import { deleteCourseCascade } from "../services/organiserService.js";

const router = Router();

router.get("/", async (req, res) => {
  const courses = await CourseModel.list();
  res.json({ courses });
});

router.post("/", requireOrganiser, async (req, res) => {
  const course = await CourseModel.create({
    ...req.body,
    sessionIds: req.body.sessionIds || [],
  });
  res.status(201).json({ course });
});

router.get("/:id", async (req, res) => {
  const course = await CourseModel.findById(req.params.id);
  if (!course) return res.status(404).json({ error: "Course not found" });
  const sessions = await SessionModel.listByCourse(course._id);
  res.json({ course, sessions });
});

router.put("/:id", requireOrganiser, async (req, res) => {
  const existing = await CourseModel.findById(req.params.id);
  if (!existing) return res.status(404).json({ error: "Course not found" });
  const course = await CourseModel.update(req.params.id, req.body);
  res.json({ course });
});

router.delete("/:id", requireOrganiser, async (req, res) => {
  const existing = await CourseModel.findById(req.params.id);
  if (!existing) return res.status(404).json({ error: "Course not found" });
  await deleteCourseCascade(req.params.id);
  res.json({ ok: true });
});

export default router;
