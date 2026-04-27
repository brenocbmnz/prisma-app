import app from './app';
import { PORT } from './config/env';
import { connectToDatabase } from './lib/mongo';

async function bootstrap() {
  try {
    await connectToDatabase();
    app.listen(PORT, () => {
      console.log(`🚀 Servidor Prism rodando na porta ${PORT}`);
    });
  } catch (erro) {
    console.error('Não foi possível iniciar o servidor:', erro);
    process.exit(1);
  }
}

void bootstrap();
