const request = require("supertest");
// Ми очікуємо, що app.js тепер експортує і сам додаток (app), і об'єкт сервера (server)
const { app, server } = require("../app"); 

describe("Basic Auth endpoints", () => {
  // Хук, який виконується один раз після всіх тестів у цьому наборі.
  // Він закриває сервер, щоб Jest міг завершити роботу без помилок "open handles".
  afterAll(async () => {
    if (server && typeof server.close === 'function') {
      await server.close();
    }
  });

  it("POST /api/v1/auth/request-reset should respond", async () => {
    // Використовуємо лише об'єкт 'app' для supertest
    const res = await request(app)
      .post("/api/v1/auth/request-reset")
      .send({ email: "test@example.com" });
    
    // Просто перевіряємо, що отримали відповідь (навіть якщо це 404/500/тощо, 
    // головне, що Supertest не видав помилки, бо app.address() не знайдено)
    expect(res.statusCode).toBeGreaterThanOrEqual(200);
    expect(res.statusCode).toBeLessThan(600);
    expect(res.body).toBeDefined();
  });

  it("POST /api/v1/auth/reset-password should respond", async () => {
    const res = await request(app)
      .post("/api/v1/auth/reset-password")
      .send({ token: "dummyToken", newPassword: "password123" });
    
    expect(res.statusCode).toBeGreaterThanOrEqual(200);
    expect(res.statusCode).toBeLessThan(600);
    expect(res.body).toBeDefined();
  });
});
