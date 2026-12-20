import express from "express";
import authRoutes from "./authRoutes.js";
import fighterRoutes from "./fighterRoutes.js";
import fighterTypeRoutes from "../routes/fighterTypeRoutes.js";

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/fighters", fighterRoutes);
router.use("/types", fighterTypeRoutes);

export default router;