export interface User {
  _id: string;
  nome: string;
  email: string;
  pronome?: string;
  avatarUrl?: string;
  criadoEm: string;
  atualizadoEm: string;
}

export interface NovoUsuarioPayload {
  nome: string;
  email: string;
  senha: string;
  pronome?: string;
  avatarUrl?: string;
}
