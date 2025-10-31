const express = require('express');
const router = express.Router();
const fileController = require('../controllers/fileController');
const { uploadSingle } = require('../modules/fileStorage');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

/**
 * @swagger
 * tags:
 *   name: Files
 *   description: Operations for uploading and managing files (receipts, documents)
 */

/**
 * @swagger
 * /api/v1/files:
 *   post:
 *     summary: Upload a single file
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - document
 *             properties:
 *               document:
 *                 type: string
 *                 format: binary
 *                 description: File to upload (image or PDF)
 *     responses:
 *       201:
 *         description: File uploaded successfully
 *       400:
 *         description: Validation error
 */
router.post(
    '/',
    authenticateToken,
    uploadSingle('document'),
    fileController.uploadFile
);

/**
 * @swagger
 * /api/v1/files/{id}:
 *   get:
 *     summary: Get a file by ID
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: File ID
 *     responses:
 *       200:
 *         description: File found
 *       403:
 *         description: Access forbidden
 *       404:
 *         description: File not found
 */
router.get('/:id', authenticateToken, fileController.getFileById);

/**
 * @swagger
 * /api/v1/files:
 *   get:
 *     summary: Get all user files with pagination and search
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by file name
 *     responses:
 *       200:
 *         description: List of user files
 */
router.get('/', authenticateToken, fileController.getAllFiles);

/**
 * @swagger
 * /api/v1/files/{id}:
 *   put:
 *     summary: Update a file (replace file)
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: File ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - document
 *             properties:
 *               document:
 *                 type: string
 *                 format: binary
 *                 description: New file to replace existing
 *     responses:
 *       200:
 *         description: File updated successfully
 *       400:
 *         description: Validation error
 *       403:
 *         description: Access forbidden
 *       404:
 *         description: File not found
 */
router.put('/:id', authenticateToken, uploadSingle('document'), fileController.updateFile);

/**
 * @swagger
 * /api/v1/files/{id}:
 *   delete:
 *     summary: Delete a file
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: File ID
 *     responses:
 *       200:
 *         description: File deleted successfully
 *       403:
 *         description: Access forbidden
 *       404:
 *         description: File not found
 */
router.delete('/:id', authenticateToken, fileController.deleteFile);

module.exports = router;
