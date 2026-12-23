import mongoose from "mongoose";

const resumeAnalysisSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  atsScore: { type: Number, default: 0 },
  placementProbability: { type: Number, default: 0 },
  analysisBasis: { type: String, default: "" },
  basisType: { type: String, default: "auto_role" },
  scoreFormula: { type: String, default: "" },
  detectedRole: { type: String, default: "" },
  roleConfidence: { type: Number, default: 0 },
  roleMatches: { type: Array, default: [] },
  matchedSkills: { type: Array, default: [] },
  missingSkills: { type: [String], default: [] },
  missingSkillsDetail: { type: Array, default: [] },
  scoreBreakdown: { type: mongoose.Schema.Types.Mixed, default: {} },
  sectionChecks: { type: Array, default: [] },
  qualityMetrics: { type: mongoose.Schema.Types.Mixed, default: {} },
  extractedProfile: { type: mongoose.Schema.Types.Mixed, default: {} },
  strengths: { type: [String], default: [] },
  suggestions: { type: Array, default: [] },
  createdAt: { type: Date, default: Date.now },
});

resumeAnalysisSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model("ResumeAnalysis", resumeAnalysisSchema);
