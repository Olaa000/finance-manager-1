const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// [1] Загальна статистика доходів та витрат
exports.getSummary = async (req, res) => {
  try {
    const userId = req.user.role !== "admin" ? req.user.id : undefined;

    const totalIncome = await prisma.income.aggregate({
      where: userId ? { userId } : {},
      _sum: { amount: true },
    });

    const totalExpense = await prisma.expense.aggregate({
      where: userId ? { userId } : {},
      _sum: { amount: true },
    });

    res.json({
      totalIncome: totalIncome._sum.amount || 0,
      totalExpense: totalExpense._sum.amount || 0,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// [2] Статистика за категоріями (з пагінацією)
exports.getStatsByCategory = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;
    const userId = req.user.role !== "admin" ? req.user.id : undefined;

    const incomeStats = await prisma.incomeCategory.findMany({
      where: userId ? { income: { userId } } : {},
      include: { income: true, category: true },
      skip: parseInt(skip),
      take: parseInt(limit),
    });

    const expenseStats = await prisma.expenseCategory.findMany({
      where: userId ? { expense: { userId } } : {},
      include: { expense: true, category: true },
      skip: parseInt(skip),
      take: parseInt(limit),
    });

    const totalIncomeCategories = await prisma.incomeCategory.count({
      where: userId ? { income: { userId } } : {},
    });

    const totalExpenseCategories = await prisma.expenseCategory.count({
      where: userId ? { expense: { userId } } : {},
    });

    res.json({
      page: parseInt(page),
      limit: parseInt(limit),
      totalIncomeCategories,
      totalExpenseCategories,
      incomeStats,
      expenseStats,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// [3] Статистика за користувачами (тільки для адміна)
exports.getStatsByUser = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Доступ заборонено" });
    }

    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const incomeStatsAll = await prisma.income.groupBy({
      by: ["userId"],
      _sum: { amount: true },
    });

    const expenseStatsAll = await prisma.expense.groupBy({
      by: ["userId"],
      _sum: { amount: true },
    });

    const incomeStats = incomeStatsAll.slice(skip, skip + parseInt(limit));
    const expenseStats = expenseStatsAll.slice(skip, skip + parseInt(limit));

    res.json({
      page: parseInt(page),
      limit: parseInt(limit),
      totalIncomeUsers: incomeStatsAll.length,
      totalExpenseUsers: expenseStatsAll.length,
      incomeStats,
      expenseStats,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
