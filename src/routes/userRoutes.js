const express = require("express");
const { body, validationResult } = require("express-validator");
const userController = require("../controllers/userController");
const { authenticateToken, authorizeRoles, authorizeProfileAccess } = require("../middleware/auth");

const router = express.Router();

// --- Валідація ---
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
};

const registerValidation = [
  body("name").notEmpty().withMessage("Ім'я обов'язкове"),
  body("email").isEmail().withMessage("Має бути дійсна email адреса"),
  body("password").isLength({ min: 8 }).withMessage("Пароль ≥ 8 символів"),
];

const loginValidation = [
  body("email").isEmail().withMessage("Має бути дійсна email адреса"),
  body("password").notEmpty().withMessage("Пароль не може бути порожнім"),
];

const refreshTokenValidation = [
  body("refreshToken").notEmpty().withMessage("Refresh токен обов'язковий"),
];
const changePasswordValidation = [
  body("oldPassword").notEmpty().withMessage("Старий пароль обов’язковий"),
  body("newPassword")
    .isLength({ min: 8 })
    .withMessage("Новий пароль має містити щонайменше 8 символів"),
];
/**
 * @swagger
 * tags:
 *   - name: Users
 *     description: Користувачі системи
 */

// --- Публічні маршрути ---

/**
 * @swagger
 * /api/v1/users/register:
 *   post:
 *     summary: Реєстрація нового користувача
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *                 minLength: 8
 *     responses:
 *       201:
 *         description: Користувач створений
 *       400:
 *         description: Помилка валідації
 *       409:
 *         description: Користувач вже існує
 */
router.post("/register", registerValidation, validate, userController.createUser);

/**
 * @swagger
 * /api/v1/users/login:
 *   post:
 *     summary: Вхід користувача
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Успішний вхід
 *       400:
 *         description: Невірний email або пароль
 */
router.post("/login", loginValidation, validate, userController.login);

/**
 * @swagger
 * /api/v1/users/logout:
 *   post:
 *     summary: Вихід користувача (інвалідація refresh токена)
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - refreshToken
 *             properties:
 *               refreshToken:
 *                 type: string
 *     responses:
 *       200:
 *         description: Вихід виконано успішно
 *       400:
 *         description: Відсутній refreshToken
 */
router.post("/logout", refreshTokenValidation, validate, userController.logout);

/**
 * @swagger
 * /api/v1/users/refresh-token:
 *   post:
 *     summary: Оновлення accessToken через refresh токен
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - refreshToken
 *             properties:
 *               refreshToken:
 *                 type: string
 *     responses:
 *       200:
 *         description: Нові токени видані
 *       400:
 *         description: Відсутній refreshToken
 *       403:
 *         description: Недійсний або прострочений refreshToken
 */
router.post("/refresh-token", refreshTokenValidation, validate, userController.refreshAccessToken);

// --- Приватні маршрути ---

/**
 * @swagger
 * /api/v1/users:
 *   get:
 *     summary: Отримати список користувачів (admin)
 *     tags: [Users]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Номер сторінки
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Кількість записів на сторінку
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Список користувачів
 *       403:
 *         description: Доступ заборонено
 */
router.get("/", authenticateToken, authorizeRoles("admin"), userController.getAllUsers);

/**
 * @swagger
 * /api/v1/users/{id}:
 *   get:
 *     summary: Отримати користувача за ID
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID користувача
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Користувач знайдений
 *       403:
 *         description: Доступ заборонено
 *       404:
 *         description: Користувача не знайдено
 */
router.get("/:id", authenticateToken, authorizeProfileAccess, userController.getUserById);

/**
 * @swagger
 * /api/v1/users/{id}:
 *   put:
 *     summary: Оновлення користувача
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID користувача
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [user, admin]
 *     responses:
 *       200:
 *         description: Користувач оновлений
 *       403:
 *         description: Недозволена зміна
 */
router.put("/:id", authenticateToken, authorizeProfileAccess, userController.updateUser);

/**
 * @swagger
 * /api/v1/users/{id}:
 *   delete:
 *     summary: Видалити користувача
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID користувача
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Користувача видалено
 *       403:
 *         description: Доступ заборонено
 */
router.delete("/:id", authenticateToken, authorizeProfileAccess, userController.deleteUser);
/**
 * @swagger
 * /api/v1/users/change-password:
 *   post:
 *     summary: Змінити пароль користувача
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - oldPassword
 *               - newPassword
 *             properties:
 *               oldPassword:
 *                 type: string
 *                 description: Поточний пароль
 *                 example: "oldPass123"
 *               newPassword:
 *                 type: string
 *                 description: Новий пароль (мінімум 8 символів)
 *                 example: "newPass456"
 *     responses:
 *       200:
 *         description: Пароль успішно змінено
 *       400:
 *         description: Помилка валідації
 *       401:
 *         description: Невірний старий пароль
 *       404:
 *         description: Користувача не знайдено
 */
router.post(
  "/change-password",
  authenticateToken,
  changePasswordValidation,
  validate,
  userController.changePassword
);
module.exports = router;
