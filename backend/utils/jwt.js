const jwt = require("jsonwebtoken");

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1h",
  });
};

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 60 * 60 * 1000,
  path: "/",
});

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
