const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// ===============================
// Income Controller
// ===============================

// [1] Отримати всі доходи з фільтром, пошуком та пагінацією
exports.getAllIncomes = async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const userId = req.user.id;

    const { minAmount, maxAmount, startDate, endDate, categoryName, search, sort = 'date', order = 'desc' } = req.query;

    let filter = { userId };

    if (minAmount || maxAmount) {
        filter.amount = {};
        if (minAmount) filter.amount.gte = parseFloat(minAmount);
        if (maxAmount) filter.amount.lte = parseFloat(maxAmount);
    }

    if (startDate || endDate) {
        filter.date = {};
        if (startDate) filter.date.gte = new Date(startDate);
        if (endDate) {
            let end = new Date(endDate);
            end.setDate(end.getDate() + 1);
            filter.date.lt = end;
        }
    }

    if (search) filter.name = { contains: search, mode: 'insensitive' };
    if (categoryName) filter.categories = { some: { category: { name: { contains: categoryName, mode: 'insensitive' } } } };

    if (!['date', 'amount', 'id', 'name'].includes(sort.toLowerCase())) {
        return res.status(400).json({ error: "Недійсне поле сортування." });
    }

    const orderBy = { [sort]: order };

    try {
        const total = await prisma.income.count({ where: filter });
        const incomes = await prisma.income.findMany({
            where: filter,
            orderBy,
            skip,
            take: limit,
            include: { categories: { include: { category: true } } }
        });

        res.json({
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            data: incomes
        });
    } catch (error) {
        console.error('Помилка отримання доходів:', error);
        res.status(500).json({ error: 'Не вдалося отримати доходи.' });
    }
};

// [2] Отримати дохід по ID
exports.getIncomeById = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;

    try {
        const income = await prisma.income.findUnique({
            where: { id: parseInt(id) },
            include: { categories: { include: { category: true } } }
        });

        if (!income || income.userId !== userId) {
            return res.status(404).json({ error: "Дохід не знайдено або доступ заборонено." });
        }

        res.json(income);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// [3] Створити новий дохід
exports.createIncome = async (req, res) => {
    const { name, amount, date, categoryIds } = req.body;
    const userId = req.user.id;

    if (!amount || !name) return res.status(400).json({ error: "Name and Amount required" });

    try {
        const newIncome = await prisma.income.create({
            data: {
                name,
                amount: parseFloat(amount),
                date: date ? new Date(date) : undefined,
                userId,
                categories: {
                    create: categoryIds ? categoryIds.map(id => ({ categoryId: parseInt(id) })) : []
                }
            },
            include: { categories: { include: { category: true } } }
        });

        res.status(201).json(newIncome);
    } catch (error) {
        console.error('Помилка створення доходу:', error);
        res.status(500).json({ error: 'Не вдалося створити дохід.' });
    }
};

// [4] Оновити дохід
exports.updateIncome = async (req, res) => {
    const { id } = req.params;
    const { name, amount, date, categoryIds } = req.body;
    const userId = req.user.id;

    try {
        const existing = await prisma.income.findUnique({ where: { id: parseInt(id) } });
        if (!existing || existing.userId !== userId) {
            return res.status(404).json({ error: "Дохід не знайдено або доступ заборонено." });
        }

        const updatedIncome = await prisma.income.update({
            where: { id: parseInt(id) },
            data: {
                name: name || undefined,
                amount: amount ? parseFloat(amount) : undefined,
                date: date ? new Date(date) : undefined
            }
        });

        if (categoryIds) {
            await prisma.incomeCategory.deleteMany({ where: { incomeId: parseInt(id) } });
            await prisma.incomeCategory.createMany({
                data: categoryIds.map(categoryId => ({
                    incomeId: parseInt(id),
                    categoryId: parseInt(categoryId)
                }))
            });
        }

        const finalIncome = await prisma.income.findUnique({
            where: { id: parseInt(id) },
            include: { categories: { include: { category: true } } }
        });

        res.json(finalIncome);
    } catch (error) {
        console.error('Помилка оновлення доходу:', error);
        res.status(500).json({ error: error.message });
    }
};

// [5] Видалити дохід
exports.deleteIncome = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;

    try {
        const deleted = await prisma.income.deleteMany({ where: { id: parseInt(id), userId } });
        if (deleted.count === 0) {
            return res.status(404).json({ error: "Дохід не знайдено або доступ заборонено." });
        }
        res.json({ message: "Дохід успішно видалено." });
    } catch (error) {
        console.error('Помилка видалення доходу:', error);
        res.status(500).json({ error: error.message });
    }
};
