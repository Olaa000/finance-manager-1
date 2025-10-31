const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/categoryController");
const { authenticateToken, authorizeRoles } = require("../middleware/auth");

/**
 * @swagger
 * tags:
 *   name: Categories
 *   description: Операції з категоріями витрат і доходів
 */

/**
 * @swagger
 * /categories:
 *   get:
 *     summary: Отримати всі категорії
 *     tags: [Categories]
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
 *         description: Кількість елементів на сторінку
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Пошук по назві
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *         description: Поле для сортування (name, id, type)
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *         description: Порядок сортування (asc, desc)
 *     responses:
 *       200:
 *         description: Список категорій
 */
router.get("/", authenticateToken, categoryController.getAllCategories);

/**
 * @swagger
 * /categories/{id}:
 *   get:
 *     summary: Отримати категорію за ID
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Категорію знайдено
 *       404:
 *         description: Категорію не знайдено
 */
router.get("/:id", authenticateToken, categoryController.getCategoryById);

/**
 * @swagger
 * /categories:
 *   post:
 *     summary: Створити категорію (тільки адміністратор)
 *     tags: [Categories]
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
 *                 example: Їжа
 *               type:
 *                 type: string
 *                 example: expense
 *     responses:
 *       201:
 *         description: Категорію створено
 *       403:
 *         description: Доступ заборонено
 */
router.post("/", authenticateToken, authorizeRoles("admin"), categoryController.createCategory);

/**
 * @swagger
 * /categories/{id}:
 *   put:
 *     summary: Оновити категорію (тільки адміністратор)
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Транспорт
 *               type:
 *                 type: string
 *                 example: expense
 *     responses:
 *       200:
 *         description: Категорію оновлено
 *       403:
 *         description: Доступ заборонено
 *       404:
 *         description: Категорію не знайдено
 */
router.put("/:id", authenticateToken, authorizeRoles("admin"), categoryController.updateCategory);

/**
 * @swagger
 * /categories/{id}:
 *   delete:
 *     summary: Видалити категорію (тільки адміністратор)
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Категорію видалено
 *       403:
 *         description: Доступ заборонено
 *       404:
 *         description: Категорію не знайдено
 */
router.delete("/:id", authenticateToken, authorizeRoles("admin"), categoryController.deleteCategory);

module.exports = router;
