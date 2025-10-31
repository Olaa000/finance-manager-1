require("dotenv").config(); // Підключаємо .env
const express = require("express");
const app = express();
// Використовуємо 3000 лише як значення за замовчуванням
const DEFAULT_PORT = 3000;
const port = process.env.PORT || DEFAULT_PORT;

const swaggerUi = require("swagger-ui-express");
const swaggerJsdoc = require("swagger-jsdoc");
const { authenticateToken, authorizeRoles } = require("./src/middleware/auth");


// Підключаємо роутери
const userRoutes = require("./src/routes/userRoutes");
const incomeRoutes = require("./src/routes/incomeRoutes");
const fileRoutes = require("./src/routes/fileRoutes");
const expenseRoutes = require("./src/routes/expenseRoutes");
const categoryRoutes = require("./src/routes/categoryRoutes");
const statsRoutes = require("./src/routes/statsRoutes");
const authRoutes = require("./src/routes/authRoutes");

// Middleware для JSON
app.use(express.json());

// Swagger конфігурація з JWT Authorize
const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Finance Manager API",
      version: "1.0.0",
      description: "API для керування фінансами користувачів",
    },
    servers: [{ url: `http://localhost:${port}` }], // Використовуємо динамічний порт
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  apis: ["./src/routes/*.js"]

};

const swaggerSpec = swaggerJsdoc(options);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Підключаємо роутери
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/incomes", authenticateToken, incomeRoutes);
app.use("/api/v1/files", fileRoutes);
app.use("/api/v1/expenses", authenticateToken, expenseRoutes);
app.use("/categories", authenticateToken, categoryRoutes);
app.use("/api/stats", authenticateToken, statsRoutes);
app.use("/api/v1/auth", authRoutes); // <-- додано
// Root route
app.get("/", (req, res) => {
  res.json({ message: "Finance Manager API is running" });
});

let server; // Об'єкт сервера, який повертає listen()

// Запуск сервера, лише якщо файл викликано безпосередньо (не тестами)
if (require.main === module) {
  server = app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
    console.log(`Swagger docs: http://localhost:${port}/api-docs`);
  });
} else {
  // Коли app.js імпортується (наприклад, для тестів), 
  // він НЕ слухає порт. Supertest сам подбає про це.
  server = { close: (cb) => { if (cb) cb(); } }; // Мок-об'єкт для Jest, якщо listen не викликався
}

// Експортуємо Express-додаток (для Supertest) і об'єкт сервера (для закриття)
module.exports = { app, server };
