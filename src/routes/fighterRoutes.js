import express from "express";
import fighterController from "../controllers/fighterController.js";
import { ValidateFighter } from "../middlewares/validator.js";
import { Authenticate } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/", fighterController.GetAll);
router.get("/:id", fighterController.GetById);
router.post("/", Authenticate, ValidateFighter, fighterController.Create);
router.put("/:id", Authenticate, ValidateFighter, fighterController.Update);
router.delete("/:id", Authenticate, fighterController.Delete);

export default router;