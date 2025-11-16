import express from "express";
import {
  register,
  login,
  logout,
  getProfile,
  ChangePassword,
  ChangeAvatar,
  toggleTwoFactor,
} from "../controllers/auth-controller";
import { AuthMiddleware } from "../middlewares/auth-middleware";
import upload from "../middlewares/multer-middleware";
import { loginLimiter } from "../middlewares/security/rate-limit";
import { validate } from "../middlewares/validate";
import {
  registerValidator,
  loginValidator,
} from "../validators/auth-validator";
import { verifyRecaptcha } from "../middlewares/security/verifyRecaptcha";

const router = express.Router();

// REGISTER
router.post(
  "/register",
  verifyRecaptcha,
  registerValidator,
  validate,
  register
);

// LOGIN
router.post(
  "/login",
  loginLimiter,
  verifyRecaptcha,
  loginValidator,
  validate,
  login
);

// PROFILE
router.get("/profile", AuthMiddleware, getProfile);

// CHANGE PASSWORD
router.post("/change-password", AuthMiddleware, ChangePassword);

// CHANGE AVATAR
router.post(
  "/change-avatar",
  AuthMiddleware,
  upload.array("images", 1),
  ChangeAvatar
);

// LOGOUT
router.post("/logout", logout);

// TWO FACTOR
router.post("/two-factor", AuthMiddleware, toggleTwoFactor);

export default router;
