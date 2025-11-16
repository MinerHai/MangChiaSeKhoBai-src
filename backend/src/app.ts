import dotenv from "dotenv";
dotenv.config();

import express from "express";
import connectDB from "./config/db";
import helmet from "helmet";
import mongoSanitize from "mongo-sanitize";
import xss from "xss";
import cookieParser from "cookie-parser";
import cors from "cors";

import authRoute from "./routes/auth-route";
import otpRoute from "./routes/otp-route";
import roleRoute from "./routes/role-route";
import warehouseRoute from "./routes/warehouse-route";
import rentalContractRoute from "./routes/rentalContract-route";
import blogRoute from "./routes/blog-route";
import categoryRoute from "./routes/category-route";
import { checkApiKey } from "./middlewares/api-key-middleware";

const app = express();

// TRUST PROXY
app.set("trust proxy", 1);

const allowedOrigins = [
  process.env.FRONTEND_URL,
  "http://localhost:5173",
].filter(Boolean) as string[];

// CORS — FIX QUAN TRỌNG
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.log("❌ Blocked by CORS:", origin);
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

// Preflight (OPTIONS)
app.options(
  /.*/,
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
// HELMET
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);

// BODY
app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());

// SANITIZE
app.use((req, res, next) => {
  if (req.body) {
    for (const key in req.body) {
      if (typeof req.body[key] === "string") {
        req.body[key] = xss(req.body[key]);
      }
    }
  }
  next();
});

app.use((req, res, next) => {
  req.body = mongoSanitize(req.body);
  next();
});

// ROUTES
app.use("/api/auth", checkApiKey, authRoute);
app.use("/api/otp", checkApiKey, otpRoute);
app.use("/api/role", checkApiKey, roleRoute);
app.use("/api/warehouses", checkApiKey, warehouseRoute);
app.use("/api/contracts", checkApiKey, rentalContractRoute);
app.use("/api/blogs", checkApiKey, blogRoute);
app.use("/api/categories", checkApiKey, categoryRoute);

app.get("/test", (req, res) => res.send("OK"));

// CONNECT DB
connectDB();

// SERVER
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
