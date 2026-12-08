const AppError = require("./AppError");

function notFoundHandler(req, res, next) {
  next(new AppError(404, "Route not found."));
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  let statusCode = error.statusCode || error.status || 500;
  let message = statusCode >= 500 ? "Internal server error." : error.message;

  if (error.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(error.errors)
      .map((validationError) => validationError.message)
      .join(" ");
  } else if (error.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(error.keyPattern || {})[0];
    message = duplicateField
      ? `${duplicateField} is already registered.`
      : "A record with this value already exists.";
  } else if (error.name === "CastError") {
    statusCode = 400;
    message = "An identifier or value is invalid.";
  } else if (error.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Request body must contain valid JSON.";
  } else if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
  }

  if (statusCode >= 500) console.error("Unhandled API error.", error);
  return res.status(statusCode).json({ success: false, message });
}

module.exports = { errorHandler, notFoundHandler };
