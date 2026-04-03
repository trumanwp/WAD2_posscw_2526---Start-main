import { Router } from "express";
import {
  getLoginPage,
  postLogin,
  getRegisterPage,
  postRegister,
  postLogout,
} from "../controllers/authController.js";

const router = Router();

router.get("/login", getLoginPage);
router.post("/login", postLogin);
router.get("/register", getRegisterPage);
router.post("/register", postRegister);
router.post("/logout", postLogout);

export default router;
