const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || "supersecret";
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "refreshsecret";
const MAX_REFRESH_TOKENS = 3;
// ===== Генерація токенів =====
function generateTokens(user) {
  const accessToken = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: "1h" }
  );

  const refreshToken = jwt.sign(
    { id: user.id, email: user.email },
    JWT_REFRESH_SECRET,
    { expiresIn: "7d" }
  );

  return { accessToken, refreshToken };
}

// ===== Реєстрація =====
exports.createUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser)
      return res.status(400).json({ error: "Користувач із таким email вже існує" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword, role: "user" },
    });

    res.status(201).json({ message: "Користувача створено", user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ===== Авторизація =====


exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(404).json({ error: "Користувача не знайдено" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: "Невірний пароль" });

    const { accessToken, refreshToken } = generateTokens(user);

    // --- Видаляємо старі токени, якщо більше 3 ---
    const userTokens = await prisma.refreshToken.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "asc" } // найстаріші спочатку
    });

    if (userTokens.length >= MAX_REFRESH_TOKENS) {
      const tokensToDelete = userTokens.slice(0, userTokens.length - MAX_REFRESH_TOKENS + 1);
      await prisma.refreshToken.deleteMany({
        where: { id: { in: tokensToDelete.map(t => t.id) } }
      });
    }

    await prisma.refreshToken.create({
      data: { token: refreshToken, userId: user.id },
    });

    res.json({ accessToken, refreshToken });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
// ===== Оновлення accessToken через refresh-токен =====
exports.refreshAccessToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ error: "Refresh токен відсутній" });

    // Перевіряємо, чи токен є в базі
    const storedToken = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
    if (!storedToken) return res.status(403).json({ error: "Недійсний refresh токен" });

    // Перевірка JWT
    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
    const user = await prisma.user.findUnique({ where: { id: decoded.id } });
    if (!user) return res.status(404).json({ error: "Користувача не знайдено" });

    // Генеруємо новий access та refresh токени
    const { accessToken, refreshToken: newRefresh } = generateTokens(user);

    // Замінюємо старий токен на новий в базі (ротація)
    await prisma.refreshToken.update({
      where: { token: refreshToken },
      data: { token: newRefresh, createdAt: new Date() },
    });

    res.json({ accessToken, refreshToken: newRefresh });
  } catch (error) {
    res.status(403).json({ error: "Недійсний або прострочений токен" });
  }
};

// ===== Вихід з системи =====
exports.logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    await prisma.refreshToken.deleteMany({ where: { token: refreshToken } });
    res.json({ message: "Вихід виконано успішно" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ===== Отримати всіх користувачів (для адміна) =====
exports.getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        skip: parseInt(skip),
        take: parseInt(limit),
        select: { id: true, name: true, email: true, role: true },
      }),
      prisma.user.count(),
    ]);

    res.json({
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      users,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ===== Отримати користувача =====
exports.getUserById = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: parseInt(req.params.id) },
      select: { id: true, name: true, email: true, role: true },
    });
    if (!user) return res.status(404).json({ error: "Користувача не знайдено" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ===== Оновити дані користувача =====
exports.updateUser = async (req, res) => {
  try {
    const { name, email } = req.body;
    const user = await prisma.user.update({
      where: { id: parseInt(req.params.id) },
      data: { name, email },
    });
    res.json({ message: "Дані користувача оновлено", user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ===== Видалити користувача =====
exports.deleteUser = async (req, res) => {
  try {
    await prisma.user.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: "Користувача видалено" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ===== Зміна пароля =====
exports.changePassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const { oldPassword, newPassword } = req.body;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ error: "Користувача не знайдено" });

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) return res.status(401).json({ error: "Невірний старий пароль" });

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    // === Видаляємо всі refresh-токени користувача ===
    await prisma.refreshToken.deleteMany({ where: { userId } });

    res.json({ message: "Пароль успішно змінено, усі сесії завершені" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

