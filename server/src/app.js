import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import authRoutes from "./routes/authRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import quizRoutes from "./routes/quizRoutes.js";
import questionRoutes from "./routes/questionRoutes.js";
import leaderboardRoutes from "./routes/leaderboardRoutes.js";
import attemptRoutes from "./routes/attemptRoutes.js";
import answerRoutes from "./routes/answerRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import certificateRoutes from "./routes/certificateRoutes.js";

const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(helmet());
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",").map(origin => origin.trim()).filter(Boolean);
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin not allowed by CORS"));
  },
  credentials: true
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: "draft-7", legacyHeaders: false }));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: "draft-7", legacyHeaders: false }));

app.get("/", (req, res) => res.status(200).json({
  success: true, message: "Quiz Management Platform API Running"
}));

app.use("/api/auth", authRoutes);
app.use("/api/admin", dashboardRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/users", userRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api/attempts", attemptRoutes);
app.use("/api/answers", answerRoutes);
app.use("/api/leaderboards", leaderboardRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/certificates", certificateRoutes);

app.use((req, res) => res.status(404).json({ success: false, message: "Route Not Found" }));
app.use((error, req, res, next) => {
  console.error("Unhandled API error:", error);
  let status = error.status || error.statusCode || 500;
  if (error.code === "LIMIT_FILE_SIZE") status = 413;
  if (/Only CSV|Only XLS/i.test(error.message || "")) status = 400;
  res.status(status).json({
    success: false,
    message: process.env.NODE_ENV === "production" && status >= 500 ? "Internal server error" : error.message
  });
});
export default app;
