import { Router } from "express";
import { requireOrganiser } from "../middlewares/auth.js";
import * as c from "../controllers/organiserController.js";

const router = Router();
router.use(requireOrganiser);

router.get("/", c.dashboard);
router.get("/courses/new", c.newCourseForm);
router.post("/courses", c.createCourse);
router.get("/courses/:id", c.manageCourse);
router.get("/courses/:id/edit", c.editCourseForm);
router.post("/courses/:id", c.updateCourse);
router.post("/courses/:id/delete", c.removeCourse);

router.get("/courses/:courseId/sessions/new", c.newSessionForm);
router.post("/sessions", c.createSession);
router.get("/sessions/:id/edit", c.editSessionForm);
router.post("/sessions/:id", c.updateSession);
router.post("/sessions/:id/delete", c.removeSession);
router.get("/sessions/:id/roster", c.roster);

router.get("/users", c.usersPage);
router.post("/users", c.createUser);
router.post("/users/:id/role", c.setUserRole);
router.post("/users/:id/delete", c.removeUser);

export default router;
