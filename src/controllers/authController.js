const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");

const JWT_RESET_SECRET = process.env.JWT_RESET_SECRET || "resetsecret";
const JWT_RESET_EXPIRES = "1h"; // токен дійсний 1 годину

// --- Запит на відновлення паролю ---

// --- Password reset request ---
exports.requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(404).json({ error: "User not found" });

    const token = jwt.sign({ id: user.id }, JWT_RESET_SECRET, { expiresIn: JWT_RESET_EXPIRES });

    await prisma.passwordResetToken.create({
      data: {
        token,
        userId: user.id,
        expiresAt: new Date(Date.now() + 3600000), // 1 hour
      },
    });

    // Nodemailer setup
    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });

    const htmlMessage = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
        <h2 style="color: #333;">Password Reset Token</h2>
        <p>Hello,</p>
        <p>You requested to reset your password. Use the token below to reset it:</p>
        <p style="font-size: 18px; font-weight: bold; background: #f1f1f1; padding: 10px; border-radius: 5px; display: inline-block;">${token}</p>
        <p>This token is valid for 1 hour.</p>
        <p>If you didn't request a password reset, ignore this email.</p>
        <p>Thanks,<br/>Finance Manager Team</p>
      </div>
    `;

    await transporter.sendMail({
      from: `"Finance Manager" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Password Reset Token",
      html: htmlMessage,
    });

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.json({ message: "Password reset token sent via email" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
// --- Скидання паролю ---
exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    const record = await prisma.passwordResetToken.findUnique({ where: { token } });
    if (!record || record.expiresAt < new Date()) {
      return res.status(400).json({ error: "Токен недійсний або прострочений" });
    }

    const decoded = jwt.verify(token, JWT_RESET_SECRET);

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: decoded.id },
      data: { password: hashedPassword },
    });

    // Видаляємо токен після використання
    await prisma.passwordResetToken.delete({ where: { token } });

    // Видаляємо всі refresh-токени користувача після зміни паролю
    await prisma.refreshToken.deleteMany({ where: { userId: decoded.id } });

    res.json({ message: "Пароль успішно змінено, всі сесії завершені" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
