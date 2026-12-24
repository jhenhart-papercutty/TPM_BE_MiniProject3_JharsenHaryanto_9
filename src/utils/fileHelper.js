import fs from "node:fs/promises";
import path from "node:path";
import { UPLOAD_DIR } from "../config/multer.js";

export const DeleteUpload = async (filename) => {
    if (!filename) return;
    try {
        await fs.unlink(path.join(UPLOAD_DIR, path.basename(filename)));
    } catch (error) {
        if (error.code !== "ENOENT") console.error(error);
    }
};