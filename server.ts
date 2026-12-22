import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { createServer as httpServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { createApi } from './backend/api';
import { openWorkspace } from './backend/local';
import { drain } from './backend/jobs';

const production = process.argv.includes('--production') || process.env.NODE_ENV === 'production';
const workspace = process.argv.includes('--local') ? openWorkspace() : undefined;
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
const host = workspace ? '127.0.0.1' : '0.0.0.0';
server.listen(port,host,() => {
  console.log(`Server running on http://${workspace?host:'localhost'}:${port}`);
  if (!workspace) return;
  console.log(`Unlock with ${workspace.keyPath}`);
  let stopping = false;
  let timer:ReturnType<typeof setTimeout>;
  async function work() {
    try { if (process.env.GEMINI_API_KEY?.trim()) await drain(); }
    catch {console.error('Local evaluation worker failed. Check workspace access.');}
    if (!stopping) timer=setTimeout(work,2500);
  }
  void work();
  server.once('close',()=>{stopping=true;clearTimeout(timer);});
});
