import app from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";

async function start() {
  await connectDB(); // connect to the database first
  app.listen(env.port, () => {
    console.log(`JobTrack API running on http://localhost:${env.port}`);
  });
}

start();
