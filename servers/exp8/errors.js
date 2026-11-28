/**
 * Central error-handling middleware for Experiment 8 (Student Management System).
 * Normalizes Mongoose, JSON parse, and HTTP errors into clean JSON responses
 * without ever exposing stack traces or local file paths to the client.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function errorHandler(err, _req, res, _next) {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON body" });
  }

  if (err.name === "CastError") {
    return res.status(400).json({ error: "Invalid id" });
  }

  if (err.name === "ValidationError") {
    const details = {};
    for (const [field, fieldErr] of Object.entries(err.errors || {})) {
      details[field] = fieldErr.message;
    }
    return res.status(400).json({
      error: "Validation Error",
      details,
    });
  }

  if (err.code === 11000) {
    const conflictFields = Object.keys(err.keyPattern || err.keyValue || {});
    const field = conflictFields[0] || "field";
    return res.status(409).json({
      error: `Duplicate ${field}`,
      field,
    });
  }

  if (typeof err.status === "number" && err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({
      error: err.message || "Request error",
    });
  }

  console.error("[exp8] Unhandled error:", err);
  return res.status(500).json({ error: "Internal server error" });
}

module.exports = { errorHandler };
