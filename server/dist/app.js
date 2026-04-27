"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const env_1 = require("./config/env");
const places_1 = __importDefault(require("./routes/places"));
const users_1 = __importDefault(require("./routes/users"));
const app = (0, express_1.default)();
app.use((0, cors_1.default)({ origin: env_1.NODE_ENV === 'development' ? '*' : process.env.FRONTEND_URL }));
app.use(express_1.default.json());
app.get('/api/saude', (_req, res) => {
    res.json({ status: 'ok' });
});
app.use('/api/lugares', places_1.default);
app.use('/api/usuarios', users_1.default);
app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ sucesso: false, erro: 'Erro interno inesperado.' });
});
exports.default = app;
//# sourceMappingURL=app.js.map