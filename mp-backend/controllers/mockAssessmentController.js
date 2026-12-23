import { callMLService } from "../services/mlService.js";
import AssessmentResult from "../models/AssessmentResult.js";
import AssessmentSession from "../models/AssessmentSession.js";
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";

/**
 * POST /api/assessment/generate
 * Stores canonical answers server-side in AssessmentSession and returns
 * sanitized questions (no answers or explanations leaked to the client).
 */
export const generateAssessment = asyncHandler(async (req, res) => {
  const {
    topic,
    num_questions = 10,
    time_per_question = 30,
    tf_ratio = 0.3,
  } = req.body;

  if (!topic) throw new AppError("topic is required", 400);

  const data = await callMLService("assessment/generate", {
    topic,
    num_questions,
    time_per_question,
    tf_ratio,
  }, req.user._id);

  const rawQuestions = data.questions || [];

  const session = await AssessmentSession.create({
    user: req.user._id,
    topic: data.topic || topic,
    timePerQuestion: data.time_per_question || time_per_question,
    questions: rawQuestions.map((q, idx) => ({
      id: q.id ?? idx + 1,
      type: q.type || "mcq",
      question: q.question,
      correctAnswer: q.answer || "",
      explanation: q.explanation || "",
    })),
  });

  // Strip answer & explanation before returning to the browser
  const sanitizedQuestions = rawQuestions.map(({ answer, explanation, ...rest }, idx) => ({
    ...rest,
    id: rest.id ?? idx + 1,
  }));

  res.status(200).json({
    sessionId: session._id,
    topic: session.topic,
    total_questions: data.total_questions ?? sanitizedQuestions.length,
    time_per_question: session.timePerQuestion,
    mcq_count: data.mcq_count,
    tf_count: data.tf_count,
    questions: sanitizedQuestions,
  });
});

/**
 * POST /api/assessment/submit
 * Strictly grades against the server-stored AssessmentSession answer key
 * so clients cannot forge `correct_answer`.
 */
export const submitAssessment = asyncHandler(async (req, res) => {
  const { sessionId, topic, responses, total_time_taken = 0 } = req.body;

  if (!topic || !Array.isArray(responses)) {
    throw new AppError("topic and responses are required", 400);
  }
  if (!sessionId) {
    throw new AppError("Assessment session expired or missing. Please start a new test.", 400);
  }

  const session = await AssessmentSession.findById(sessionId);
  if (!session) {
    throw new AppError("Assessment session not found or expired", 404);
  }
  if (session.user.toString() !== req.user._id.toString()) {
    throw new AppError("Not authorized to submit this assessment", 403);
  }
  if (session.submitted) {
    throw new AppError("This assessment has already been submitted", 409);
  }

  const byId = new Map(session.questions.map((q) => [q.id, q]));
  const byText = new Map(session.questions.map((q) => [q.question, q]));

  const verifiedResponses = session.questions.map((canonical) => {
    const match =
      responses.find((r) => r.id !== undefined && byId.get(r.id)?.id === canonical.id) ||
      responses.find((r) => r.question === canonical.question && byText.has(r.question));

    return {
      question: canonical.question,
      type: canonical.type,
      selected_option: match?.selected_option || "",
      correct_answer: canonical.correctAnswer,
      explanation: canonical.explanation || "",
      time_taken: Number(match?.time_taken) || 0,
      timed_out: match ? Boolean(match.timed_out) : true,
    };
  });

  const data = await callMLService("assessment/evaluate", {
    topic: session.topic,
    responses: verifiedResponses,
    total_time_taken,
  }, req.user._id);

  session.submitted = true;
  await session.save();

  const saved = await AssessmentResult.create({
    user: req.user._id,
    topic: data.topic,
    totalQuestions: data.total_questions,
    correct: data.correct,
    wrong: data.wrong,
    scorePercent: data.score_percent,
    grade: data.grade,
    gradeLabel: data.grade_label,
    mcqTotal: data.mcq_total,
    mcqCorrect: data.mcq_correct,
    tfTotal: data.tf_total,
    tfCorrect: data.tf_correct,
    totalTimeTaken: data.total_time_taken,
    results: data.results,
  });

  res.status(200).json({ ...data, _id: saved._id, createdAt: saved.createdAt });
});

export const getAssessmentHistory = asyncHandler(async (req, res) => {
  const history = await AssessmentResult.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .select(
      "topic totalQuestions correct wrong scorePercent grade gradeLabel mcqTotal mcqCorrect tfTotal tfCorrect totalTimeTaken createdAt"
    )
    .limit(50);

  res.status(200).json(history);
});

export const getAssessmentById = asyncHandler(async (req, res) => {
  const result = await AssessmentResult.findById(req.params.id);
  if (!result) throw new AppError("Assessment not found", 404);

  if (!result.user || result.user.toString() !== req.user._id.toString()) {
    throw new AppError("Not authorized to view this assessment", 403);
  }

  res.status(200).json(result);
});
