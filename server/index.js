import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import chatRouter from './routes/chat.js';
import quizRouter from './routes/quiz.js';
import materiasRouter from './routes/materias.js';
import curiosidadesRouter from './routes/curiosidades.js';
import dialogosRouter from './routes/dialogos.js';
import placementRouter from './routes/placement.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, '..', 'frontend', 'dist');
const indexFile = path.join(distDir, 'index.html');

if (!existsSync(indexFile)) {
  console.error('Build React não encontrado. Rode `npm run frontend:build` antes de `npm start`.');
  process.exit(1);
}

const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const app = express();

app.disable('x-powered-by');
// Confia em um proxy à frente (Cloudflare/nginx). Ajuste se houver mais saltos.
app.set('trust proxy', 1);

app.use(
  helmet({
    // COEP quebra fontes externas e o PWA; mantemos desligado.
    crossOriginEmbedderPolicy: false,
    frameguard: { action: 'deny' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        // 'unsafe-inline' cobre o script de tema no index.html e estilos inline do React.
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'blob:'],
        mediaSrc: ["'self'", 'blob:'],
        connectSrc: ["'self'"],
        workerSrc: ["'self'"],
        manifestSrc: ["'self'"],
        frameAncestors: ["'none'"],
        // Em dev servimos HTTP; não force upgrade para HTTPS.
        ...(isProduction ? {} : { upgradeInsecureRequests: null }),
      },
    },
  })
);

app.use(express.json({ limit: '100kb' }));
app.use(express.static(distDir));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Limite de requisições por IP para proteger a cota das chaves de IA.
app.use(
  '/api',
  rateLimit({
    windowMs: 60_000,
    limit: 30,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Too many requests' },
  })
);

app.use('/api/chat', chatRouter);
app.use('/api/quiz', quizRouter);
app.use('/api/materias', materiasRouter);
app.use('/api/curiosidades', curiosidadesRouter);
app.use('/api/dialogos', dialogosRouter);
app.use('/api/placement', placementRouter);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// SPA fallback: qualquer rota não-API devolve o index para o History API.
app.get('*', (_req, res) => {
  res.sendFile(indexFile);
});

app.listen(PORT, () => {
  console.log(`Lumio running at http://localhost:${PORT}`);
  console.log(
    `AI providers: gemini=${Boolean(process.env.GEMINI_API_KEY)} groq=${Boolean(process.env.GROQ_API_KEY)}`
  );
});
