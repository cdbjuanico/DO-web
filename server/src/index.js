import "dotenv/config";
import express from "express";

const app = express();
const port = Number(process.env.PORT) || 5000;

app.use(express.json());

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.listen(port, () => {
  console.log(`API server listening on http://localhost:${port}`);
});
