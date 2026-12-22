import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { createServer as httpServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { createApi } from './backend/api';

const production = process.argv.includes('--production') || process.env.NODE_ENV === 'production';
const cspNonce = production ? undefined : randomBytes(24).toString('base64');
const app = createApi(cspNonce);
const server = httpServer(app);
if (production) {
  app.use(express.static('dist'));
  app.get('*',(_req,res) => res.sendFile(path.resolve('dist/index.html')));
} else {
  const {createServer} = await import('vite');
  const vite = await createServer({
    html:{cspNonce},
    server:{middlewareMode:true,ws:{server}},
    appType:'spa',
  });
  app.use(vite.middlewares);
}
const port = Number(process.env.PORT) || 3000;
server.listen(port,'0.0.0.0',() => console.log(`Server running on http://localhost:${port}`));
