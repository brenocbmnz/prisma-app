"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.googlePlacesFiltroSchema = exports.filtroLugarSchema = exports.criarAvaliacaoSchema = exports.atualizarLugarSchema = exports.criarLugarSchema = exports.amenidadeEnum = exports.amenidadesPermitidas = void 0;
const zod_1 = require("zod");
exports.amenidadesPermitidas = [
    'banheiro_genero_neutro',
    'treinamento_pronomes',
    'apoio_trans',
    'acessibilidade',
    'seguranca',
    'wifi_gratuito',
    'pet_friendly',
    'outros'
];
exports.amenidadeEnum = zod_1.z.enum(exports.amenidadesPermitidas);
exports.criarLugarSchema = zod_1.z.object({
    nome: zod_1.z.string().min(3, 'Informe um nome com pelo menos 3 caracteres.'),
    descricao: zod_1.z.string().max(500).optional(),
    categoria: zod_1.z.enum(['cafe', 'bar', 'saude', 'educacao', 'cultura', 'servico', 'outro']),
    latitude: zod_1.z.number().min(-90).max(90),
    longitude: zod_1.z.number().min(-180).max(180),
    endereco: zod_1.z.string().max(255).optional(),
    contato: zod_1.z.string().max(255).optional(),
    amenidades: zod_1.z.array(exports.amenidadeEnum).max(10).optional().default([])
});
exports.atualizarLugarSchema = exports.criarLugarSchema.partial();
exports.criarAvaliacaoSchema = zod_1.z.object({
    nota: zod_1.z.number().int().min(1).max(5),
    comentario: zod_1.z.string().max(500).optional(),
    marcadores: zod_1.z.array(exports.amenidadeEnum).max(10).optional().default([])
});
exports.filtroLugarSchema = zod_1.z.object({
    categoria: zod_1.z.string().optional(),
    notaMinima: zod_1.z.coerce.number().min(1).max(5).optional(),
    amenidades: zod_1.z
        .union([
        zod_1.z.array(zod_1.z.string()),
        zod_1.z.string()
    ])
        .optional(),
    busca: zod_1.z.string().trim().min(1).optional(),
    latitudeMin: zod_1.z.coerce.number().min(-90).max(90).optional(),
    latitudeMax: zod_1.z.coerce.number().min(-90).max(90).optional(),
    longitudeMin: zod_1.z.coerce.number().min(-180).max(180).optional(),
    longitudeMax: zod_1.z.coerce.number().min(-180).max(180).optional()
});
exports.googlePlacesFiltroSchema = zod_1.z.object({
    latitude: zod_1.z.coerce.number().min(-90).max(90),
    longitude: zod_1.z.coerce.number().min(-180).max(180),
    raio: zod_1.z.coerce.number().min(50).max(50000).optional().default(1500),
    palavraChave: zod_1.z.string().trim().min(1).optional(),
    tipo: zod_1.z.string().trim().min(1).optional()
});
//# sourceMappingURL=placeSchemas.js.map