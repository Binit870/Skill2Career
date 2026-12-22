import express from "express";
import { submitContact } from "../controllers/contactController.js";
import { authLimiter } from "../middlewares/rateLimiter.js";

const router = express.Router();

// Rate-limit contact submissions to prevent spam abuse
router.post("/", authLimiter, submitContact);

export default router;
