import { Router } from 'express';
import {
  atualizarLugar,
  buscarLugarPorId,
  criarAvaliacao,
  criarLugar,
  listarAvaliacoes,
  listarLugares,
  removerLugar
} from '../services/placeService';
import { buscarLugaresGoogle } from '../services/googlePlacesService';
import {
  AtualizarLugarDTO,
  CriarAvaliacaoDTO,
  CriarLugarDTO,
  atualizarLugarSchema,
  criarAvaliacaoSchema,
  criarLugarSchema,
  filtroLugarSchema,
  googlePlacesFiltroSchema
} from '../validators/placeSchemas';

const router = Router();

function formatarErro(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return 'Erro inesperado.';
}

router.get('/', async (req, res) => {
  try {
    const parseResult = filtroLugarSchema.safeParse({
      categoria: req.query.categoria,
      notaMinima: req.query.notaMinima,
      amenidades: req.query.amenidades,
      busca: req.query.busca,
      latitudeMin: req.query.latitudeMin,
      latitudeMax: req.query.latitudeMax,
      longitudeMin: req.query.longitudeMin,
      longitudeMax: req.query.longitudeMax
    });

    if (!parseResult.success) {
      return res.status(400).json({
        sucesso: false,
        erro: 'Filtros inválidos.',
        detalhes: parseResult.error.flatten()
      });
    }

    const filtros = parseResult.data;
    const amenidadesFiltradas = Array.isArray(filtros.amenidades)
      ? filtros.amenidades
      : filtros.amenidades
        ? filtros.amenidades.split(',').map((item) => item.trim()).filter(Boolean)
        : undefined;

    const lista = await listarLugares({
      ...filtros,
      amenidades: amenidadesFiltradas
    });

    res.json({ sucesso: true, dados: lista });
  } catch (erro) {
    res.status(500).json({ sucesso: false, erro: formatarErro(erro) });
  }
});

router.get('/externo/google', async (req, res) => {
  try {
    const parseResult = googlePlacesFiltroSchema.safeParse({
      latitude: req.query.latitude,
      longitude: req.query.longitude,
      raio: req.query.raio,
      palavraChave: req.query.palavraChave,
      tipo: req.query.tipo
    });

    if (!parseResult.success) {
      return res.status(400).json({
        sucesso: false,
        erro: 'Parâmetros inválidos para consulta ao Google Places.',
        detalhes: parseResult.error.flatten()
      });
    }

    const filtros = parseResult.data;

    const resultados = await buscarLugaresGoogle({
      latitude: filtros.latitude,
      longitude: filtros.longitude,
      radius: filtros.raio,
      keyword: filtros.palavraChave,
      type: filtros.tipo
    });

    res.json({ sucesso: true, dados: resultados });
  } catch (erro) {
    const status = erro instanceof Error && 'statusCode' in erro ? Number((erro as { statusCode?: number }).statusCode) || 500 : 500;
    res.status(status).json({ sucesso: false, erro: formatarErro(erro) });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const lugar = await buscarLugarPorId(req.params.id);

    if (!lugar) {
      return res.status(404).json({ sucesso: false, erro: 'Lugar não encontrado.' });
    }

    res.json({ sucesso: true, dados: lugar });
  } catch (erro) {
    res.status(400).json({ sucesso: false, erro: formatarErro(erro) });
  }
});

router.post('/', async (req, res) => {
  try {
    const parseResult = criarLugarSchema.safeParse(req.body as CriarLugarDTO);

    if (!parseResult.success) {
      return res.status(400).json({
        sucesso: false,
        erro: 'Dados inválidos.',
        detalhes: parseResult.error.flatten()
      });
    }

    const lugar = await criarLugar(parseResult.data);
    res.status(201).json({ sucesso: true, dados: lugar });
  } catch (erro) {
    res.status(400).json({ sucesso: false, erro: formatarErro(erro) });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const parseResult = atualizarLugarSchema.safeParse(req.body as AtualizarLugarDTO);

    if (!parseResult.success) {
      return res.status(400).json({
        sucesso: false,
        erro: 'Dados inválidos.',
        detalhes: parseResult.error.flatten()
      });
    }

    const atualizado = await atualizarLugar(req.params.id, parseResult.data);

    if (!atualizado) {
      return res.status(404).json({ sucesso: false, erro: 'Lugar não encontrado.' });
    }

    res.json({ sucesso: true, dados: atualizado });
  } catch (erro) {
    res.status(400).json({ sucesso: false, erro: formatarErro(erro) });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await removerLugar(req.params.id);
    res.status(204).send();
  } catch (erro) {
    res.status(400).json({ sucesso: false, erro: formatarErro(erro) });
  }
});

router.post('/:id/avaliacoes', async (req, res) => {
  try {
    const parseResult = criarAvaliacaoSchema.safeParse(req.body as CriarAvaliacaoDTO);

    if (!parseResult.success) {
      return res.status(400).json({
        sucesso: false,
        erro: 'Dados inválidos.',
        detalhes: parseResult.error.flatten()
      });
    }

    const avaliacao = await criarAvaliacao(req.params.id, parseResult.data);
    res.status(201).json({ sucesso: true, dados: avaliacao });
  } catch (erro) {
    res.status(400).json({ sucesso: false, erro: formatarErro(erro) });
  }
});

router.get('/:id/avaliacoes', async (req, res) => {
  try {
    const avaliacoes = await listarAvaliacoes(req.params.id);
    res.json({ sucesso: true, dados: avaliacoes });
  } catch (erro) {
    res.status(400).json({ sucesso: false, erro: formatarErro(erro) });
  }
});

export default router;
