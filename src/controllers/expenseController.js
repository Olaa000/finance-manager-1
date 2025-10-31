const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const path = require("path");
const fs = require("fs");

// =======================
// Отримати всі витрати з пагінацією та фільтром
// =======================
exports.getAllExpenses = async (req, res) => {
  try {
    const { page = 1, limit = 10, userId, minAmount, maxAmount, search } = req.query;
    const skip = (page - 1) * limit;

    const where = {};
    if (userId) where.userId = parseInt(userId);
    if (minAmount || maxAmount) where.amount = {};
    if (minAmount) where.amount.gte = parseFloat(minAmount);
    if (maxAmount) where.amount.lte = parseFloat(maxAmount);

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        {
          categories: {
            some: {
              category: { name: { contains: search, mode: "insensitive" } },
            },
          },
        },
      ];
    }

    const expenses = await prisma.expense.findMany({
      skip: parseInt(skip),
      take: parseInt(limit),
      where,
      include: { categories: { include: { category: true } } },
      orderBy: { date: "desc" },
    });

    const total = await prisma.expense.count({ where });

    res.json({
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      totalPages: Math.ceil(total / limit),
      data: expenses,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// =======================
// Отримати витрату по ID
// =======================
exports.getExpenseById = async (req, res) => {
  try {
    const expense = await prisma.expense.findUnique({
      where: { id: parseInt(req.params.id) },
      include: { categories: { include: { category: true } } },
    });
    if (!expense) return res.status(404).json({ error: "Expense not found" });
    res.json(expense);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// =======================
// Створити витрату
// =======================
exports.createExpense = async (req, res) => {
  try {
    const { name, amount, categoryIds } = req.body;
    const userId = req.user.id;

    if (!name || !amount) return res.status(400).json({ error: "Name and Amount required" });

    let parsedCategoryIds = [];
    if (categoryIds) {
      if (Array.isArray(categoryIds)) {
        parsedCategoryIds = categoryIds.map(id => ({ id: parseInt(id) }));
      } else if (typeof categoryIds === 'string') {
        parsedCategoryIds = categoryIds.split(',').map(id => ({ id: parseInt(id.trim()) }));
      }
    }

    const newExpense = await prisma.expense.create({
      data: {
        name,
        amount: parseFloat(amount),
        userId,
        categories: categoryIds ? { connect: parsedCategoryIds } : undefined,
        file: req.file ? req.file.filename : null,
      },
      include: { categories: { include: { category: true } } },
    });

    res.status(201).json(newExpense);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// =======================
// Оновити витрату
// =======================
exports.updateExpense = async (req, res) => {
  try {
    const { name, amount, categoryIds } = req.body;
    const expense = await prisma.expense.findUnique({ where: { id: parseInt(req.params.id) } });

    if (!expense) return res.status(404).json({ error: "Expense not found" });
    if (req.user.role !== "admin" && req.user.id !== expense.userId) {
      return res.status(403).json({ error: "Доступ заборонено" });
    }

    // Видалення старого файлу
    if (req.file && expense.file) {
      const filePath = path.join("uploads", expense.file);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    let categoryConnectDisconnect = undefined;
    if (categoryIds) {
      let parsedCategoryIds = [];
      if (Array.isArray(categoryIds)) {
        parsedCategoryIds = categoryIds.map(id => ({ id: parseInt(id) }));
      } else if (typeof categoryIds === 'string') {
        parsedCategoryIds = categoryIds.split(',').map(id => ({ id: parseInt(id.trim()) }));
      }
      categoryConnectDisconnect = { set: parsedCategoryIds };
    }

    const updatedExpense = await prisma.expense.update({
      where: { id: parseInt(req.params.id) },
      data: {
        name,
        amount: amount ? parseFloat(amount) : undefined,
        categories: categoryConnectDisconnect,
        file: req.file ? req.file.filename : expense.file,
      },
      include: { categories: { include: { category: true } } },
    });

    res.json(updatedExpense);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// =======================
// Видалити витрату
// =======================
exports.deleteExpense = async (req, res) => {
  try {
    const expense = await prisma.expense.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!expense) return res.status(404).json({ error: "Expense not found" });
    if (req.user.role !== "admin" && req.user.id !== expense.userId) {
      return res.status(403).json({ error: "Доступ заборонено" });
    }

    if (expense.file) {
      const filePath = path.join("uploads", expense.file);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await prisma.expense.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: "Expense deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
