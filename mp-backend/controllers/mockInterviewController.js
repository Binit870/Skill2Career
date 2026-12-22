import axios from "axios";
import FormData from "form-data";
import { callMLService } from "../services/mlService.js";
import MockInterview from "../models/MockInterview.js";
import MockInterviewSession from "../models/MockInterviewSession.js";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";

export const generateQuestions = asyncHandler(async (req, res) => {
  const { role, difficulty = "medium", num_questions = 8 } = req.body;

  if (!role) throw new AppError("role is required", 400);

  const data = await callMLService("generate", { role, difficulty }, req.user._id);
  const rawQuestions = data.questions || [];
  const rawIdealAnswers = data.ideal_answers || [];
  const count = Math.max(3, Math.min(12, parseInt(num_questions, 10) || rawQuestions.length || 8));

  const items = rawQuestions.slice(0, count).map((q, idx) => ({
    question: q,
    idealAnswer: rawIdealAnswers[idx] || "",
  }));

  const session = await MockInterviewSession.create({
    user: req.user._id,
    role,
    difficulty,
    source: "role",
    items,
  });

  // Never expose ideal_answers to the client before evaluation
  res.status(200).json({
    sessionId: session._id,
    role,
    difficulty,
    source: "role",
    questions: items.map((i) => i.question),
  });
});

export const generateFromResume = asyncHandler(async (req, res) => {
  const {
    role = "Software Developer",
    difficulty = "medium",
    num_questions = "8",
    useProfileResume,
  } = req.body || {};

  let fileBuffer = null;
  let filename = "resume.pdf";
  let contentType = "application/pdf";

  if (req.file) {
    fileBuffer = req.file.buffer;
    filename = req.file.originalname || "resume.pdf";
    contentType = req.file.mimetype || "application/pdf";
  } else if (useProfileResume === "true" || useProfileResume === true) {
    const user = await User.findById(req.user._id).select("resume").lean();
    if (!user?.resume) {
      throw new AppError("No profile resume found. Please upload a PDF resume here first.", 400);
    }
    try {
      const pdfRes = await axios.get(user.resume, { responseType: "arraybuffer", timeout: 20000 });
      fileBuffer = Buffer.from(pdfRes.data);
    } catch {
      throw new AppError("Could not download your saved profile resume. Please upload the PDF directly.", 502);
    }
  } else {
    throw new AppError("Please upload a PDF resume or choose your saved profile resume.", 400);
  }

  const formData = new FormData();
  formData.append("file", fileBuffer, { filename, contentType });
  formData.append("role", role);
  formData.append("difficulty", difficulty);
  formData.append("num_questions", String(num_questions));

  let mlRes;
  try {
    mlRes = await axios.post(
      `${process.env.ML_SERVICE_URL || "http://localhost:8000"}/interview/from-resume`,
      formData,
      {
        headers: {
          ...formData.getHeaders(),
          "X-Internal-Api-Key": process.env.ML_INTERNAL_API_KEY,
          "X-User-Id": req.user._id.toString(),
        },
        timeout: 60000,
      }
    );
  } catch (err) {
    const mlStatus = err.response?.status;
    const mlDetail = err.response?.data?.detail;
    console.error("ML service /interview/from-resume failed:", mlStatus || "", mlDetail || err.message);
    if (mlStatus && mlStatus >= 400 && mlStatus < 500 && mlDetail) {
      throw new AppError(mlDetail, mlStatus);
    }
    throw new AppError("Could not generate resume-based questions right now. Please try again shortly.", 502);
  }

  const data = mlRes.data;
  const rawQuestions = data.questions || [];
  const rawIdealAnswers = data.ideal_answers || [];
  const items = rawQuestions.map((q, idx) => ({
    question: q,
    idealAnswer: rawIdealAnswers[idx] || "",
  }));

  const session = await MockInterviewSession.create({
    user: req.user._id,
    role: data.role || role,
    difficulty: data.difficulty || difficulty,
    source: "resume",
    items,
    extractedSummary: data.extracted_summary || {},
  });

  res.status(200).json({
    sessionId: session._id,
    role: session.role,
    difficulty: session.difficulty,
    source: "resume",
    questions: items.map((i) => i.question),
    extractedSummary: data.extracted_summary || {},
  });
});

export const evaluateInterview = asyncHandler(async (req, res) => {
  const { sessionId, role, difficulty = "medium", responses } = req.body;

  if (!role || !Array.isArray(responses)) {
    throw new AppError("role and responses are required", 400);
  }

  let idealMap = new Map();
  let session = null;
  if (sessionId) {
    session = await MockInterviewSession.findById(sessionId);
    if (session && session.user.toString() === req.user._id.toString()) {
      session.items.forEach((item) => {
        idealMap.set(item.question.trim().toLowerCase(), item.idealAnswer || "");
      });
    }
  }

  const enrichedResponses = responses.map((r) => ({
    question: r.question,
    student_answer: r.student_answer || "",
    ideal_answer: idealMap.get((r.question || "").trim().toLowerCase()) || undefined,
  }));

  const data = await callMLService("evaluate", { role, responses: enrichedResponses }, req.user._id);

  if (session && session.user.toString() === req.user._id.toString()) {
    session.evaluated = true;
    await session.save();
  }

  const saved = await MockInterview.create({
    user: req.user._id,
    role,
    difficulty,
    responses,
    overallScore: data.overall_score || 0,
    results: data.results || [],
  });

  res.status(200).json({ ...data, _id: saved._id, createdAt: saved.createdAt });
});

export const getInterviewHistory = asyncHandler(async (req, res) => {
  const history = await MockInterview.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .select("role difficulty overallScore results createdAt")
    .limit(30);

  res.status(200).json({ success: true, count: history.length, data: history });
});
