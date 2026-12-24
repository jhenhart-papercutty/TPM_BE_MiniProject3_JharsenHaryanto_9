import express from "express";
import AuthController from "../controllers/authController.js";
import { Authenticate } from "../middlewares/authMiddleware.js";
import { AuthRateLimiter } from "../middlewares/rateLimiter.js";
import { ValidateLogin, ValidateRegister } from "../middlewares/validator.js";
import { UploadAvatar } from "../middlewares/upload.js";

const router = express.Router();

router.post("/register", AuthRateLimiter, ValidateRegister, AuthController.Register);
router.post("/login", AuthRateLimiter, ValidateLogin, AuthController.Login);
router.get("/me", Authenticate, AuthController.Me);
router.put("/avatar", Authenticate, UploadAvatar, AuthController.UpdateAvatar);

export default router;
