import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import { NODE_ENV } from './config/env';
import placesRouter from './routes/places';
import usersRouter from './routes/users';

const app = express();

app.use(cors({ origin: NODE_ENV === 'development' ? '*' : process.env.FRONTEND_URL }));
app.use(express.json());

app.get('/api/saude', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/lugares', placesRouter);
app.use('/api/usuarios', usersRouter);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ sucesso: false, erro: 'Erro interno inesperado.' });
});

export default app;
