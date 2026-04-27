import { Router } from 'express';
import { autenticarUsuario, criarUsuario } from '../services/userService';
import {
  criarUsuarioSchema,
  loginUsuarioSchema,
  type CriarUsuarioDTO,
  type LoginUsuarioDTO
} from '../validators/userSchemas';

const router = Router();

function formatarErro(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return 'Erro inesperado.';
}

router.post('/', async (req, res) => {
  try {
    const parseResult = criarUsuarioSchema.safeParse(req.body as CriarUsuarioDTO);

    if (!parseResult.success) {
      return res.status(400).json({
        sucesso: false,
        erro: 'Dados inválidos.',
        detalhes: parseResult.error.flatten()
      });
    }

    const usuario = await criarUsuario(parseResult.data);

    res.status(201).json({ sucesso: true, dados: usuario });
  } catch (erro) {
    res.status(400).json({ sucesso: false, erro: formatarErro(erro) });
  }
});

router.post('/login', async (req, res) => {
  try {
    const parseResult = loginUsuarioSchema.safeParse(req.body as LoginUsuarioDTO);

    if (!parseResult.success) {
      return res.status(400).json({
        sucesso: false,
        erro: 'Dados inválidos.',
        detalhes: parseResult.error.flatten()
      });
    }

    const usuario = await autenticarUsuario(parseResult.data);

    res.json({ sucesso: true, dados: usuario });
  } catch (erro) {
    res.status(401).json({ sucesso: false, erro: formatarErro(erro) });
  }
});

export default router;
