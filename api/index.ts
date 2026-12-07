import express from 'express';
import { createAiRouter } from '../server/aiRouter.ts';

const app = express();
app.use(express.json({ limit: '2mb' }));
app.use('/api', createAiRouter());

export default app;
