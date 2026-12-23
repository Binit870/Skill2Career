import mongoose from "mongoose";

const mockInterviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    role: { type: String, required: true, trim: true },
    difficulty: { type: String, default: "medium" },
    responses: { type: Array, default: [] },
    results: { type: Array, default: [] },
    overallScore: { type: Number, default: 0 },
  },
  { timestamps: true }
);

mockInterviewSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model("MockInterview", mockInterviewSchema);