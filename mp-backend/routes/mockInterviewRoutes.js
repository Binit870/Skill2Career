import express from "express";
import {
  generateQuestions,
  generateFromResume,
  evaluateInterview,
  getInterviewHistory,
} from "../controllers/mockInterviewController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { mlLimiter } from "../middlewares/rateLimiter.js";
import upload from "../middlewares/uploadMiddleware.js";

const router = express.Router();

router.post("/generate", protect, mlLimiter, generateQuestions);
router.post("/generate-from-resume", protect, mlLimiter, upload.single("resume"), generateFromResume);
router.post("/evaluate", protect, mlLimiter, evaluateInterview);
router.get("/history", protect, getInterviewHistory);

export default router;
