const jwt = require("jsonwebtoken");

function authGuard(req, res, next) {
  const authorization = req.get("Authorization") || "";
  const match = /^Bearer\s+(.+)$/i.exec(authorization);

  if (!match) {
    return res.status(401).json({
      success: false,
      message: "A valid Bearer token is required.",
    });
  }

  try {
    const payload = jwt.verify(match[1], process.env.JWT_SECRET);
    if (!payload.id || !payload.role) {
      return res.status(401).json({
        success: false,
        message: "The token is invalid or expired.",
      });
    }

    req.user = { id: payload.id, role: payload.role };
    return next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "The token is invalid or expired.",
    });
  }
}

module.exports = authGuard;
