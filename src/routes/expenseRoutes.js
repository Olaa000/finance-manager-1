const express = require("express");
const router = express.Router();
const expenseController = require("../controllers/expenseController");
const { authenticateToken, authorizeRoles } = require("../middleware/auth");
const { uploadSingle } = require("../modules/fileStorage");

/**
 * @swagger
 * tags:
 *   name: Expenses
 *   description: Операції з витратами
 */

/**
 * @swagger
 * /api/v1/expenses:
 *   get:
 *     summary: Отримати всі витрати
 *     tags: [Expenses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Номер сторінки
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Кількість записів на сторінку
 *       - in: query
 *         name: userId
 *         schema:
 *           type: integer
 *         description: Фільтр за користувачем
 *       - in: query
 *         name: minAmount
 *         schema:
 *           type: number
 *         description: Мінімальна сума
 *       - in: query
 *         name: maxAmount
 *         schema:
 *           type: number
 *         description: Максимальна сума
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Пошук по назві або категорії
 *     responses:
 *       200:
 *         description: Список витрат успішно отримано
 *       500:
 *         description: Внутрішня помилка сервера
 */
router.get("/", authenticateToken, expenseController.getAllExpenses);

/**
 * @swagger
 * /api/v1/expenses/{id}:
 *   get:
 *     summary: Отримати витрату за ID
 *     tags: [Expenses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID витрати
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Витрату знайдено
 *       404:
 *         description: Витрату не знайдено
 *       500:
 *         description: Внутрішня помилка сервера
 */
router.get("/:id", authenticateToken, expenseController.getExpenseById);

/**
 * @swagger
 * /api/v1/expenses:
 *   post:
 *     summary: Створити нову витрату (тільки адміністратор)
 *     tags: [Expenses]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Їжа"
 *               amount:
 *                 type: number
 *                 example: 150.5
 *               categoryIds:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 example: [1,2]
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Витрату створено успішно
 *       400:
 *         description: Name або Amount не вказано
 *       403:
 *         description: Доступ заборонено
 *       500:
 *         description: Внутрішня помилка сервера
 */
router.post(
  "/",
  authenticateToken,
  authorizeRoles("admin"),
  uploadSingle("file"),
  expenseController.createExpense
);

/**
 * @swagger
 * /api/v1/expenses/{id}:
 *   put:
 *     summary: Оновити існуючу витрату (тільки адміністратор)
 *     tags: [Expenses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID витрати
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Транспорт"
 *               amount:
 *                 type: number
 *                 example: 50
 *               categoryIds:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 example: [2,3]
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Витрату оновлено успішно
 *       403:
 *         description: Доступ заборонено
 *       404:
 *         description: Витрату не знайдено
 *       500:
 *         description: Внутрішня помилка сервера
 */
router.put(
  "/:id",
  authenticateToken,
  authorizeRoles("admin"),
  uploadSingle("file"),
  expenseController.updateExpense
);

/**
 * @swagger
 * /api/v1/expenses/{id}:
 *   delete:
 *     summary: Видалити витрату (тільки адміністратор)
 *     tags: [Expenses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID витрати
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Витрату видалено успішно
 *       403:
 *         description: Доступ заборонено
 *       404:
 *         description: Витрату не знайдено
 *       500:
 *         description: Внутрішня помилка сервера
 */
router.delete(
  "/:id",
  authenticateToken,
  authorizeRoles("admin"),
  expenseController.deleteExpense
);

module.exports = router;
