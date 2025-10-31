const express = require("express");
const router = express.Router();
const statsController = require("../controllers/statsController");
const { authenticateToken, authorizeRoles } = require("../middleware/auth");

/**
 * @swagger
 * tags:
 *   - name: Stats
 *     description: Статистика доходів і витрат
 */

/**
 * @swagger
 * /api/v1/stats/summary:
 *   get:
 *     summary: Отримати зведену статистику доходів і витрат
 *     tags: [Stats]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Успішне отримання зведеної статистики
 *         content:
 *           application/json:
 *             example:
 *               totalIncome: 12500
 *               totalExpense: 9800
 *       401:
 *         description: Не авторизовано
 */
router.get("/summary", authenticateToken, statsController.getSummary);

/**
 * @swagger
 * /api/v1/stats/by-category:
 *   get:
 *     summary: Отримати статистику доходів і витрат за категоріями
 *     tags: [Stats]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           example: 1
 *         description: Номер сторінки
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           example: 10
 *         description: Кількість записів на сторінці
 *     responses:
 *       200:
 *         description: Успішне отримання статистики за категоріями
 *         content:
 *           application/json:
 *             example:
 *               page: 1
 *               limit: 10
 *               totalIncomeCategories: 5
 *               totalExpenseCategories: 4
 *               incomeStats:
 *                 - id: 1
 *                   incomeId: 3
 *                   category:
 *                     id: 2
 *                     name: "Зарплата"
 *                   income:
 *                     id: 3
 *                     name: "Основна зарплата"
 *                     amount: 10000
 *               expenseStats:
 *                 - id: 1
 *                   expenseId: 5
 *                   category:
 *                     id: 4
 *                     name: "Продукти"
 *                   expense:
 *                     id: 5
 *                     name: "Супермаркет"
 *                     amount: 1500
 *       401:
 *         description: Не авторизовано
 */
router.get("/by-category", authenticateToken, statsController.getStatsByCategory);

/**
 * @swagger
 * /api/v1/stats/by-user:
 *   get:
 *     summary: Отримати статистику доходів і витрат за користувачами (адмін)
 *     tags: [Stats]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           example: 1
 *         description: Номер сторінки
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           example: 10
 *         description: Кількість записів на сторінці
 *     responses:
 *       200:
 *         description: Успішне отримання статистики за користувачами
 *         content:
 *           application/json:
 *             example:
 *               page: 1
 *               limit: 10
 *               totalIncomeUsers: 3
 *               totalExpenseUsers: 3
 *               incomeStats:
 *                 - userId: 1
 *                   _sum:
 *                     amount: 12000
 *                 - userId: 2
 *                   _sum:
 *                     amount: 8500
 *               expenseStats:
 *                 - userId: 1
 *                   _sum:
 *                     amount: 3000
 *                 - userId: 2
 *                   _sum:
 *                     amount: 5000
 *       403:
 *         description: Доступ заборонено (для не-адмінів)
 *       401:
 *         description: Не авторизовано
 */
router.get("/by-user", authenticateToken, authorizeRoles("admin"), statsController.getStatsByUser);

/**
 * @swagger
 * /api/v1/stats:
 *   get:
 *     summary: Перевірка роботи API статистики
 *     tags: [Stats]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: API працює
 *         content:
 *           application/json:
 *             example:
 *               message: "Stats API is running. Використовуй /summary, /by-category або /by-user"
 */
router.get("/", authenticateToken, (req, res) => {
  res.json({ message: "Stats API is running. Використовуй /summary, /by-category або /by-user" });
});

module.exports = router;
