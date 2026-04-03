import { CourseModel } from "../models/courseModel.js";
import { SessionModel } from "../models/sessionModel.js";
import { BookingModel } from "../models/bookingModel.js";
import { UserModel } from "../models/userModel.js";
import { hashPassword } from "../utils/auth.js";
import {
  deleteCourseCascade,
  deleteSessionCascade,
} from "../services/organiserService.js";

const fmt = (iso) =>
  iso
    ? new Date(iso).toLocaleString("en-GB", {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

export const dashboard = async (req, res, next) => {
  try {
    const courses = await CourseModel.list();
    const rows = await Promise.all(
      courses.map(async (c) => {
        const sessions = await SessionModel.listByCourse(c._id);
        return {
          id: c._id,
          title: c.title,
          type: c.type,
          sessionsCount: sessions.length,
        };
      })
    );
    res.render("organiser/dashboard", {
      title: "Organiser",
      courses: rows,
    });
  } catch (err) {
    next(err);
  }
};

export const newCourseForm = async (req, res, next) => {
  try {
    const base = {
      title: "",
      level: "beginner",
      type: "WEEKLY_BLOCK",
      allowDropIn: true,
      startDate: "",
      endDate: "",
      instructorId: "",
      description: "",
      location: "",
      defaultPriceGbp: "",
    };
    const instructors = await instructorsWithSelection("");
    res.render("organiser/course_form", {
      title: "New course",
      action: "/organiser/courses",
      course: decorateCourseForForm(base),
      instructors,
    });
  } catch (err) {
    next(err);
  }
};

function decorateCourseForForm(course) {
  return {
    ...course,
    levelBeginner: course.level === "beginner",
    levelIntermediate: course.level === "intermediate",
    levelAdvanced: course.level === "advanced",
    typeWeekly: course.type === "WEEKLY_BLOCK",
    typeWeekend: course.type === "WEEKEND_WORKSHOP",
  };
}

async function instructorsWithSelection(selectedId) {
  const users = await UserModel.list();
  return users
    .filter((u) => u.role === "instructor" || u.role === "organiser")
    .map((u) => ({
      id: u._id,
      name: u.name,
      email: u.email,
      selected: Boolean(selectedId && u._id === selectedId),
    }));
}

export const createCourse = async (req, res, next) => {
  try {
    const body = req.body;
    const course = await CourseModel.create({
      title: String(body.title || "").trim(),
      level: String(body.level || "beginner"),
      type: String(body.type || "WEEKLY_BLOCK"),
      allowDropIn: body.allowDropIn === "on" || body.allowDropIn === "true",
      startDate: String(body.startDate || "").trim() || undefined,
      endDate: String(body.endDate || "").trim() || undefined,
      instructorId: body.instructorId || undefined,
      sessionIds: [],
      description: String(body.description || "").trim(),
      location: String(body.location || "").trim(),
      defaultPriceGbp: parseFloat(body.defaultPriceGbp) || 0,
    });
    res.redirect(`/organiser/courses/${course._id}`);
  } catch (err) {
    next(err);
  }
};

export const manageCourse = async (req, res, next) => {
  try {
    const course = await CourseModel.findById(req.params.id);
    if (!course)
      return res
        .status(404)
        .render("error", { title: "Not found", message: "Course not found" });
    const sessions = await SessionModel.listByCourse(course._id);
    const instructor = course.instructorId
      ? await UserModel.findById(course.instructorId)
      : null;
    const rows = sessions.map((s) => ({
      id: s._id,
      start: fmt(s.startDateTime),
      end: fmt(s.endDateTime),
      capacity: s.capacity,
      booked: s.bookedCount ?? 0,
    }));
    res.render("organiser/course_manage", {
      title: course.title,
      course: {
        id: course._id,
        title: course.title,
        type: course.type,
        level: course.level,
        description: course.description,
        location: course.location || "",
        defaultPriceGbp: course.defaultPriceGbp ?? 0,
        instructorName: instructor?.name || "—",
      },
      sessions: rows,
    });
  } catch (err) {
    next(err);
  }
};

export const editCourseForm = async (req, res, next) => {
  try {
    const course = await CourseModel.findById(req.params.id);
    if (!course)
      return res
        .status(404)
        .render("error", { title: "Not found", message: "Course not found" });
    const instructors = await instructorsWithSelection(course.instructorId);
    res.render("organiser/course_form", {
      title: `Edit · ${course.title}`,
      action: `/organiser/courses/${course._id}`,
      course: decorateCourseForForm({
        title: course.title,
        level: course.level,
        type: course.type,
        allowDropIn: course.allowDropIn,
        startDate: course.startDate || "",
        endDate: course.endDate || "",
        instructorId: course.instructorId || "",
        description: course.description || "",
        location: course.location || "",
        defaultPriceGbp: course.defaultPriceGbp ?? "",
      }),
      instructors,
    });
  } catch (err) {
    next(err);
  }
};

export const updateCourse = async (req, res, next) => {
  try {
    const id = req.params.id;
    const body = req.body;
    await CourseModel.update(id, {
      title: String(body.title || "").trim(),
      level: String(body.level || "beginner"),
      type: String(body.type || "WEEKLY_BLOCK"),
      allowDropIn: body.allowDropIn === "on" || body.allowDropIn === "true",
      startDate: String(body.startDate || "").trim() || undefined,
      endDate: String(body.endDate || "").trim() || undefined,
      instructorId: body.instructorId || undefined,
      description: String(body.description || "").trim(),
      location: String(body.location || "").trim(),
      defaultPriceGbp: parseFloat(body.defaultPriceGbp) || 0,
    });
    res.redirect(`/organiser/courses/${id}`);
  } catch (err) {
    next(err);
  }
};

export const removeCourse = async (req, res, next) => {
  try {
    await deleteCourseCascade(req.params.id);
    res.redirect("/organiser");
  } catch (err) {
    next(err);
  }
};

export const newSessionForm = async (req, res, next) => {
  try {
    const course = await CourseModel.findById(req.params.courseId);
    if (!course)
      return res
        .status(404)
        .render("error", { title: "Not found", message: "Course not found" });
    res.render("organiser/session_form", {
      title: `New class · ${course.title}`,
      action: "/organiser/sessions",
      course: { id: course._id, title: course.title },
      session: {
        startDateTime: "",
        endDateTime: "",
        capacity: 18,
        priceGbp: course.defaultPriceGbp ?? "",
        location: course.location || "",
        description: "",
      },
    });
  } catch (err) {
    next(err);
  }
};

export const createSession = async (req, res, next) => {
  try {
    const body = req.body;
    const courseId = body.courseId;
    const session = await SessionModel.create({
      courseId,
      startDateTime: new Date(body.startDateTime).toISOString(),
      endDateTime: new Date(body.endDateTime).toISOString(),
      capacity: parseInt(body.capacity, 10) || 0,
      bookedCount: 0,
      priceGbp: parseFloat(body.priceGbp) || 0,
      location: String(body.location || "").trim(),
      description: String(body.description || "").trim(),
    });
    const course = await CourseModel.findById(courseId);
    const ids = [...(course.sessionIds || []), session._id];
    await CourseModel.update(courseId, { sessionIds: ids });
    res.redirect(`/organiser/courses/${courseId}`);
  } catch (err) {
    next(err);
  }
};

export const editSessionForm = async (req, res, next) => {
  try {
    const session = await SessionModel.findById(req.params.id);
    if (!session)
      return res
        .status(404)
        .render("error", { title: "Not found", message: "Class not found" });
    const course = await CourseModel.findById(session.courseId);
    res.render("organiser/session_form", {
      title: `Edit class`,
      action: `/organiser/sessions/${session._id}`,
      course: { id: course._id, title: course.title },
      session: {
        id: session._id,
        startDateTime: session.startDateTime.slice(0, 16),
        endDateTime: session.endDateTime.slice(0, 16),
        capacity: session.capacity,
        priceGbp: session.priceGbp ?? "",
        location: session.location || "",
        description: session.description || "",
      },
    });
  } catch (err) {
    next(err);
  }
};

export const updateSession = async (req, res, next) => {
  try {
    const id = req.params.id;
    const body = req.body;
    const session = await SessionModel.findById(id);
    if (!session)
      return res
        .status(404)
        .render("error", { title: "Not found", message: "Class not found" });
    await SessionModel.update(id, {
      startDateTime: new Date(body.startDateTime).toISOString(),
      endDateTime: new Date(body.endDateTime).toISOString(),
      capacity: parseInt(body.capacity, 10) || 0,
      priceGbp: parseFloat(body.priceGbp) || 0,
      location: String(body.location || "").trim(),
      description: String(body.description || "").trim(),
    });
    res.redirect(`/organiser/courses/${session.courseId}`);
  } catch (err) {
    next(err);
  }
};

export const removeSession = async (req, res, next) => {
  try {
    const session = await SessionModel.findById(req.params.id);
    if (!session)
      return res
        .status(404)
        .render("error", { title: "Not found", message: "Class not found" });
    const courseId = session.courseId;
    await deleteSessionCascade(req.params.id);
    const course = await CourseModel.findById(courseId);
    if (course?.sessionIds) {
      const ids = course.sessionIds.filter(
        (x) => String(x) !== String(req.params.id)
      );
      await CourseModel.update(courseId, { sessionIds: ids });
    }
    res.redirect(`/organiser/courses/${courseId}`);
  } catch (err) {
    next(err);
  }
};

export const roster = async (req, res, next) => {
  try {
    const session = await SessionModel.findById(req.params.id);
    if (!session)
      return res
        .status(404)
        .render("error", { title: "Not found", message: "Class not found" });
    const course = await CourseModel.findById(session.courseId);
    const bookings = await BookingModel.listBySessionForRoster(session._id);
    const participants = [];
    for (const b of bookings) {
      const u = await UserModel.findById(b.userId);
      participants.push({
        name: u?.name || "Unknown",
        email: u?.email || "",
        bookingType: b.type,
        status: b.status,
      });
    }
    res.render("organiser/roster", {
      title: `Class list · ${fmt(session.startDateTime)}`,
      course: { id: course._id, title: course.title },
      session: {
        id: session._id,
        start: fmt(session.startDateTime),
        end: fmt(session.endDateTime),
        location: session.location || course.location || "",
      },
      participants,
    });
  } catch (err) {
    next(err);
  }
};

export const usersPage = async (req, res, next) => {
  try {
    const users = await UserModel.list();
    const rows = users.map((u) => ({
      id: u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      isSelf: u._id === req.user._id,
      roleStudent: u.role === "student",
      roleInstructor: u.role === "instructor",
      roleOrganiser: u.role === "organiser",
    }));
    let queryErr = null;
    if (req.query.err === "1") queryErr = "Please provide name, email, and a password (8+ characters).";
    if (req.query.err === "2") queryErr = "That email is already registered.";
    if (req.query.err === "self") queryErr = "You cannot change or remove your own account here.";
    res.render("organiser/users", {
      title: "Users & organisers",
      users: rows,
      queryErr,
    });
  } catch (err) {
    next(err);
  }
};

export const createUser = async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const role = String(req.body.role || "organiser");
    if (!name || !email || password.length < 8) {
      return res.redirect("/organiser/users?err=1");
    }
    const existing = await UserModel.findByEmail(email);
    if (existing) return res.redirect("/organiser/users?err=2");
    await UserModel.create({
      name,
      email,
      role: role === "instructor" ? "instructor" : "organiser",
      passwordHash: hashPassword(password),
    });
    res.redirect("/organiser/users");
  } catch (err) {
    next(err);
  }
};

export const setUserRole = async (req, res, next) => {
  try {
    const id = req.params.id;
    if (id === req.user._id) {
      return res.redirect("/organiser/users?err=self");
    }
    const role = String(req.body.role || "student");
    const allowed = ["student", "instructor", "organiser"];
    if (!allowed.includes(role)) return res.redirect("/organiser/users");
    await UserModel.update(id, { role });
    res.redirect("/organiser/users");
  } catch (err) {
    next(err);
  }
};

export const removeUser = async (req, res, next) => {
  try {
    const id = req.params.id;
    if (id === req.user._id) {
      return res.redirect("/organiser/users?err=self");
    }
    await UserModel.remove(id);
    res.redirect("/organiser/users");
  } catch (err) {
    next(err);
  }
};
