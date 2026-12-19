const express = require("express");
const { body } = require("express-validator");

const {
  register,
  login,
  logout,
  getMe,
} = require("../controllers/authController");

const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");

const router = express.Router();

// Registration
router.post(
  "/register",
  [
    body("name")
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage("Name must be between 2 and 50 characters"),

    body("email").trim().isEmail().withMessage("Please enter a valid email"),

    body("password")
      .isString()
      .isLength({ min: 8 })
      .withMessage("Password must contain at least 8 characters"),
  ],
  validate,
  register,
);

// Login
router.post(
  "/login",
  [
    body("email").trim().isEmail().withMessage("Please enter a valid email"),

    body("password").isString().notEmpty().withMessage("Password is required"),
  ],
  validate,
  login,
);

// Logout
router.post("/logout", logout);

// Get current authenticated user
router.get("/me", protect, getMe);

module.exports = router;
