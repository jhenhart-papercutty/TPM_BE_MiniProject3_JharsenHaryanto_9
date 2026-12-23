import express from "express";
import FighterTypeController from "../controllers/fighterTypeController.js";
import { ValidateFighterType } from "../middlewares/validator.js";
import { Authenticate } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/", FighterTypeController.GetAll);
router.get("/:id", FighterTypeController.GetById);
router.post("/", Authenticate, ValidateFighterType, FighterTypeController.Create);
router.put("/:id", Authenticate, ValidateFighterType, FighterTypeController.Update);
router.delete("/:id", Authenticate, FighterTypeController.Delete);

export default router;