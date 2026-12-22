import nodemailer from "nodemailer";
import ContactMessage from "../models/ContactMessage.js";
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const notifySupportTeam = async (doc) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return;
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
    await transporter.sendMail({
      from: `"Skill2Career" <${process.env.EMAIL_USER}>`,
      to: process.env.SUPPORT_EMAIL || process.env.EMAIL_USER,
      replyTo: doc.email,
      subject: `[Contact · ${doc.channel}] ${doc.subject}`,
      text: `From: ${doc.name} <${doc.email}>\nChannel: ${doc.channel}\n\n${doc.message}`,
    });
  } catch (err) {
    console.error("Failed to send contact notification email:", err.message);
  }
};

export const submitContact = asyncHandler(async (req, res) => {
  const { name, email, subject, message, channel = "support" } = req.body || {};

  if (!name?.trim() || name.trim().length < 2) {
    throw new AppError("Please enter your full name", 400);
  }
  if (!email?.trim() || !EMAIL_REGEX.test(email.trim())) {
    throw new AppError("Please enter a valid email address", 400);
  }
  if (!subject?.trim() || subject.trim().length < 3) {
    throw new AppError("Please enter a subject", 400);
  }
  if (!message?.trim() || message.trim().length < 10) {
    throw new AppError("Message must be at least 10 characters", 400);
  }

  const saved = await ContactMessage.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    subject: subject.trim(),
    message: message.trim(),
    channel,
  });

  // Fire-and-forget email notification
  notifySupportTeam(saved);

  res.status(201).json({
    success: true,
    message: "Thank you for reaching out. We will respond within 24 hours.",
    data: { id: saved._id },
  });
});
