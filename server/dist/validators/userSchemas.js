"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginUsuarioSchema = exports.criarUsuarioSchema = void 0;
const zod_1 = require("zod");
exports.criarUsuarioSchema = zod_1.z.object({
    nome: zod_1.z
        .string()
        .min(2, 'Informe pelo menos 2 caracteres.')
        .max(120, 'Nome muito longo.'),
    email: zod_1.z
        .string()
        .email('E-mail inválido.')
        .max(180, 'E-mail muito longo.'),
    senha: zod_1.z
        .string()
        .min(8, 'A senha precisa ter pelo menos 8 caracteres.')
        .max(128, 'Senha muito longa.'),
    pronome: zod_1.z
        .string()
        .max(60, 'Pronome muito longo.')
        .optional()
        .transform((value) => value?.trim() || undefined),
    avatarUrl: zod_1.z
        .string()
        .url('Informe uma URL válida.')
        .max(255, 'URL muito longa.')
        .optional()
});
exports.loginUsuarioSchema = zod_1.z.object({
    email: zod_1.z.string().email('E-mail inválido.'),
    senha: zod_1.z.string().min(1, 'Informe sua senha.')
});
//# sourceMappingURL=userSchemas.js.map