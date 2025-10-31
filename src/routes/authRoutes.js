const express = require("express");
const { body, validationResult } = require("express-validator");
const authController = require("../controllers/authController");

const router = express.Router();

// --- Validation ---
const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    next();
};

const emailValidation = [body("email").isEmail().withMessage("Must be a valid email")];
const resetPasswordValidation = [
    body("token").notEmpty().withMessage("Token is required"),
    body("newPassword").isLength({ min: 8 }).withMessage("Password must be at least 8 characters"),
];

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication and password reset
 */

/**
 * @swagger
 * /api/v1/auth/request-reset:
 *   post:
 *     summary: Request a password reset
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 example: user@example.com
 *     responses:
 *       200:
 *         description: Password reset email sent
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/v1/auth/reset-password:
 *   post:
 *     summary: Reset password using token from email
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *               - newPassword
 *             properties:
 *               token:
 *                 type: string
 *                 example: abc123token
 *               newPassword:
 *                 type: string
 *                 example: newPassword123
 *     responses:
 *       200:
 *         description: Password successfully changed
 *       400:
 *         description: Token invalid or expired
 *       500:
 *         description: Internal server error
 */

// --- Routes ---
router.post("/request-reset", emailValidation, validate, authController.requestPasswordReset);
router.post("/reset-password", resetPasswordValidation, validate, authController.resetPassword);

module.exports = router;
