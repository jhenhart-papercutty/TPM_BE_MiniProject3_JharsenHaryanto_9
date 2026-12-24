import express from "express";
import cors from "cors";
import apiRoutes from "./src/routes/index.js";
import { ErrorHandler } from "./src/middlewares/errorHandler.js";
import { UPLOAD_DIR } from "./src/config/multer.js";

const app = express();

// Global middleware (disregard any specific route cause...)
app.use(cors());
app.use(express.json());

app.use("/uploads", express.static(UPLOAD_DIR));

// API routing is here
app.use("/api", apiRoutes);
app.use((req, res) => {
    res.status(404).json({ success: false, message: "Route not found." });
}); // Routes other unknown addresses into a JSON warning

// Global middleware for final error catching
app.use(ErrorHandler);

export default app;