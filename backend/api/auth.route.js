import express from "express";
import AuthController from "./auth.controller.js";

const router = express.Router();

router.post("/signup", AuthController.apiSignup);
router.post("/login", AuthController.apiLogin);

export default router;
