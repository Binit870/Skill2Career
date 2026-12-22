import mongoose from "mongoose";

const mockInterviewSessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    role: { type: String, required: true },
    difficulty: { type: String, default: "medium" },
    source: { type: String, enum: ["role", "resume"], default: "role" },
    items: [
      {
        question: { type: String, required: true },
        idealAnswer: { type: String, default: "" },
      },
    ],
    extractedSummary: { type: mongoose.Schema.Types.Mixed, default: {} },
    evaluated: { type: Boolean, default: false },
    createdAt: {
      type: Date,
      default: Date.now,
      expires: 60 * 60 * 3, // Auto-expire after 3 hours
    },
  },
  { versionKey: false }
);

export default mongoose.model("MockInterviewSession", mockInterviewSessionSchema);
