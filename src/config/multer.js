import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import multer from "multer";

export const UPLOAD_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED_TYPES = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

export const multerConfig = {
    storage: multer.diskStorage({
        destination: UPLOAD_DIR,
        // Random name, so users can't overwrite each other's files
        filename: (req, file, cb) => cb(null, crypto.randomUUID() + ALLOWED_TYPES[file.mimetype]),
    }),
    fileFilter: (req, file, cb) => {
        if (ALLOWED_TYPES[file.mimetype]) return cb(null, true);
        const err = new Error("Only JPG, PNG or WEBP images are allowed.");
        err.statusCode = 400;
        return cb(err);
    },
    limits: { fileSize: 2 * 1024 * 1024, files: 1 },
};