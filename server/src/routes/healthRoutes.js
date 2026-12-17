import { Router } from "express";
import mongoose from "mongoose";

const router = Router();

// GET /api/health -> quick check that the API and database are up
router.get("/", (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.json({ success: true, status: "ok", database: dbReady ? "connected" : "disconnected" });
});

export default router;
