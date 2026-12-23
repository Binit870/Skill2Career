import mongoose from "mongoose";

const assessmentSessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    topic: { type: String, required: true },
    timePerQuestion: { type: Number, default: 30 },
    questions: [
      {
        id: { type: Number, required: true },
        type: { type: String, enum: ["mcq", "truefalse"], default: "mcq" },
        question: { type: String, required: true },
        correctAnswer: { type: String, required: true },
        explanation: { type: String, default: "" },
      },
    ],
    submitted: { type: Boolean, default: false },
    createdAt: {
      type: Date,
      default: Date.now,
      expires: 60 * 60 * 3, // Auto-clean unused sessions after 3 hours
    },
  },
  { versionKey: false }
);

export default mongoose.model("AssessmentSession", assessmentSessionSchema);
