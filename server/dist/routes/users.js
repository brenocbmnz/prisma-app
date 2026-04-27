"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const userService_1 = require("../services/userService");
const userSchemas_1 = require("../validators/userSchemas");
const router = (0, express_1.Router)();
function formatarErro(error) {
    if (error instanceof Error) {
        return error.message;
    }
    return 'Erro inesperado.';
}
router.post('/', async (req, res) => {
    try {
        const parseResult = userSchemas_1.criarUsuarioSchema.safeParse(req.body);
        if (!parseResult.success) {
            return res.status(400).json({
                sucesso: false,
                erro: 'Dados inválidos.',
                detalhes: parseResult.error.flatten()
            });
        }
        const usuario = await (0, userService_1.criarUsuario)(parseResult.data);
        res.status(201).json({ sucesso: true, dados: usuario });
    }
    catch (erro) {
        res.status(400).json({ sucesso: false, erro: formatarErro(erro) });
    }
});
router.post('/login', async (req, res) => {
    try {
        const parseResult = userSchemas_1.loginUsuarioSchema.safeParse(req.body);
        if (!parseResult.success) {
            return res.status(400).json({
                sucesso: false,
                erro: 'Dados inválidos.',
                detalhes: parseResult.error.flatten()
            });
        }
        const usuario = await (0, userService_1.autenticarUsuario)(parseResult.data);
        res.json({ sucesso: true, dados: usuario });
    }
    catch (erro) {
        res.status(401).json({ sucesso: false, erro: formatarErro(erro) });
    }
});
exports.default = router;
//# sourceMappingURL=users.js.map