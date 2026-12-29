import express from "express";

const app = express();

app.use(express.json({ limit: "16kb" }));

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.post("/api/orders", (_request, response) => {
  response.status(503).json({
    error: "Online ordering is unavailable until durable order storage is configured.",
  });
});

export default app;
