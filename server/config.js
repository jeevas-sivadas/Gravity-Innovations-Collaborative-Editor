import dotenv from "dotenv";
dotenv.config();

export const PORT = parseInt(process.env.PORT, 10) || 4000;
export const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/collab";
export const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";

export const USE_REDIS = process.env.USE_REDIS === "true";
export const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";
