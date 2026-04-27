"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.criarUsuario = criarUsuario;
exports.autenticarUsuario = autenticarUsuario;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const User_1 = __importDefault(require("../models/User"));
function serializarUsuario(usuario) {
    const { senhaHash: _senhaHash, __v: _versao, _id } = usuario;
    const dados = { ...usuario };
    delete dados.senhaHash;
    delete dados.__v;
    delete dados._id;
    let idComoString;
    if (typeof _id === 'string') {
        idComoString = _id;
    }
    else if (_id && typeof _id === 'object' && 'toString' in _id) {
        idComoString = _id.toString();
    }
    if (!idComoString) {
        throw new Error('Não foi possível serializar os dados do usuário.');
    }
    return {
        ...dados,
        _id: idComoString
    };
}
async function criarUsuario(dados) {
    const emailNormalizado = dados.email.trim().toLowerCase();
    const nomeNormalizado = dados.nome.trim();
    const existente = await User_1.default.findOne({ email: emailNormalizado }).lean().exec();
    if (existente) {
        throw new Error('Já existe um usuário com este e-mail.');
    }
    const senhaHash = await bcryptjs_1.default.hash(dados.senha, 10);
    const usuario = await User_1.default.create({
        nome: nomeNormalizado,
        email: emailNormalizado,
        senhaHash,
        pronome: dados.pronome,
        avatarUrl: dados.avatarUrl
    });
    return serializarUsuario(usuario.toObject({ versionKey: false }));
}
async function autenticarUsuario(dados) {
    const emailNormalizado = dados.email.trim().toLowerCase();
    const usuario = await User_1.default.findOne({ email: emailNormalizado }).lean().exec();
    if (!usuario) {
        throw new Error('Credenciais inválidas.');
    }
    const senhaValida = await bcryptjs_1.default.compare(dados.senha, usuario.senhaHash);
    if (!senhaValida) {
        throw new Error('Credenciais inválidas.');
    }
    return serializarUsuario(usuario);
}
//# sourceMappingURL=userService.js.map