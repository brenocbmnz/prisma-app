import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 10000
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const mensagem = error.response?.data?.erro ?? 'Não foi possível completar a solicitação.';
    return Promise.reject(new Error(mensagem));
  }
);
