import API from "../utils/api";

export const generateQuestions = async (data) => {
  const res = await API.post("/api/mock/generate", data);
  return res.data;
};

export const generateFromResume = async (formData) => {
  const res = await API.post("/api/mock/generate-from-resume", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const evaluateInterview = async (data) => {
  const res = await API.post("/api/mock/evaluate", data);
  return res.data;
};

export const getInterviewHistory = async () => {
  const res = await API.get("/api/mock/history");
  return res.data?.data || [];
};
