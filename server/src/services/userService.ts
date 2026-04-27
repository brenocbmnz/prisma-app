import bcrypt from 'bcryptjs';
import UserModel, { type User } from '../models/User';
import { type CriarUsuarioDTO, type LoginUsuarioDTO } from '../validators/userSchemas';

export type UsuarioPublico = Omit<User, 'senhaHash'> & {
  _id: string;
};

function serializarUsuario(usuario: Record<string, unknown>): UsuarioPublico {
  const { senhaHash: _senhaHash, __v: _versao, _id } = usuario;
  const dados = { ...usuario } as Record<string, unknown>;

  delete (dados as Record<string, unknown>).senhaHash;
  delete (dados as Record<string, unknown>).__v;
  delete (dados as Record<string, unknown>)._id;

  let idComoString: string | undefined;

  if (typeof _id === 'string') {
    idComoString = _id;
  } else if (_id && typeof _id === 'object' && 'toString' in _id) {
    idComoString = (_id as { toString: () => string }).toString();
  }

  if (!idComoString) {
    throw new Error('Não foi possível serializar os dados do usuário.');
  }

  return {
    ...(dados as Omit<User, 'senhaHash'>),
    _id: idComoString
  };
}

export async function criarUsuario(dados: CriarUsuarioDTO) {
  const emailNormalizado = dados.email.trim().toLowerCase();
  const nomeNormalizado = dados.nome.trim();

  const existente = await UserModel.findOne({ email: emailNormalizado }).lean().exec();

  if (existente) {
    throw new Error('Já existe um usuário com este e-mail.');
  }

  const senhaHash = await bcrypt.hash(dados.senha, 10);

  const usuario = await UserModel.create({
    nome: nomeNormalizado,
    email: emailNormalizado,
    senhaHash,
    pronome: dados.pronome,
    avatarUrl: dados.avatarUrl
  });

  return serializarUsuario(usuario.toObject({ versionKey: false }));
}

export async function autenticarUsuario(dados: LoginUsuarioDTO) {
  const emailNormalizado = dados.email.trim().toLowerCase();

  const usuario = await UserModel.findOne({ email: emailNormalizado }).lean().exec();

  if (!usuario) {
    throw new Error('Credenciais inválidas.');
  }

  const senhaValida = await bcrypt.compare(dados.senha, usuario.senhaHash);

  if (!senhaValida) {
    throw new Error('Credenciais inválidas.');
  }

  return serializarUsuario(usuario as Record<string, unknown>);
}
