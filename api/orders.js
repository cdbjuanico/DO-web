module.exports = function handler(request, response) {
  response.setHeader("Cache-Control", "no-store");

  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ error: "Method not allowed." });
  }

  return response.status(503).json({
    error: "Online ordering is unavailable on this deployment until durable order storage is configured.",
  });
};
