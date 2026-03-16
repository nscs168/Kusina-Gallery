import express from "express";
import PantryController from "./pantry.controller.js";

const router = express.Router();

router.get("/", PantryController.apiGetPantry);
router.post("/", PantryController.apiAddPantryItem);
router.delete("/", PantryController.apiRemovePantryItem);

export default router;
