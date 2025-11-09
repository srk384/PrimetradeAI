import express from "express";
import { register, login } from "../controllers/auth.controller.js";

const router = express.Router();

// Register user
router.post("/register", register);

// Login user
router.post("/login", login);


export default router;