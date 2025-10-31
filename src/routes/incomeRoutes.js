const express = require("express");
const router = express.Router();
const incomeController = require("../controllers/incomeController");
const { authenticateToken } = require("../middleware/auth");

/**
 * @swagger
 * tags:
 *   name: Incomes
 *   description: Операції з доходами користувача
 */

/**
 * @swagger
 * /api/v1/incomes:
 *   get:
 *     summary: Отримати всі доходи з пагінацією та фільтрацією
 *     tags: [Incomes]
 *     security:
 *       - bearerAuth: []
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
 *       - in: query
 *         name: minAmount
 *         schema:
 *           type: number
 *         description: Мінімальна сума доходу
 *       - in: query
 *         name: maxAmount
 *         schema:
 *           type: number
 *         description: Максимальна сума доходу
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Початкова дата для фільтру
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Кінцева дата для фільтру
 *       - in: query
 *         name: categoryName
 *         schema:
 *           type: string
 *         description: Фільтр по назві категорії
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Пошук по назві доходу
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [id, name, amount, date]
 *           default: date
 *         description: Поле для сортування
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Напрям сортування
 *     responses:
 *       200:
 *         description: Список доходів з інформацією про сторінки
 */

/**
 * @swagger
 * /api/v1/incomes/{id}:
 *   get:
 *     summary: Отримати дохід за ID
 *     tags: [Incomes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID доходу
 *     responses:
 *       200:
 *         description: Дохід знайдено
 *       404:
 *         description: Дохід не знайдено або доступ заборонено
 */

/**
 * @swagger
 * /api/v1/incomes:
 *   post:
 *     summary: Створити новий дохід
 *     tags: [Incomes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - amount
 *             properties:
 *               name:
 *                 type: string
 *               amount:
 *                 type: number
 *               date:
 *                 type: string
 *                 format: date
 *               categoryIds:
 *                 type: array
 *                 items:
 *                   type: integer
 *     responses:
 *       201:
 *         description: Дохід створено успішно
 *       400:
 *         description: Некоректні дані
 */

/**
 * @swagger
 * /api/v1/incomes/{id}:
 *   put:
 *     summary: Оновити дохід
 *     tags: [Incomes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID доходу
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               amount:
 *                 type: number
 *               date:
 *                 type: string
 *                 format: date
 *               categoryIds:
 *                 type: array
 *                 items:
 *                   type: integer
 *     responses:
 *       200:
 *         description: Дохід оновлено успішно
 *       404:
 *         description: Дохід не знайдено або доступ заборонено
 */

/**
 * @swagger
 * /api/v1/incomes/{id}:
 *   delete:
 *     summary: Видалити дохід
 *     tags: [Incomes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID доходу
 *     responses:
 *       200:
 *         description: Дохід успішно видалено
 *       404:
 *         description: Дохід не знайдено або доступ заборонено
 */

router.get("/", authenticateToken, incomeController.getAllIncomes);
router.get("/:id", authenticateToken, incomeController.getIncomeById);
router.post("/", authenticateToken, incomeController.createIncome);
router.put("/:id", authenticateToken, incomeController.updateIncome);
router.delete("/:id", authenticateToken, incomeController.deleteIncome);

module.exports = router;
