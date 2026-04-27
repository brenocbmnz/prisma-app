"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listarLugares = listarLugares;
exports.buscarLugarPorId = buscarLugarPorId;
exports.criarLugar = criarLugar;
exports.atualizarLugar = atualizarLugar;
exports.removerLugar = removerLugar;
exports.criarAvaliacao = criarAvaliacao;
exports.listarAvaliacoes = listarAvaliacoes;
const mongoose_1 = require("mongoose");
const Place_1 = __importDefault(require("../models/Place"));
const Review_1 = __importDefault(require("../models/Review"));
function escapeRegex(texto) {
    return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
function normalizarAmenidades(amenidades) {
    if (Array.isArray(amenidades)) {
        return amenidades.filter((item) => typeof item === 'string');
    }
    return [];
}
function garantirObjectId(id) {
    if (!mongoose_1.Types.ObjectId.isValid(id)) {
        throw new Error('Identificador inválido.');
    }
    return new mongoose_1.Types.ObjectId(id);
}
async function listarLugares(filtro = {}) {
    const { categoria, notaMinima, amenidades, busca, latitudeMin, latitudeMax, longitudeMin, longitudeMax } = filtro;
    const matchConditions = [];
    if (categoria) {
        matchConditions.push({ categoria });
    }
    if (amenidades && amenidades.length) {
        matchConditions.push({ amenidades: { $all: amenidades } });
    }
    if (typeof latitudeMin === 'number' && typeof latitudeMax === 'number' && latitudeMin <= latitudeMax) {
        matchConditions.push({ latitude: { $gte: latitudeMin, $lte: latitudeMax } });
    }
    if (typeof longitudeMin === 'number' && typeof longitudeMax === 'number') {
        if (longitudeMin <= longitudeMax) {
            matchConditions.push({ longitude: { $gte: longitudeMin, $lte: longitudeMax } });
        }
        else {
            matchConditions.push({
                $or: [
                    { longitude: { $gte: longitudeMin } },
                    { longitude: { $lte: longitudeMax } }
                ]
            });
        }
    }
    const termoBusca = busca?.trim();
    if (termoBusca) {
        const regex = new RegExp(escapeRegex(termoBusca), 'i');
        matchConditions.push({
            $or: [
                { nome: regex },
                { descricao: regex },
                { endereco: regex }
            ]
        });
    }
    const matchStage = matchConditions.length
        ? matchConditions.length === 1
            ? matchConditions[0]
            : { $and: matchConditions }
        : {};
    const pipeline = [
        { $match: matchStage },
        {
            $lookup: {
                from: 'reviews',
                localField: '_id',
                foreignField: 'lugar',
                as: 'avaliacoes'
            }
        },
        {
            $addFields: {
                mediaNota: {
                    $cond: [
                        { $gt: [{ $size: '$avaliacoes' }, 0] },
                        { $avg: '$avaliacoes.nota' },
                        null
                    ]
                },
                totalAvaliacoes: { $size: '$avaliacoes' }
            }
        },
        {
            $project: {
                avaliacoes: 0
            }
        }
    ];
    if (notaMinima) {
        pipeline.push({
            $match: {
                mediaNota: { $ne: null, $gte: notaMinima }
            }
        });
    }
    pipeline.push({ $sort: { criadoEm: -1 } });
    const resultados = (await Place_1.default.aggregate(pipeline).exec()).map((lugar) => ({
        ...lugar,
        amenidades: normalizarAmenidades(lugar.amenidades)
    }));
    return resultados;
}
async function buscarLugarPorId(id) {
    const objectId = garantirObjectId(id);
    const lugar = await Place_1.default.findById(objectId)
        .lean()
        .exec();
    if (!lugar) {
        return null;
    }
    const avaliacoes = await Review_1.default.find({ lugar: objectId })
        .sort({ criadoEm: -1 })
        .lean()
        .exec();
    const totalAvaliacoes = avaliacoes.length;
    const mediaNota = totalAvaliacoes
        ? avaliacoes.reduce((acc, avaliacao) => acc + avaliacao.nota, 0) / totalAvaliacoes
        : null;
    return {
        ...lugar,
        amenidades: normalizarAmenidades(lugar.amenidades),
        avaliacoes,
        mediaNota,
        totalAvaliacoes
    };
}
async function criarLugar(dados) {
    const existente = await Place_1.default.findOne({
        nome: dados.nome,
        latitude: dados.latitude,
        longitude: dados.longitude
    })
        .lean()
        .exec();
    if (existente) {
        throw new Error('Já existe um lugar com o mesmo nome nestas coordenadas.');
    }
    const lugar = await Place_1.default.create({
        ...dados,
        amenidades: dados.amenidades ?? []
    });
    return lugar.toObject();
}
async function atualizarLugar(id, dados) {
    const objectId = garantirObjectId(id);
    const atualizado = await Place_1.default.findByIdAndUpdate(objectId, { ...dados }, { new: true })
        .lean()
        .exec();
    return atualizado;
}
async function removerLugar(id) {
    const objectId = garantirObjectId(id);
    await Review_1.default.deleteMany({ lugar: objectId }).exec();
    await Place_1.default.findByIdAndDelete(objectId).exec();
}
async function criarAvaliacao(placeId, dados) {
    const objectId = garantirObjectId(placeId);
    const lugar = await Place_1.default.findById(objectId).lean().exec();
    if (!lugar) {
        throw new Error('Lugar não encontrado.');
    }
    const avaliacao = await Review_1.default.create({
        ...dados,
        marcadores: dados.marcadores ?? [],
        lugar: objectId
    });
    return avaliacao.toObject();
}
async function listarAvaliacoes(placeId) {
    const objectId = garantirObjectId(placeId);
    const avaliacoes = await Review_1.default.find({ lugar: objectId })
        .sort({ criadoEm: -1 })
        .lean()
        .exec();
    return avaliacoes;
}
//# sourceMappingURL=placeService.js.map