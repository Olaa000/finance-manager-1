const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// =======================
// Отримати всі категорії з пошуком, фільтрацією та сортуванням
// =======================
exports.getAllCategories = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, sort = "name", order = "asc" } = req.query;
    const skip = (page - 1) * limit;

    const where = {};
    if (search) {
      where.name = { contains: search, mode: "insensitive" };
    }

    const allowedSortFields = ["name", "id", "type"];
    const allowedOrder = ["asc", "desc"];
    const orderBy = {};
    if (allowedSortFields.includes(sort) && allowedOrder.includes(order.toLowerCase())) {
      orderBy[sort] = order.toLowerCase();
    } else {
      orderBy["name"] = "asc";
    }

    const categories = await prisma.category.findMany({
      skip: parseInt(skip),
      take: parseInt(limit),
      where,
      orderBy,
    });

    const total = await prisma.category.count({ where });

    res.json({
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      totalPages: Math.ceil(total / limit),
      data: categories,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// =======================
// Отримати категорію по ID
// =======================
exports.getCategoryById = async (req, res) => {
  try {
    const category = await prisma.category.findUnique({
      where: { id: parseInt(req.params.id) },
    });
    if (!category) return res.status(404).json({ error: "Category not found" });
    res.json(category);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// =======================
// Створити категорію (тільки адміністратор)
// =======================
exports.createCategory = async (req, res) => {
  try {
    const { name, type } = req.body;
    if (!name || !type) return res.status(400).json({ error: "Name and type required" });

    const existing = await prisma.category.findUnique({ where: { name } });
    if (existing) return res.status(400).json({ error: "Категорія вже існує" });

    const newCategory = await prisma.category.create({ data: { name, type } });
    res.status(201).json(newCategory);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// =======================
// Оновити категорію (тільки адміністратор)
// =======================
exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, type } = req.body;

    const category = await prisma.category.findUnique({ where: { id: parseInt(id) } });
    if (!category) return res.status(404).json({ error: "Category not found" });

    const updatedCategory = await prisma.category.update({
      where: { id: parseInt(id) },
      data: { name, type },
    });

    res.json(updatedCategory);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// =======================
// Видалити категорію (тільки адміністратор)
// =======================
exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await prisma.category.findUnique({ where: { id: parseInt(id) } });
    if (!category) return res.status(404).json({ error: "Category not found" });

    await prisma.category.delete({ where: { id: parseInt(id) } });
    res.json({ message: "Category deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
