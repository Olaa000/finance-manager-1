const jwt = require("jsonwebtoken");

const SECRET_KEY = process.env.JWT_SECRET || "secret";

/**
 * 🔑 Middleware: Перевірка JWT
 */
function authenticateToken(req, res, next) {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) return res.status(401).json({ error: "Токен не знайдено" });

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.status(403).json({ error: "Недійсний токен" });
        req.user = user; // { id, role, iat, exp }
        next();
    });
}

/**
 * 👑 Middleware: Авторизація за ролями
 */
function authorizeRoles(...roles) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role))
            return res.status(403).json({ error: "Доступ заборонено (Недостатньо ролі)" });
        next();
    };
}

/**
 * 👥 Middleware: Доступ до власного профілю або admin
 */
function authorizeProfileAccess(req, res, next) {
    if (!req.user) return res.status(401).json({ error: "Не авторизовано" });

    const requestedUserId = req.params.id;
    const currentUserId = req.user.id.toString();
    const currentUserRole = req.user.role;

    if (currentUserRole === "admin" || currentUserId === requestedUserId) return next();

    return res.status(403).json({ error: "Доступ заборонено (чужий профіль)" });
}

module.exports = { authenticateToken, authorizeRoles, authorizeProfileAccess, SECRET_KEY };
