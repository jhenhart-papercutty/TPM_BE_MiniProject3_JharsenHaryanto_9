import express from "express";
import FighterTypeController from "../controllers/fighterTypeController.js";
import { ValidateFighterType } from "../middlewares/validator.js";
import { Authenticate, RequireAdmin } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/", FighterTypeController.GetAll);
router.get("/:id", FighterTypeController.GetById);
router.post("/", Authenticate, RequireAdmin, ValidateFighterType, FighterTypeController.Create);
router.put("/:id", Authenticate, RequireAdmin, ValidateFighterType, FighterTypeController.Update);
router.delete("/:id", Authenticate, RequireAdmin, FighterTypeController.Delete);

export default router;