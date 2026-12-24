import multer from "multer";
import { multerConfig } from "../config/multer.js";

export const UploadAvatar = multer(multerConfig).single("avatar");