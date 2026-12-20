const jwt = require("jsonwebtoken");

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1h",
  });
};

// In production the frontend and API are served from different origins
// (separate Render services), so the cookie must be sent on cross-site
// requests. SameSite=None requires Secure. Local development keeps Lax.
const cookieOptions = () => {
  const isProduction = process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    maxAge: 60 * 60 * 1000,
    path: "/",
  };
};

const sendTokenCookie = (res, token) => {
  res.cookie("token", token, cookieOptions());
};

const clearTokenCookie = (res) => {
  res.clearCookie("token", cookieOptions());
};

module.exports = {
  generateToken,
  sendTokenCookie,
  clearTokenCookie,
};
