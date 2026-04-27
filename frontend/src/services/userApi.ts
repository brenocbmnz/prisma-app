import { api } from './api';
import type { NovoUsuarioPayload, User } from '../types/user';

export async function criarUsuario(payload: NovoUsuarioPayload): Promise<User> {
  const resposta = await api.post('/usuarios', payload);
  return resposta.data.dados as User;
}

export async function autenticarUsuario(payload: { email: string; senha: string }): Promise<User> {
  const resposta = await api.post('/usuarios/login', payload);
  return resposta.data.dados as User;
}
