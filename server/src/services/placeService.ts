import { Types, type PipelineStage } from 'mongoose';
import PlaceModel, { type Place } from '../models/Place';
import ReviewModel from '../models/Review';
import {
  AtualizarLugarDTO,
  CriarAvaliacaoDTO,
  CriarLugarDTO
} from '../validators/placeSchemas';

export type FiltroLugar = {
  categoria?: string;
  notaMinima?: number;
  amenidades?: string[];
  busca?: string;
  latitudeMin?: number;
  latitudeMax?: number;
  longitudeMin?: number;
  longitudeMax?: number;
};

type LugarComEstatisticas = Place & {
  mediaNota: number | null;
  totalAvaliacoes: number;
};

function escapeRegex(texto: string) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizarAmenidades(amenidades: unknown): string[] {
  if (Array.isArray(amenidades)) {
    return amenidades.filter((item): item is string => typeof item === 'string');
  }

  return [];
}

function garantirObjectId(id: string) {
  if (!Types.ObjectId.isValid(id)) {
    throw new Error('Identificador inválido.');
  }

  return new Types.ObjectId(id);
}

export async function listarLugares(filtro: FiltroLugar = {}) {
  const { categoria, notaMinima, amenidades, busca, latitudeMin, latitudeMax, longitudeMin, longitudeMax } = filtro;

  const matchConditions: Record<string, unknown>[] = [];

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
    } else {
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

  const pipeline: PipelineStage[] = [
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

  const resultados = (await PlaceModel.aggregate<LugarComEstatisticas>(pipeline).exec()).map(
    (lugar) => ({
      ...lugar,
      amenidades: normalizarAmenidades(lugar.amenidades)
    })
  );

  return resultados;
}

export async function buscarLugarPorId(id: string) {
  const objectId = garantirObjectId(id);

  const lugar = await PlaceModel.findById(objectId)
    .lean()
    .exec();

  if (!lugar) {
    return null;
  }

  const avaliacoes = await ReviewModel.find({ lugar: objectId })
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

export async function criarLugar(dados: CriarLugarDTO) {
  const existente = await PlaceModel.findOne({
    nome: dados.nome,
    latitude: dados.latitude,
    longitude: dados.longitude
  })
    .lean()
    .exec();

  if (existente) {
    throw new Error('Já existe um lugar com o mesmo nome nestas coordenadas.');
  }

  const lugar = await PlaceModel.create({
    ...dados,
    amenidades: dados.amenidades ?? []
  });

  return lugar.toObject();
}

export async function atualizarLugar(id: string, dados: AtualizarLugarDTO) {
  const objectId = garantirObjectId(id);

  const atualizado = await PlaceModel.findByIdAndUpdate(
    objectId,
    { ...dados },
    { new: true }
  )
    .lean()
    .exec();

  return atualizado;
}

export async function removerLugar(id: string) {
  const objectId = garantirObjectId(id);
  await ReviewModel.deleteMany({ lugar: objectId }).exec();
  await PlaceModel.findByIdAndDelete(objectId).exec();
}

export async function criarAvaliacao(placeId: string, dados: CriarAvaliacaoDTO) {
  const objectId = garantirObjectId(placeId);

  const lugar = await PlaceModel.findById(objectId).lean().exec();

  if (!lugar) {
    throw new Error('Lugar não encontrado.');
  }

  const avaliacao = await ReviewModel.create({
    ...dados,
    marcadores: dados.marcadores ?? [],
    lugar: objectId
  });

  return avaliacao.toObject();
}

export async function listarAvaliacoes(placeId: string) {
  const objectId = garantirObjectId(placeId);

  const avaliacoes = await ReviewModel.find({ lugar: objectId })
    .sort({ criadoEm: -1 })
    .lean()
    .exec();

  return avaliacoes;
}
