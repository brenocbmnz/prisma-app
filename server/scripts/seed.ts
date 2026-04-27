import 'dotenv/config';
import { connectToDatabase, disconnectFromDatabase } from '../src/lib/mongo';
import PlaceModel from '../src/models/Place';
import ReviewModel from '../src/models/Review';

async function seed() {
  await connectToDatabase();

  await ReviewModel.deleteMany({});
  await PlaceModel.deleteMany({});

  const lugares = await PlaceModel.create([
    {
      nome: 'Café Arco-Íris',
      descricao: 'Espaço acolhedor com eventos culturais e rodas de conversa LGBTQIA+.',
      categoria: 'cafe',
      latitude: -28.6775,
      longitude: -49.3692,
      endereco: 'Centro, Criciúma - SC',
      contato: '@cafearcoiris',
      amenidades: ['banheiro_genero_neutro', 'treinamento_pronomes', 'wifi_gratuito']
    },
    {
      nome: 'Casa Abrigo Aurora',
      descricao: 'Centro comunitário com serviços de saúde e apoio jurídico para pessoas trans.',
      categoria: 'saude',
      latitude: -22.908333,
      longitude: -43.196388,
      endereco: 'Rua da Aurora, 120 - Lapa, Rio de Janeiro - RJ',
      contato: '(21) 99999-1111',
      amenidades: ['apoio_trans', 'seguranca', 'acessibilidade']
    }
  ]);

  await ReviewModel.create([
    {
      lugar: lugares[0]._id,
      nota: 5,
      comentario: 'Equipe incrível e ambiente super seguro.',
      marcadores: ['treinamento_pronomes', 'seguranca']
    },
    {
      lugar: lugares[0]._id,
      nota: 4,
      comentario: 'Eventos culturais ótimos, poderia ter mais opções veganas.',
      marcadores: ['cultura']
    },
    {
      lugar: lugares[1]._id,
      nota: 5,
      comentario: 'Recebi atendimento rápido e respeitoso.',
      marcadores: ['apoio_trans']
    }
  ]);

}

seed()
  .then(() => {
    console.log('🌱 Seed concluído com sucesso!');
    process.exitCode = 0;
  })
  .catch((erro) => {
    console.error('Falha ao executar seed:', erro);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectFromDatabase();
    process.exit(process.exitCode ?? 0);
  });
