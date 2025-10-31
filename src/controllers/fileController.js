const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const fs = require("fs");
const path = require("path");

// =======================
// CRUD Файлів (Рівень 1-2)
// =======================

// Upload a file
exports.uploadFile = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Файл не надано." });

    const { filename, path: filePath, size, mimetype } = req.file;
    const userId = req.user.id;

    const newFile = await prisma.file.create({
      data: { userId, filename, filePath, size, mimetype },
    });

    res.status(201).json({ message: "Файл успішно завантажено.", file: newFile });
  } catch (error) {
    if (error instanceof multer.MulterError) {
      // Помилка Multer (розмір файлу)
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: error.message });
  }
};

// Get all files with pagination & search
exports.getAllFiles = async (req, res) => {
    try {
        const { page = 1, limit = 10, search } = req.query;
        const skip = (page - 1) * limit;
        const userId = req.user.id;

        const where = { userId };
        if (search) where.filename = { contains: search, mode: "insensitive" };

        const files = await prisma.file.findMany({
            skip: parseInt(skip),
            take: parseInt(limit),
            where,
            orderBy: { uploadedAt: "desc" },
        });

        const total = await prisma.file.count({ where });

        res.json({
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            totalPages: Math.ceil(total / limit),
            data: files,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get file by ID
exports.getFileById = async (req, res) => {
    try {
        const fileId = parseInt(req.params.id);
        const file = await prisma.file.findUnique({ where: { id: fileId } });
        if (!file) return res.status(404).json({ error: "Файл не знайдено." });

        if (req.user.role !== "admin" && req.user.id !== file.userId) {
            return res.status(403).json({ error: "Доступ заборонено" });
        }

        res.json(file);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Update file (replace)
exports.updateFile = async (req, res) => {
    try {
        const fileId = parseInt(req.params.id);
        const existingFile = await prisma.file.findUnique({ where: { id: fileId } });
        if (!existingFile) return res.status(404).json({ error: "Файл не знайдено." });

        if (req.user.role !== "admin" && req.user.id !== existingFile.userId) {
            return res.status(403).json({ error: "Доступ заборонено" });
        }

        if (!req.file) return res.status(400).json({ error: "Немає нового файлу для заміни." });

        if (fs.existsSync(existingFile.filePath)) fs.unlinkSync(existingFile.filePath);

        const { filename, path: filePath, size, mimetype } = req.file;
        const updatedFile = await prisma.file.update({
            where: { id: fileId },
            data: { filename, filePath, size, mimetype, uploadedAt: new Date() },
        });

        res.json({ message: "Файл оновлено", file: updatedFile });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Delete file
exports.deleteFile = async (req, res) => {
    try {
        const fileId = parseInt(req.params.id);
        const existingFile = await prisma.file.findUnique({ where: { id: fileId } });
        if (!existingFile) return res.status(404).json({ error: "Файл не знайдено." });

        if (req.user.role !== "admin" && req.user.id !== existingFile.userId) {
            return res.status(403).json({ error: "Доступ заборонено" });
        }

        if (fs.existsSync(existingFile.filePath)) fs.unlinkSync(existingFile.filePath);

        await prisma.file.delete({ where: { id: fileId } });

        res.json({ message: "Файл видалено." });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
