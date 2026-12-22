import 'dotenv/config';
import { setTimeout as pause } from 'node:timers/promises';
import { checkProvider, drain, database } from './jobs';

checkProvider();
let stopping = false;
process.once('SIGTERM', () => { stopping = true; });
process.once('SIGINT', () => { stopping = true; });
do {
  try {
    if (await drain()) continue;
  } catch {
    console.error('Evaluation worker failed. Check Firestore configuration and access.');
    if (process.argv.includes('--once')) process.exitCode = 1;
  }
  if (!process.argv.includes('--once')) await pause(5000);
} while (!stopping && !process.argv.includes('--once'));
await database().terminate();
