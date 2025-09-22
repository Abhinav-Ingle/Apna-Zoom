import express from "express";
import { register, login, getUserHistory, addToHistory } from "../controllers/user.controller.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/history", getUserHistory);
router.post("/history", addToHistory);

export default router;
